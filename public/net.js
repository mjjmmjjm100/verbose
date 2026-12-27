const SUPABASE_URL="https://yprfjmjutwcaniqohakv.supabase.co";
const SUPABASE_KEY="sb_publishable_qkfwvT0-joiS1W00yFuRZA_hJXZzC01";
const EV_STATE=1,EV_SHOOT=2,EV_HIT=3,EV_TANK=4,EV_DESTROY_TANK=5,EV_KILL=6;

let supa=null,channel=null;
let myId=Math.floor(Math.random()*1000000);
let roomCode="";

function loadScript(list,cb,failCb){
  let i=0;
  function next(){
    if(i>=list.length){cb();return;}
    const url=list[i++];
    const s=document.createElement("script");
    s.src=url;
    s.onload=()=>next();
    s.onerror=()=>{if(failCb)failCb("加载失败:"+url);};
    document.head.appendChild(s);
  }
  next();
}

function connectSupabase(code,isCreate){
  if(channel){try{supa.removeChannel(channel);}catch(e){}channel=null;}
  try{supa=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);}
  catch(e){document.getElementById("roomTip").textContent="Supabase初始化失败:"+e.message;return;}

  channel=supa.channel("fps-room-"+code,{config:{broadcast:{self:false}}});
  channel.on("broadcast",{event:"msg"},payload=>{
    const msg=payload.payload;
    if(!msg||msg.id===myId) return;
    handleRemoteEvent(msg.type,msg.data,msg.id);
  })
  channel.subscribe(status=>{
    if(status==="SUBSCRIBED"){
      window.connected=true;
      window.me.cls=window.lobbyClass;
      window.weaponIndex=0;
      window.me.team=isCreate?"red":"blue";
      window.me.x=window.me.team==="red"?-15:15;
      window.me.z=0;
      window.me.yaw=window.me.team==="red"?0:Math.PI;
      window.me.pitch=0;
      window.me.hp=100;window.me.alive=true;
      window.me.inTank=null;window.me.fireCooldown=0;
      window.resetWeapon();
      document.getElementById("lobbyScreen").classList.add("hidden");
      document.getElementById("hud").classList.remove("hidden");
      document.getElementById("respawnBox").classList.add("hidden");
      updateTankButton();
    }else if(status==="CHANNEL_ERROR"||status==="TIMED_OUT"){
      document.getElementById("roomTip").textContent="连接失败："+status;
    }else if(status==="CLOSED"){
      window.connected=false;
      document.getElementById("roomTip").textContent="连接已关闭";
    }
  })
}

function handleRemoteEvent(code,data,actorId){
  if(code===EV_TANK){window.addOrUpdateTank(data);}
  if(code===EV_DESTROY_TANK){window.destroyTank(data.id,data.by,data.silent);}
}
