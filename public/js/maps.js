window.DBMaps = {
  list: [
    { id: "town", name: "小镇", desc: "围墙圈起的小镇，主街贯穿两侧平房。" },
    { id: "grass", name: "草地", desc: "开阔草地，适合随便跑跳摆弄人偶。" },
    { id: "center", name: "中央", desc: "广场和掩体建筑。" },
    { id: "backrooms", name: "The BackRooms", desc: "黄色迷宫空间。" },
    { id: "arena", name: "竞技场", desc: "空旷场地，方便测试武器和物理。" }
  ],
  build(scene, mapId) {
    const addBox = (x,y,z,w,h,d,color) => {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w,h,d),
        new THREE.MeshLambertMaterial({ color })
      );
      mesh.position.set(x,y,z);
      scene.add(mesh);
      return mesh;
    };

    if (mapId === "backrooms") {
      scene.background = new THREE.Color(0xc9b458);
      scene.fog = new THREE.Fog(0xc9b458, 20, 55);
      addBox(0, -0.5, 0, 60, 1, 60, 0xb59d43);
      const wall = 0xd4c05a;
      [
        [0,0,10,5.5,0.6],[10,0,10,5.5,0.6],[-10,0,10,5.5,0.6],
        [0,0,0,10,5.5,0.6],[0,0,15,10,5.5,0.6],
        [12,0,2,0.6,5.5,8],[-12,0,2,0.6,5.5,8],
        [-6,0,-8,8,5.5,0.6],[6,0,-8,8,5.5,0.6]
      ].forEach(([x,y,z,w,h,d]) => addBox
