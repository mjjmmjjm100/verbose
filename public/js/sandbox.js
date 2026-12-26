start(mapId) {
  if (!window.THREE) {
    window.DBReportError && DBReportError("Three.js 还没加载完，稍等或开 VPN");
    return;
  }
  if (this.started) return;
  this.started = true;
  ...
}
window.DBSandbox = {
  started: false,
  scene: null,
  camera: null,
  renderer: null,
  clock: null,
  boxes: [],
  dolls: [],
  keys: {},
  joyX: 0,
  joyY: 0,
  currentSlot: 0,
  slots: [
    { key: 1, name: "空手", ammo: "—", type: "hand" },
    { key: 2, name: "冲锋枪", ammo: "40/40", type: "smg" },
    { key: 3, name: "手枪", ammo: "15/15", type: "pistol" },
    { key: 4, name: "人偶", ammo: "×3", type: "doll" },
    { key: 5, name: "工具枪", ammo: "木箱", type: "tool" }
  ],

  start(mapId) {
    if (this.started) return;
    this.started = true;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87b8e8);
    this.scene.fog = new THREE.Fog(0x87b8e8, 55, 130);

    this.camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 300);
    this.camera.rotation.order = "YXZ";
    this.scene.add(this.camera);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    document.body.insertBefore(this.renderer.domElement, document.getElementById("hud"));

    this.clock = new THREE.Clock();
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 0.95));
    const dir = new THREE.DirectionalLight(0xffffff, 0.75);
    dir.position.set(25, 45, 15);
    this.scene.add(dir);

    window.DBMaps.build(this.scene, mapId);
    this.renderSlots();
    this.bindInput();
    this.animate();

    addEventListener("resize", () => {
      this.camera.aspect = innerWidth / innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(innerWidth, innerHeight);
    });
  },

  renderSlots() {
    const el = document.getElementById("weaponList");
    el.innerHTML = "";
    this.slots.forEach((s, i) => {
      const div = document.createElement("div");
      div.className = "weapon-slot" + (i === this.currentSlot ? " active" : "");
      div.innerHTML = `<span class="weapon-key">${s.key}</span><span class="weapon-name">${s.name}</span><span class="weapon-ammo">${s.ammo}</span>`;
      div.onclick = () => {
        this.currentSlot = i;
        this.renderSlots();
      };
      el.appendChild(div);
    });
    const s = this.slots[this.currentSlot];
    document.getElementById("itemTip").textContent = s.name;
  },

  bindInput() {
    const joy = document.getElementById("joystick");
    const stick = document.getElementById("stick");
    let joyId = null, cx = 0, cy = 0, lookId = null, lx = 0, ly = 0;

    joy.onpointerdown = e => {
      e.stopPropagation();
      joyId = e.pointerId;
      const r = joy.getBoundingClientRect();
      cx = r.left + r.width / 2;
      cy = r.top + r.height / 2;
      joy.setPointerCapture(e.pointerId);
    };
    joy.onpointermove = e => {
      if (e.pointerId !== joyId) return;
      let dx = e.clientX - cx, dy = e.clientY - cy;
      const len = Math.hypot(dx, dy), max = 42;
      if (len > max) { dx = dx / len * max; dy = dy / len * max; }
      stick.style.transform = `translate(${dx}px,${dy}px)`;
      this.joyX = dx / max;
      this.joyY = -dy / max;
    };
    const endJoy = e => {
      if (e.pointerId !== joyId) return;
      joyId = null;
      this.joyX = this.joyY = 0;
      stick.style.transform = "translate(0,0)";
    };
    joy.onpointerup = endJoy;
    joy.onpointercancel = endJoy;

    document.addEventListener("pointerdown", e => {
      if (!this.started) return;
      if (e.target.closest("#joystick,#rightButtons,#topIcons,#weaponList")) return;
      if (lookId === null) { lookId = e.pointerId; lx = e.clientX; ly = e.clientY; }
    });
    document.addEventListener("pointermove", e => {
      if (e.pointerId !== lookId) return;
      const dx = e.clientX - lx, dy = e.clientY - ly;
      lx = e.clientX; ly = e.clientY;
      DBPlayer.yaw -= dx * 0.004;
      DBPlayer.pitch = Math.max(-1.25, Math.min(1.25, DBPlayer.pitch - dy * 0.004));
    });
    const endLook = e => { if (e.pointerId === lookId) lookId = null; };
    document.addEventListener("pointerup", endLook);
    document.addEventListener("pointercancel", endLook);

    document.getElementById("jumpBtn").onclick = () => {
      if (DBPlayer.onGround) { DBPlayer.vy = 5.8; DBPlayer.onGround = false; }
    };
    document.getElementById("crouchBtn").onclick = () => { DBPlayer.crouch = !DBPlayer.crouch; };
    document.getElementById("fireBtn").onclick = () => this.useItem();
    document.getElementById("resetBtn").onclick = () => {
      DBPlayer.pos = { x: 0, y: 1.7, z: 6 };
      DBPlayer.vy = 0;
    };
    document.getElementById("spawnDollBtn").onclick = () => {
      const d = DBPlayer.createDoll("red", "人偶");
      d.position.set(DBPlayer.pos.x + 2, 0, DBPlayer.pos.z - 3);
      this.scene.add(d);
      this.dolls.push(d);
    };
  },

  useItem() {
    const s = this.slots[this.currentSlot];
    if (s.type === "doll") {
      const d = DBPlayer.createDoll("blue", "人偶");
      const dir = new THREE.Vector3(0, 0, -1).applyEu
