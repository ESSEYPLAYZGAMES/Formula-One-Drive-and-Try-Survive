// Keyboard + gamepad input with smoothing for digital steering.
/** A / D without Shift: this much of the lock the speed allows (Shift: all of it) */
const HALF_LOCK = 0.5;
export class Input {
  constructor() {
    this.keys = new Set();
    this.pressedSet = new Set();
    this.classic = false; this.steer = 0; this.throttle = 0; this.brake = 0; this.handbrake = 0; this.ers = 0; this.look = 0; this.lookBack = false;
    this.enabled = true;
    window.addEventListener('keydown', (e) => {
      if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      if (!this.keys.has(e.code)) this.pressedSet.add(e.code);
      this.keys.add(e.code);
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());
  }
  /** edge-triggered key press (consumed) */
  pressed(code) { if (this.pressedSet.has(code)) { this.pressedSet.delete(code); return true; } return false; }
  endFrame() { this.pressedSet.clear(); }
  down(code) { return this.keys.has(code); }

  update(dt, speed) {
    const k = this.keys;
    let sT = 0, thT = 0, brT = 0;
    if (k.has('KeyA') || k.has('ArrowLeft')) sT += 1;
    if (k.has('KeyD') || k.has('ArrowRight')) sT -= 1;
    if (k.has('KeyW') || k.has('ArrowUp')) thT = 1;
    if (k.has('KeyS') || k.has('ArrowDown')) brT = 1;
    this.handbrake = 0;   // (no handbrake key: Space is the ERS now)
    this.ers = (k.has('Space') || k.has('KeyX')) ? 1 : 0;   // ERS deploy: held (Space, or X)
    // (Shift: the steering sharper - A / D alone turn to half the lock the speed allows, with Shift to all of it.
    //  this.classic: the old way, every press to full lock - the setup's Steering option)
    const sharp = k.has('ShiftLeft') || k.has('ShiftRight');
    let drs = k.has('KeyF');                                                                // DRS: a press opens / closes it
    let analog = false;
    // head: Q / E look left / right, C looks back (right stick and R3 on a pad)
    this.look = (k.has('KeyE') ? 1 : 0) - (k.has('KeyQ') ? 1 : 0); this.lookBack = k.has('KeyC');
    const gps = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of gps) {
      if (!gp) continue; analog = true;
      const rx = gp.axes[2] || 0; if (Math.abs(rx) > 0.15) this.look = rx;
      if (gp.buttons[11]?.pressed) this.lookBack = true;
      const ax = gp.axes[0] || 0; sT = Math.abs(ax) > 0.06 ? -ax : 0;
      thT = Math.max(thT, gp.buttons[7]?.value || 0); brT = Math.max(brT, gp.buttons[6]?.value || 0);
      if (gp.buttons[1]?.pressed) this.handbrake = 1; if (gp.buttons[0]?.pressed) this.ers = 1;
      if (gp.buttons[3]?.pressed) this.keys.add('KeyP'); else this.keys.delete('KeyP');
      if (gp.buttons[5]?.pressed) drs = true;
      const a = !!gp.buttons[0]?.pressed; this.padATap = a && !this._padA; this._padA = a;
      break;
    }
    this.drsTap = drs && !this._drs; this._drs = drs;
    this.retireHold = k.has('KeyR') ? (this.retireHold || 0) + dt : 0;
    if (!this.enabled) { sT = 0; thT = 0; brT = 0; this.handbrake = 0; this.drsTap = false; }
    // steering: digital -> rate-limited, speed-sensitive; analog -> light smoothing
    if (analog) this.steer += (sT - this.steer) * Math.min(1, dt * 18);
    else {
      const tgt = sT === 0 ? 0 : this.classic || sharp ? sT : sT * HALF_LOCK;
      // (out toward the target at the speed-sensitive rate; back toward the middle - letting go, or Shift let go - quicker)
      const back = Math.abs(tgt) < Math.abs(this.steer) && Math.sign(tgt || this.steer) === Math.sign(this.steer), rate = sT !== 0 && !back ? (2.2 + 4 / (1 + speed / 20)) : 6;
      const d = tgt - this.steer, st = rate * dt; this.steer = Math.max(-1, Math.min(1, Math.abs(d) <= st ? tgt : this.steer + Math.sign(d) * st));
    }
    this.throttle += (thT - this.throttle) * Math.min(1, dt * (thT > this.throttle ? 7 : 14));
    this.brake += (brT - this.brake) * Math.min(1, dt * (brT > this.brake ? 9 : 14));
  }
}
