window.DBPlayer = {
  yaw: 0,
  pitch: 0,
  pos: { x: 0, y: 1.7, z: 6 },
  vy: 0,
  onGround: true,
  crouch: false,
  createDoll(team, name) {
    const group = new THREE.Group();
    const color = team === "red" ? 0xdc2626 : 0x2563eb;
    const skin = new THREE.MeshLambertMaterial({ color: 0xfcd5b6 });
    const cloth = new THREE.MeshLambertMaterial({ color });
    const dark = new THREE.MeshLambertMaterial({ color: 0x222222 });

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), skin);
    head.position.y = 1.68;
    group.add(head);

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.66, 0.26), cloth);
    body.position.y = 1.15;
    group.add(body);

    [-0.17, 0.17].forEach(x => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.56, 0.16), cloth);
      arm.position.set(x, 1.13, -0.08);
      group.add(arm);
    });

    [-0.14, 0.14].forEach(x => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.7, 0.2), dark);
      leg.position.set(x, 0.35, 0);
      group.add(leg);
    });

    if (name) {
      const canvas = document.createElement("canvas");
      canvas.width = 256;
      canvas.height = 64;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "rgba(0,0,0,.5)";
      ctx.fillRect(0, 0, 256, 64);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 26px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(name, 128, 42);
      const tex = new THREE.CanvasTexture(canvas);
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex }));
      sprite.scale.set(2.2, 0.55, 1);
      sprite.position.set(0, 2.15, 0);
      group.add(sprite);
    }
    return group;
  }
};
