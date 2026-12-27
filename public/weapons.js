window.WEAPON_LIST = {
  infantry: [
    {
      name: "步枪",
      mag: 30,
      fireRate: 0.12,
      reloadTime: 1.8,
      dmgPlayer: 25,
      dmgTank: 5,
      bulletCls: "rifle",
      spread: 0.02,
      pellets: 1
    },
    {
      name: "狙击枪",
      mag: 5,
      fireRate: 1.1,
      reloadTime: 2.2,
      dmgPlayer: 90,
      dmgTank: 10,
      bulletCls: "sniper",
      spread: 0.005,
      pellets: 1
    }
  ],
  at: [
    {
      name: "RPG",
      mag: 2,
      fireRate: 1,
      reloadTime: 2.8,
      dmgPlayer: 80,
      dmgTank: 120,
      bulletCls: "rpg",
      aoeRadius: 4,
      spread: 0.01,
      pellets: 1
    }
  ],
  tanker: [
    {
      name: "散弹枪",
      mag: 8,
      fireRate: 0.8,
      reloadTime: 2,
      dmgPlayer: 18,
      dmgTank: 4,
      bulletCls: "shotgun",
      spread: 0.18,
      pellets: 7
    }
  ]
};

window.TANK_WEAPON = {
  name: "坦克炮",
  mag: 4,
  fireRate: 1.5,
  reloadTime: 2.5,
  dmgPlayer: 100,
  dmgTank: 80,
  bulletCls: "tank",
  aoeRadius: 5,
  spread: 0.008,
  pellets: 1
};

window.getWeapon = function () {
  if (!window.me) return null;

  if (window.me.inTank) {
    return window.TANK_WEAPON;
  }

  const list = window.WEAPON_LIST[window.me.cls] || window.WEAPON_LIST.infantry;
  if (window.weaponIndex >= list.length) window.weaponIndex = 0;
  return list[window.weaponIndex];
};

window.resetWeapon = function () {
  const w = window.getWeapon();
  if (!w) return;

  window.ammo = w.mag;
  window.reloading = false;
  window.reloadTimer = 0;
  window.reloadDuration = 0;
};

window.startReload = function () {
  if (!window.connected || !window.me || !window.me.alive) return;

  const w = window.getWeapon();
  if (!w) return;
  if (window.reloading || window.ammo >= w.mag) return;

  window.reloading = true;
  window.reloadTimer = w.reloadTime;
  window.reloadDuration = w.reloadTime;
};
