/* Krampus's snowy fortress, built from the shared world shapes. */
window.BossScene=(function(){
  const W=SantaWorld,T=THREE,C=BossCore,el=id=>document.getElementById(id);
  let active=false,phase="portal",sim,scene,santa,krampus,portal,ring,comet,crystal,wave,
    shots=[],clock=0,intro=0,bombPop;
  const keys={left:false,right:false,blast:false};
  function clear(){Object.keys(keys).forEach(k=>keys[k]=false);}
  function setPhase(p){
    phase=p;document.body.classList.toggle("boss-playing",p==="playing");
    el("bossHud").hidden=p!=="playing";
    el("bossOverlay").hidden=p!=="portal";
    el("bossOverlay").querySelector("strong").textContent="Krampus's Fortress";
  }
  function build(){
    scene=GameWorld.reset();scene.background=new T.Color(0x17152f);
    scene.fog=new T.FogExp2(0x292341,.025);
    scene.add(new T.HemisphereLight(0x9b91ce,0x352848,.7));
    const moon=new T.DirectionalLight(0xa6c7ff,.95);moon.position.set(-5,10,6);scene.add(moon);
    const rim=new T.PointLight(0x9c43ff,2,15);rim.position.set(4,3,-2);scene.add(rim);
    const ground=W.mesh(scene,new T.PlaneGeometry(100,100),0x526684,0,-.3,0);
    ground.rotation.x=-Math.PI/2;
    W.cone(scene,0x38415d,0,-.14,0,7.1,7.4,.3,16).scale.z=.54;
    W.cone(scene,0x829bbd,0,.015,0,7,7,.07,16).scale.z=.54;
    W.box(scene,0x39314f,0,1.7,-7,26,4,3);
    for(let x=-12;x<=12;x+=1.2)W.box(scene,0x49405e,x,3.85,-5.7,.7,.8,.8);
    for(const x of [-11,-6,0,6,11]){
      W.cone(scene,0x3b3153,x,2.7,-7,1.15,1.4,5.4,8);
      W.cone(scene,0x69517d,x,6,-7,0,1.6,2.4,8);
      W.cone(scene,0xa8b8d3,x,6.5,-7,0,1.05,1.5,8);
      W.box(scene,0xb073eb,x,3.4,-5.77,.18,.7,.08).material.emissive.setHex(0x6b24a2);
    }
    for(let i=0;i<18;i++){
      const x=-23+i*2.8;
      const m=W.mesh(scene,new T.ConeGeometry(4+i%3,9+i%5,5),0x343858,x,1,-18-(i%3)*3);
      m.rotation.y=i;
    }
    santa=W.santa(scene);santa.position.z=.2;
    krampus=W.krampus(scene);krampus.position.set(4.2,.06,0);krampus.scale.setScalar(1.45);krampus.rotation.y=-.25;
    portal=W.portal(scene,0,0,0xad64f3);portal.position.set(0,.06,0);portal.scale.setScalar(1.65);
    ring=W.mesh(scene,new T.RingGeometry(.72,.82,40),0xb45df6,0,.065,0,{emissive:0x8626dc,emissiveIntensity:1.5,side:T.DoubleSide});
    ring.rotation.x=-Math.PI/2;

    crystal=W.mesh(scene,new T.OctahedronGeometry(.52),0xb683ff,0,0,0,{emissive:0x7027bb,emissiveIntensity:1});
    wave=W.mesh(scene,new T.TorusGeometry(1,.11,6,30),0xba71ff,0,0,0,{emissive:0x852bd1,emissiveIntensity:1.4});
    wave.rotation.y=Math.PI/2;
    bombPop=W.group(scene);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      W.ball(bombPop,[0xffdf73,0xe94853,0x76ddad][i%3],Math.cos(a)*.65,Math.sin(a)*.65,0,.14,.2,.14);
    }
    W.glow(bombPop,0xffc756,0,0,0,.45);
    shots=[];clock=0;camera();
  }
  function camera(){
    const cam=GameWorld.camera,f=Math.max(1,1.65/cam.aspect);
    cam.position.set(0,4.8*f,13.4*f);cam.lookAt(0,2.1,0);cam.updateMatrixWorld();
  }
  function enter(){
    active=true;clear();sim=C.create();intro=0;
    GameUI.mode("boss","11 / KRAMPUS FORTRESS","PURPLE PORTAL",
      "The restored star opens a portal to Krampus's snowy fortress.","Continue","ENTER ↵","Back to hub");
    build();setPhase("portal");draw();GameWorld.render();
  }
  function dialogue(n){
    setPhase("dialogue"+n);
    GameUI.mode("boss","11 / KRAMPUS FORTRESS",n===1?"KRAMPUS":"SANTA",
      n===1?"Krampus: That star belongs to me!":
      "Santa: Christmas magic belongs to everyone! ← → move · ↑ jump · Space star shot · B Sugar Bomb. Jump when the ground wave approaches and move out of crystal circles.",
      n===1?"Continue":"Start fight","ENTER ↵","Back to hub");
  }
  function start(){
    sim=C.create();clear();setPhase("playing");
    GameUI.mode("boss","11 / KRAMPUS FORTRESS","FORTRESS DUEL","Move out of crystal circles and jump the ground wave.","","",null);
    setPhase("playing");
  }
  function draw(){
    camera();clock+=.016;
    const playing=phase==="playing"||phase==="lost"||phase==="won";
    const times=C.timing();
    portal.visible=phase==="portal";santa.visible=krampus.visible=!portal.visible;
    santa.position.set(sim.x,.06+C.height(sim),.2);
    santa.rotation.y=.35;
    krampus.position.y=.06+Math.sin(clock*2)*.035;
    krampus.rotation.z=sim.bossFlash>0?Math.sin(sim.bossFlash*30)*.12:0;
    W.animateEyes(santa,clock,0);W.animateEyes(krampus,clock,1);
    const kind=C.ATTACKS[sim.attack%2],warning=sim.phase==="warning",strike=sim.phase==="strike";
    ring.visible=playing&&(warning||strike);
    ring.position.set(kind==="wave"?0:sim.target,.07,0);
    ring.scale.set(kind==="wave"?6:1,kind==="wave"?.38:1,1);
    crystal.visible=playing&&(warning||strike)&&kind==="crystal";
    crystal.position.set(sim.target,warning?4.5:4.5-4.2*Math.min(1,sim.clock/times.strike),0);
    crystal.rotation.y=clock*3;
    wave.visible=playing&&strike&&kind==="wave";
    wave.position.set(4.2-sim.clock/times.strike*10,.55,0);wave.scale.setScalar(1.05);
    bombPop.visible=sim.bombFlash>0;
    bombPop.position.set(4.2,1.8,0);
    bombPop.scale.setScalar(1+(.75-sim.bombFlash)*3);bombPop.rotation.z=clock*3;
    while(shots.length<sim.shots.length){
      const g=W.group(scene);W.glow(g,0xffcc63,0,0,0,.19);shots.push(g);
    }
    shots.forEach((m,i)=>{const q=sim.shots[i];m.visible=!!q;if(q)m.position.set(q.x,q.h,.2);});
    el("bossSantaFill").style.width=sim.hp+"%";
    el("bossEnemyFill").style.width=sim.bossHp+"%";
    if(phase==="playing"||phase==="won"||phase==="lost")GameUI.stats({shots:sim.shotsFired,bombs:GameItems.bombs});
    el("bossWarning").textContent=warning?
      (kind==="crystal"?"Crystal · leave the circle":"Ground wave · jump")+
      " · "+Math.max(0,times.warning-sim.clock).toFixed(1)+"s":
      sim.phase==="recovery"?"Fire star shots · B Sugar Bomb":"Attack!";
    el("bossWarning").classList.toggle("exposed",sim.phase==="recovery");
  }
  function outcome(){
    const won=sim.status==="won";clear();setPhase(won?"won":"lost");intro=0;
    if(won){
      try{localStorage.setItem("santaverse.boss.v1","true");}catch(_){}
      GameUI.mode("boss","11 / KRAMPUS FORTRESS","VICTORY","Krampus retreats. The restored star brings Christmas magic home.","See ending","ENTER ↵","Back to hub");
      window.GameSound?.play("win");
    }else GameUI.mode("boss","11 / KRAMPUS FORTRESS","GAME OVER","Your completed levels and remaining Sugar Bombs are safe. Retry only this fight.","Retry fight","ENTER ↵","Back to hub");
  }
  function confirm(){
    if(phase==="portal")dialogue(1);
    else if(phase==="dialogue1")dialogue(2);
    else if(phase==="dialogue2"||phase==="lost")start();
    else if(phase==="won")Game.goFinale();
    else if(phase==="paused")setPhase("playing");
  }
  function pause(){
    if(phase!=="playing")return;
    clear();setPhase("paused");
    GameUI.mode("boss","11 / KRAMPUS FORTRESS","FIGHT PAUSED","The fortress duel is paused.","Resume fight","ENTER ↵","Back to hub");
  }
  function update(dt){
    if(!active)return;
    if(phase==="portal"){intro+=dt;if(intro>=1.8)dialogue(1);}
    if(phase==="playing"){
      if(keys.blast)C.action(sim,"blast");
      C.step(sim,dt,keys);
      if(sim.status!=="running")outcome();
    }
    if(phase==="won"){intro+=dt;if(intro>=4){Game.goFinale();return;}}
    draw();
  }
  function leave(){active=false;clear();setPhase("ready");el("bossHud").hidden=true;}
  const keyMap={ArrowLeft:"left",ArrowRight:"right",Space:"blast"};
  window.addEventListener("keydown",e=>{
    if(!active)return;
    if(e.code==="Escape"&&!e.repeat){if(phase==="playing")pause();else if(phase==="paused")confirm();return;}
    if(phase!=="playing")return;
    if(keyMap[e.code]||e.code==="ArrowUp"||e.code==="KeyB"){
      e.preventDefault();
      if(keyMap[e.code]){keys[keyMap[e.code]]=true;if(e.code==="Space"&&!e.repeat)C.action(sim,"blast");}
      else if(!e.repeat)C.action(sim,e.code==="ArrowUp"?"jump":"bomb");
    }
  });
  window.addEventListener("keyup",e=>{if(keyMap[e.code])keys[keyMap[e.code]]=false;});
  window.addEventListener("blur",()=>{clear();if(active)pause();});
  el("bossPause").addEventListener("click",pause);
  document.querySelectorAll("[data-boss]").forEach(b=>{
    const a=b.dataset.boss;
    b.addEventListener("pointerdown",e=>{
      if(phase!=="playing")return;
      e.preventDefault();b.setPointerCapture(e.pointerId);
      if(a in keys)keys[a]=true;
      if(a!=="left"&&a!=="right")C.action(sim,a);
    });
    const release=()=>{if(a in keys)keys[a]=false;};
    b.addEventListener("pointerup",release);b.addEventListener("pointercancel",release);
    b.addEventListener("lostpointercapture",release);
  });
  return {enter,leave,confirm,update,get playing(){return active&&phase==="playing";}};
})();
