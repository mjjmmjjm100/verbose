window.DBMaps = {
  list: [
    { id: "town", name: "小镇", desc: "围墙圈起的小镇，主街贯穿两侧平房。" },
    { id: "grass", name: "草地", desc: "开阔草地，适合随便跑跳摆弄人偶。" },
    { id: "center", name: "中央", desc: "广场和掩体建筑。" },
    { id: "backrooms", name: "The BackRooms", desc: "黄色迷宫空间。" },
    { id: "arena", name: "竞技场", desc: "空旷场地，方便测试武器和物理。" }
  ],
  build(scene, mapId) {
    const addBox = (x, y, z, w, h, d, color) => {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshLambertMaterial({ color })
      );
      mesh.position.set(x, y, z);
      scene.add(mesh);
      return mesh;
    };

    if (mapId === "backrooms") {
      scene.background = new THREE.Color(0xc9b458);
      scene.fog = new THREE.Fog(0xc9b458, 20, 55);
      addBox(0, -0.5, 0, 60, 1, 60, 0xb59d43);
      const wall = 0xd4c05a;
      [
        [0, 0, 10, 5.5, 0.6],
        [10, 0, 10, 5.5, 0.6],
        [-10, 0, 10, 5.5, 0.6],
        [0, 0, 0, 10, 5.5, 0.6],
        [0, 0, 15, 10, 5.5, 0.6],
        [12, 0, 2, 0.6, 5.5, 8],
        [-12, 0, 2, 0.6, 5.5, 8],
        [-6, 0, -8, 8, 5.5, 0.6],
        [6, 0, -8, 8, 5.5, 0.6]
      ].forEach(([x, y, z, w, h, d]) => addBox(x, h / 2, z, w, h, d, wall));
      return;
    }

    const ground = mapId === "arena" ? 0x9ca3af : (mapId === "town" ? 0xb8b2a6 : 0x4f8f45);
    addBox(0, -0.5, 0, 120, 1, 120, ground);

    if (mapId === "town") {
      addBox(0, 0.02, 0, 10, 0.08, 70, 0xc8bfb0);
      for (let z = -30; z <= 30; z += 12) {
        addBox(-10, 2.1, z, 7, 4.2, 8, 0xe5e7eb);
        addBox(10, 2.1, z, 7, 4.2, 8, 0xe5e7eb);
      }
    } else if (mapId === "center") {
      addBox(-12, 2.5, -10, 8, 5, 8, 0xe5e7eb);
      addBox(12, 2.5, -10, 8, 5, 8, 0xe5e7eb);
      addBox(0, 3, -18, 10, 6, 6, 0xe5e7eb);
      addBox(0, 0.6, 0, 5, 1.2, 5, 0x64748b);
    } else if (mapId === "arena") {
      addBox(0, 2, -25, 50, 4, 1, 0x6b7280);
      addBox(0, 2, 25, 50, 4, 1, 0x6b7280);
      addBox(-25, 2, 0, 1, 4, 50, 0x6b7280);
      addBox(25, 2, 0, 1, 4, 50, 0x6b7280);
    } else {
      for (let i = 0; i < 8; i++) {
        const x = (Math.random() - 0.5) * 50;
        const z = (Math.random() - 0.5) * 50;
        addBox(x, 1.2, z, 0.5, 2.4, 0.5, 0x6b4423);
        addBox(x, 2.9, z, 2.2, 1.6, 2.2, 0x2f6b2f);
      }
    }
  }
};
