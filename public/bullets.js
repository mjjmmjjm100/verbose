window.bullets = [];
window.explosions = [];

window.BULLET_CONFIG = {
  rifle: { w: 0.08, h: 0.08, d: 0.4, color: 0xffd34d, speed: 80, life: 1.6 },
  sniper: { w: 0.07, h: 0.07, d: 0.55, color: 0xffc107, speed: 120, life: 2 },
  shotgun: { w: 0.06, h: 0.06, d: 0.35, color: 0xffd34d, speed: 50, life: 0.8 },
  rpg: { w: 0.18, h: 0.18, d: 0.9, color: 0xffb300, speed: 28, life: 3 },
  tank: { w: 0.25, h: 0.25, d: 1.4, color: 0xffa500, speed: 40, life: 3 }
};

window.createBulletMesh = function (cls) {
  const cfg = window.BULLET_CONFIG[cls] || window.BULLET_CONFIG.rifle;
  const geo = new THREE.BoxGeometry(cfg.w, cfg.h, cfg.d);
  const mat = new THREE.MeshBasicMaterial({ color: cfg.color });
  const mesh = new THREE.Mesh(geo, mat);
  return mesh;
};

window.spawnBullet = function (origin, dir, weapon, ownerId, team, name) {
  const cfg = window.BULLET_CONFIG[weapon.bulletCls];
  const pellets = weapon.pellets || 1;

  for (let i = 0; i < pellets; i++) {
    const spreadDir = dir.clone();

    if (weapon.spread) {
      spreadDir.x += (Math.random() - 0.5) * weapon.spread;
      spreadDir.y += (Math.random() - 0.5) * weapon.spread * 0.5;
      spreadDir.z += (Math.random() - 0.5) * weapon.spread;
      spreadDir.normalize();
    }

    const mesh = window.createBulletMesh(weapon.bulletCls);
    mesh.position.copy(origin);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, -1), spreadDir);
    window.scene.add(mesh);

    window.bullets.push({
      mesh,
      dir: spreadDir,
      speed: cfg.speed,
      life: cfg.life,
      cls: weapon.bulletCls,
      ownerId,
      team,
      name,
      dmgPlayer: weapon.dmgPlayer,
      dmgTank: weapon.dmgTank,
      aoeRadius: weapon.aoeRadius || 0
    });
  }
};

window.updateBullets = function (dt) {
  for (let i = window.bullets.length - 1; i >= 0; i--) {
    const b = window.bullets[i];
    b.mesh.position.addScaledVector(b.dir, b.speed * dt);
    b.life -= dt;

    if (b.life <= 0) {
      window.scene.remove(b.mesh);
      window.bullets.splice(i, 1);
    }
  }
};

window.createExplosion = function (position, radius, color) {
  const group = new THREE.Group();

  const ringGeo = new THREE.RingGeometry(radius * 0.6, radius, 32);
  const ringMat = new THREE.MeshBasicMaterial({
    color: color || 0xff8800,
    transparent: true,
    opacity: 0.6,
    side: THREE.DoubleSide
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.copy(position);
  group.add(ring);

  for (let i = 0; i < 12; i++) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.25, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xffaa00 })
    );
    const ang = (i / 12) * Math.PI * 2;
    p.position.set(
      position.x + Math.cos(ang) * radius * 0.7,
      0.6,
      position.z + Math.sin(ang) * radius * 0.7
    );
    group.add(p);
  }

  window.scene.add(group);
  window.explosions.push({ group, life: 0.45, maxLife: 0.45 });
};

window.updateExplosions = function (dt) {
  for (let i = window.explosions.length - 1; i >= 0; i--) {
    const e = window.explosions[i];
    e.life -= dt;

    const t = 1 - e.life / e.maxLife;
    e.group.scale.setScalar(0.4 + t * 1.6);
    e.group.children.forEach((c) => {
      if (c.material) c.material.opacity = Math.max(0, 0.55 - t * 0.55);
    });

    if (e.life <= 0) {
      window.scene.remove(e.group);
      window.explosions.splice(i, 1);
    }
  }
};
