function bindUi(){
  document.getElementById("loginBtn").onclick = ()=>{
    const u=document.getElementById("usernameInput").value.trim();
    const p=document.getElementById("passwordInput").value.trim();
    if(u.length<2||p.length<3){
      document.getElementById("statusMsg").textContent="用户名至少2位，密码至少3位";
      return;
    }
    try{localStorage.setItem("fpsAccount",JSON.stringify({username:u,password:p}));}catch(e){}
    window.me.name=u;
    document.getElementById("loginScreen").classList.add("hidden");
    document.getElementById("lobbyScreen").classList.remove("hidden");
  };

  document.querySelectorAll("#classRow .class-btn").forEach(btn=>{
    btn.onclick=()=>{
      document.querySelectorAll("#classRow .class-btn").forEach(b=>b.classList.remove("active"));
      btn.classList.add("active");
      window.lobbyClass=btn.dataset.cls;
    }
  });
  document.querySelectorAll("#respawnClassRow .class-btn").forEach(btn=>{
    btn.onclick=()=>{
      document.querySelectorAll("#respawnClassRow .class-btn").forEach(b=>b.classList.remove("active"));
      btn.classList.add("active");
      window.respawnClass=btn.dataset.cls;
    }
  });

  document.getElementById("createRoomBtn").onclick=()=>{
    roomCode=makeRoomCode();
    document.getElementById("roomTip").textContent="房间码："+roomCode;
    connectSupabase(roomCode,true);
  }
  document.getElementById("joinRoomBtn").onclick=()=>{
    const code=document.getElementById("roomCodeInput").value.trim().toUpperCase();
    if(code.length!==5){document.getElementById("roomTip").textContent="输入5位房间码";return;}
    roomCode=code;
    connectSupabase(roomCode,false);
  }

  document.getElementById("fireBtn").onclick=()=>window.fire();
  document.getElementById("reloadBtn").onclick=()=>window.startReload();
  document.getElementById("weaponBtn").onclick=weaponSwitch;
  document.getElementById("classBtn").onclick=changePlayerClass;
  document.getElementById("tankBtn").onclick=tankToggle;
  document.getElementById("respawnBtn").onclick=playerRespawn;
}

function makeRoomCode(){
  const c="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s="";
  for(let i=0;i<5;i++) s+=c[Math.floor(Math.random()*c.length)];
  return s;
}

function updateTankButton(){
  const btn=document.getElementById("tankBtn");
  if(window.me.cls==="tanker"&&window.me.alive){
    btn.classList.remove("hidden");
    btn.textContent=window.me.inTank?"下坦克":"上坦克";
  }else btn.classList.add("hidden");
}

function weaponSwitch(){
  if(!window.connected||!window.me.alive||window.me.inTank) return;
  const list=window.WEAPON_LIST[window.me.cls]||[];
  if(list.length<=1) return;
  window.weaponIndex=(window.weaponIndex+1)%list.length;
  window.resetWeapon();
}

function changePlayerClass(){
  if(!window.connected||!window.me.alive) return;
  if(window.me.inTank){window.destroyTank(window.me.inTank,"",false);window.me.inTank=null;}
  const order=["infantry","at","tanker"];
  window.me.cls=order[(order.indexOf(window.me.cls)+1)%order.length];
  window.weaponIndex=0;
  window.resetWeapon();
  updateTankButton();
}

function tankToggle(){
  if(!window.connected||!window.me.alive||window.me.cls!=="tanker") return;
  if(window.me.inTank){
    window.destroyTank(window.me.inTank,"",false);
    window.me.inTank=null;
    window.resetWeapon();updateTankButton();
    return;
  }
  const tankId=myId+"_"+Date.now();
  window.me.inTank=tankId;
  const tankData={id:tankId,team:window.me.team,x:window.me.x,z:window.me.z,yaw:window.me.yaw,hp:350,driver:myId,driverName:window.me.name};
  window.addOrUpdateTank(tankData);
  window.resetWeapon();updateTankButton();
}

function playerRespawn(){
  window.me.cls=window.respawnClass;
  window.me.alive=true;window.me.hp=100;window.me.inTank=null;
  window.me.x=window.me.team==="red"?-15:15;
  window.me.z=0;window.me.yaw=window.me.team==="red"?0:Math.PI;
  window.me.pitch=0;
  window.resetWeapon();
  document.getElementById("respawnBox").classList.add("hidden");
  updateTankButton();
}
