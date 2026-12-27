window.input = {
  keys: { w: false, a: false, s: false, d: false },
  joyX: 0,
  joyY: 0,
  joyPointerId: null,
  lookPointerId: null,
  lastLookX: 0,
  lastLookY: 0
};

document.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (k === "w") window.input.keys.w = true;
  if (k === "s") window.input.keys.s = true;
  if (k === "a") window.input.keys.a = true;
  if (k === "d") window.input.keys.d = true;
  if (k === "r" && window.startReload) window.startReload();
  if (k === " " && window.fire) window.fire();
});

document.addEventListener("keyup", (e) => {
  const k = e.key.toLowerCase();
  if (k === "w") window.input.keys.w = false;
  if (k === "s") window.input.keys.s = false;
  if (k === "a") window.input.keys.a = false;
  if (k === "d") window.input.keys.d = false;
});

document.addEventListener("pointerdown", (e) => {
  if (e.target.closest("#joystick") || e.target.closest("#actions") || e.target.closest("#respawnBox")) return;
  if (window.input.lookPointerId === null) {
    window.input.lookPointerId = e.pointerId;
    window.input.lastLookX = e.clientX;
    window.input.lastLookY = e.clientY;
  }
});

document.addEventListener("pointermove", (e) => {
  if (e.pointerId !== window.input.lookPointerId) return;
  const dx = e.clientX - window.input.lastLookX;
  const dy = e.clientY - window.input.lastLookY;
  window.input.lastLookX = e.clientX;
  window.input.lastLookY = e.clientY;

  if (window.me && window.me.alive) {
    window.me.yaw -= dx * 0.004;
    window.me.pitch = Math.max(-1.2, Math.min(1.2, window.me.pitch - dy * 0.004));
  }
});

document.addEventListener("pointerup", (e) => {
  if (e.pointerId === window.input.lookPointerId) {
    window.input.lookPointerId = null;
  }
});

document.addEventListener("pointercancel", (e) => {
  if (e.pointerId === window.input.lookPointerId) {
    window.input.lookPointerId = null;
  }
});

function initJoystick() {
  const joystick = document.getElementById("joystick");
  const stick = document.getElementById("stick");
  if (!joystick || !stick) return;

  joystick.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    window.input.joyPointerId = e.pointerId;
    const r = joystick.getBoundingClientRect();
    window.input.joyCenterX = r.left + r.width / 2;
    window.input.joyCenterY = r.top + r.height / 2;
    joystick.setPointerCapture(e.pointerId);
  });

  joystick.addEventListener("pointermove", (e) => {
    if (e.pointerId !== window.input.joyPointerId) return;
    e.stopPropagation();

    let dx = e.clientX - window.input.joyCenterX;
    let dy = e.clientY - window.input.joyCenterY;
    const maxR = 46;
    const len = Math.hypot(dx, dy);

    if (len > maxR) {
      dx = dx / len * maxR;
      dy = dy / len * maxR;
    }

    stick.style.transform = `translate(${dx}px, ${dy}px)`;
    window.input.joyX = dx / maxR;
    window.input.joyY = -dy / maxR;
  });

  function endJoy(e) {
    if (e.pointerId !== window.input.joyPointerId) return;
    window.input.joyPointerId = null;
    window.input.joyX = 0;
    window.input.joyY = 0;
    stick.style.transform = "translate(0, 0)";
  }

  joystick.addEventListener("pointerup", endJoy);
  joystick.addEventListener("pointercancel", endJoy);
}

setInterval(() => {
  if (window.input.joyPointerId !== null) return;

  let x = 0;
  let y = 0;

  if (window.input.keys.w) y = 1;
  if (window.input.keys.s) y = -1;
  if (window.input.keys.a) x = -1;
  if (window.input.keys.d) x = 1;

  window.input.joyX = x;
  window.input.joyY = y;
}, 16);
