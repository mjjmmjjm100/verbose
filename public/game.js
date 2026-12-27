let scene,camera,renderer,clock;

window.me={
  name:"",team:"red",cls:"infantry",
  x:-15,z:0,yaw:0,pitch:0,
  hp:100,alive:true,inTank:null,fireCooldown:0
};
window.connected=false;
window.weaponIndex=0;
window.lobbyClass="infantry";
window.respawnClass="infantry";

loadScript(["https://cdn.jsdelivr.net/npm/three@0.150.1/build/three.min.js"],()=>{
  if(!window.THREE){
    document.getElementById("statusMsg").textContent="Three.js加载失败";return;
  }
  loadScript(["https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"],()=>{
    if(!window.supabase){
      document.getElementById("statusMsg").textContent="Supabase加载失败";return;
    }
    initGame();
  },msg=>document.getElementById("statusMsg").textContent=msg);
},msg=>document.getElementById("statusMsg").textContent=msg);

function initGame(){
  scene=new THREE.Scene();window.scene=scene;
  scene.background=new THREE.Color(0xd8c79a);
  scene.fog=new THREE.Fog(0xd8c79a,50,140);

  camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.1,300);
  camera.rotation.order="YXZ";window.camera=camera;

  renderer=new THREE.WebGLRenderer({antialias:true});
  renderer.setSize(innerWidth,innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  document.body.appendChild(renderer.domElement);
  window.renderer=renderer;

  clock=new THREE.Clock();window.clock=clock;
  scene.add(new THREE.HemisphereLight(0xffffff,0x666666,0.9));
  const dir=new THREE.DirectionalLight(0xffffff,0.8);
  dir.position.set(20,40,10);scene.add(dir);

  const ground=new THREE.Mesh(new THREE.PlaneGeometry(120,120),new THREE.MeshLambertMaterial({color:0xbfa365}));
  ground.rotation.x=-Math.PI/2;scene.add(ground);

  const redBase=new THREE.Mesh(new THREE.PlaneGeometry(8,8),new THREE.MeshBasicMaterial({color:0x991b1b}));
  redBase.rotation.x=-Math.PI/2;redBase.position.set(-15,.02,0);scene.add(redBase);

  const blueBase=new THREE.Mesh(new THREE.PlaneGeometry(8,8),new THREE.MeshBasicMaterial({color:0x1d4ed8}));
  blueBase.rotation.x=-Math.PI/2;blueBase.position.set(15,.02,0);scene.add(blueBase);

  const wallMat=new THREE.MeshLambertMaterial({color:0x6b7280});
  [[0,1,-10,8,2,1],[0,1,10,8,2,1],[-8,1,0,1,2,8],[8,1,0,1,2,8],[0,1,0,4,2,4]].forEach(([x,y,z,w,h,d])=>{
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),wallMat);
    m.position.set(x,y,z);scene.add(m);
  })

  window.addEventListener("resize",()=>{
    camera.aspect=innerWidth/innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth,innerHeight);
  })
  initJoystick();
  bindUi();
  animate();
}

function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),0.1);
  if(window.connected&&window.me.alive){
    const speed=window.me.inTank?7:5.5;
    const fwd=new THREE.Vector3(-Math.sin(window.me.yaw),0,-Math.cos(window.me.yaw));
    const right=new THREE.Vector3(Math.cos(window.me.yaw),0,-Math.sin(window.me.yaw));
    window.me.x+=(fwd.x*window.input.joyY+right.x*window.input.joyX)*speed*dt;
    window.me.z+=(fwd.z*window.input.joyY+right.z*window.input.joyX)*speed*dt;
    window.me.x=Math.max(-55,Math.min(55,window.me.x));
    window.me.z=Math.max(-55,Math.min(55,window.me.z));
    camera.position.set(window.me.x,window.me.inTank?3.2:1.65,window.me.z);
    camera.rotation.y=window.me.yaw;camera.rotation.x=window.me.pitch;
    if(window.me.fireCooldown>0) window.me.fireCooldown-=dt;
    if(window.reloading){
      window.reloadTimer-=dt;
      if(window.reloadTimer<=0){
        window.reloading=false;
        window.ammo=window.getWeapon().mag;
      }
    }
    window.updateMyTank();
  }
  window.updateBullets(dt);
  window.updateExplosions(dt);
  window.checkBulletCollisions();
  renderer.render(scene,camera);
}
