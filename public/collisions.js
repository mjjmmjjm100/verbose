window.checkBulletCollisions = function () {
  for (let i = window.bullets.length - 1; i >= 0; i--) {
    const b = window.bullets[i];
    let hit = false;

    window.tanks.forEach((tank) => {
      if (hit) return;

      const dx = b.mesh.position.x - tank.data.x;
      const dz = b.mesh.position.z - tank.data.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 2) {
        hit = true;
        tank.data.hp -= b.dmgTank;

        window.createExplosion(
          b.mesh.position.clone(),
          b.aoeRadius || 1.5,
          0xffaa00
        );

        if (tank.data.hp <= 0) {
          window.destroyTank(tank.data.id, b.name, false);
        }
      }
    });

    if (!hit && b.aoeRadius > 0) {
      window.tanks.forEach((tank) => {
        const dx = b.mesh.position.x - tank.data.x;
        const dz = b.mesh.position.z - tank.data.z;
        const dist = Math.hypot(dx, dz);

        if (dist < b.aoeRadius) {
          const dmg = b.dmgTank * (1 - dist / b.aoeRadius);
          tank.data.hp -= dmg;

          if (tank.data.hp <= 0) {
            window.destroyTank(tank.data.id, b.name, false);
          }
        }
      });
    }

    if (hit) {
      window.scene.remove(b.mesh);
      window.bullets.splice(i, 1);
    }
  }
};
