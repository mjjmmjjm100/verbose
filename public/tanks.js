window.tanks = new Map();

window.createTankMesh = function (team) {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshLambertMaterial({ color: 0xc9a66b });
  const darkMat = new THREE.MeshLambertMaterial({ color: 0x333333 });
  const armorMat = new THREE.MeshLambertMaterial({ color: 0xb5894f });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 3.6), bodyMat);
  hull.position.y = 0.75;
  group.add(hull);

  const trackL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 3.8), darkMat);
  trackL.position.set(-1.3, 0.4, 0);
  group.add(trackL);

  const trackR = trackL.clone();
  trackR.position.x = 1.3;
  group.add(trackR);

  const armorL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.8, 3.4), armorMat);
  armorL.position.set(-1.15, 0.85, 0);
  group.add(armorL);

  const armorR = armorL.clone();
  armorR.position.x = 1.15;
  group.add(armorR);

  const turret = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 1.8), bodyMat);
  turret.position.set(0, 1.6, 0);
  group.add(turret);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.6, 8), darkMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 1.6, -1.8);
  group.add(barrel);

  if (team === "red") {
    group.traverse((c) => {
      if (c.isMesh && c.material === bodyMat) {
        c.material = new THREE.MeshLambertMaterial({ color: 0xc2410c });
      }
    });
  }

  return group;
};

window.addOrUpdateTank = function (data) {
  if (!window.scene) return;

  let tank = window.tanks.get(data.id);

  if (!tank) {
    const mesh = window.createTankMesh(data.team);
    window.scene.add(mesh);
    tank = { data, mesh };
    window.tanks.set(data.id, tank);
  } else {
    tank.data = data;
  }

  tank.mesh.position.set(data.x, 0, data.z);
  tank.mesh.rotation.y = data.yaw || 0;
};

window.destroyTank = function (id, by, silent) {
  const tank = window.tanks.get(id);
  if (!tank) return;

  window.scene.remove(tank.mesh);
  window.tanks.delete(id);

  if (!silent && tank.data) {
    window.createExplosion(
      new THREE.Vector3(tank.data.x, 0, tank.data.z),
      6,
      0xff6600
    );
  }
};

window.updateMyTank = function () {
  if (!window.me || !window.me.inTank) return;

  const tank = window.tanks.get(window.me.inTank);
  if (!tank) return;

  tank.data.x = window.me.x;
  tank.data.z = window.me.z;
  tank.data.yaw = window.me.yaw;

  tank.mesh.position.set(window.me.x, 0, window.me.z);
  tank.mesh.rotation.y = window.me.yaw;
};
