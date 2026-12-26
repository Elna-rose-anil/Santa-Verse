/* Level 1 — Penguin Ice Land snowball duel. */
window.FightScene = (function () {
  const W=window.SantaWorld,T=window.THREE,el=id=>document.getElementById(id);
  let active=false,phase="ready",sim,scene,santa,penguin,santaArm,penguinWing,piece;
  let ballGeometry,ballMaterial,ballMeshes=new Map(),bursts=[],visualTime=0,awardTime=0;
  const controls={left:false,right:false,duck:false,throw:false};
  function clearControls() { Object.keys(controls).forEach(k=>controls[k]=false); }
  function setPhase(p) {
    phase=p;
    document.body.classList.toggle("fight-playing",p==="playing");
    el("fightHud").hidden=!(p==="ready" || p==="playing");
  }
  function igloo(parent) {
    const g=W.group(parent); g.position.set(3.8,0,-3.4);
    W.ball(g,0xc2e3f3,0,-.09,0,2.7,.22,2.65);
    W.mesh(g,new T.SphereGeometry(2.15,20,10,0,Math.PI*2,0,Math.PI/2),0xa4cfe4,0,0,0);
    for(let row=0;row<5;row++) {
      const y=.2+row*.4, r=Math.sqrt(2.15*2.15-y*y);
      const count=Math.max(6,Math.round(2*Math.PI*r/.78));
      for(let i=0;i<count;i++) {
        const a=(i+(row%2)*.5)*Math.PI*2/count;
        if(y<1.3 && Math.cos(a)>.93) continue;
        const b=W.box(g,(i+row)%3===0?0xc7e5f3:0xb5d9eb,
          Math.sin(a)*r,y,Math.cos(a)*r,2*Math.PI*r/count*.94,.36,.15);
        b.rotation.y=a;
      }
    }
    W.ball(g,0xd9eff9,0,2.05,0,.57,.2,.57);
    const door=new T.Shape();
    door.moveTo(-.55,0); door.lineTo(.55,0); door.lineTo(.55,.8);
    door.absarc(0,.8,.55,0,Math.PI,false); door.lineTo(-.55,0);
    W.mesh(g,new T.ShapeGeometry(door),0x426c89,0,0,2.19);
    W.mesh(g,new T.TorusGeometry(.63,.13,7,18,Math.PI),0xd5ebf6,0,.8,2.22);
    for(const x of [-.63,.63]) W.box(g,0xd5ebf6,x,.4,2.22,.22,.8,.23);
  }
  function makePenguin(parent) {
    const g=W.group(parent), eyes=[];
    W.ball(g,0x294461,0,.92,0,.52,.79,.43);
    W.ball(g,0xeaf4ee,0,.93,.29,.38,.57,.2);
    W.ball(g,0x294461,0,1.62,0,.46,.44,.4);
    W.ball(g,0xeaf4ee,0,1.6,.27,.34,.3,.18);
    for(const s of [-1,1]) {
      const e=W.ball(g,0x19293d,s*.15,1.68,.42,.065,.085,.045); eyes.push(e);
      W.ball(g,0xf4a33c,s*.23,.16,.12,.2,.13,.32);
    }
    const beak=W.cone(g,0xf3a13b,0,1.56,.48,0,.15,.27,8);
    beak.rotation.x=Math.PI/2;
    W.cone(g,0xd54a41,0,1.34,0,.39,.43,.17,12);
    W.box(g,0xd54a41,.25,1.12,.37,.18,.42,.1).rotation.z=.2;
    const wing=W.group(g); wing.position.set(-.44,1.23,0);
    W.ball(wing,0x294461,-.12,-.28,0,.16,.42,.2);
    const other=W.group(g); other.position.set(.44,1.23,0);
    W.ball(other,0x294461,.12,-.28,0,.16,.42,.2);
    g.userData.eyes=eyes; return {g,wing};
  }
  function build() {
    scene=GameWorld.reset();
    scene.background=new T.Color(0x84b4d5);
    scene.fog=new T.FogExp2(0xa1c8e1,.018);
    scene.add(new T.HemisphereLight(0xe0f3ff,0x8ba5c7,1.05));
    const sun=new T.DirectionalLight(0xffe3b8,1.65); sun.position.set(-5,9,6); scene.add(sun);
    const rim=new T.DirectionalLight(0xa0d6ff,.7); rim.position.set(4,5,-5); scene.add(rim);
    const water=W.mesh(scene,new T.PlaneGeometry(160,160),0x4b91b3,0,-.34,0);
    water.rotation.x=-Math.PI/2;
    const ice=W.cone(scene,0xc9e5f1,0,-.19,0,10,10.3,.35,32); ice.scale.z=.7;
    const snow=W.cone(scene,0xe0edf5,0,-.01,0,9.8,9.9,.08,32); snow.scale.z=.7;
    for(let i=0;i<16;i++) {
      const x=-45+i*6, z=-23-(i%4)*3;
      const m=W.mesh(scene,new T.ConeGeometry(5+(i%3)*2,9+(i%5)*2,5),0x729bb9,x,-2,z);
      m.rotation.y=i;
    }
    for(let i=0;i<12;i++) {
      const x=-8+i*1.45;
      W.ball(scene,0xc7e1f1,x,.02,-4.7-Math.sin(i)*.5,.9,.18,.6);
    }
    igloo(scene);
    santa=W.santa(scene); santa.position.set(-3.1,.04,.65); santa.rotation.y=.5;
    const santaArms=santa.children.filter(o=>o.isGroup);
    santaArm=santaArms.find(o=>o.position.x>0);
    const penguinParts=makePenguin(scene);
    penguin=penguinParts.g; penguinWing=penguinParts.wing;
    penguin.position.set(3.2,.04,.4); penguin.rotation.y=-.4;
    piece=W.star(scene,5.55,2.65,-3.4,.42);
    ballGeometry=new T.SphereGeometry(.17,10,8);
    ballMaterial=new T.MeshStandardMaterial({color:0xf0faff,flatShading:true});
    ballMeshes=new Map(); bursts=[];
    for(let i=0;i<10;i++) bursts.push(W.ball(scene,0xf0faff,0,0,0,.07,.07,.07));
    visualTime=0; camera();
  }
  function camera() {
    const cam=GameWorld.camera, d=10.5*Math.max(1,1.5/cam.aspect);
    cam.position.set(0,1.4+d*.17,d); cam.lookAt(0,1.35,0); cam.updateMatrixWorld();
  }
  function enter(result) {
    active=true; clearControls(); sim=SnowballCore.create(result?result.strength:0);
    build(); setPhase("ready");
    GameUI.mode("fight","05 / PENGUIN ICE LAND","LEVEL 1 · SNOWBALL FIGHT",
      "← → move · Hold ↓ to duck · Space throws snowballs. Empty the penguin's life bar to recover star piece 1. Candy bonus +"+(result?result.strength:0)+"%.",
      "Start fight","ENTER ↵","Back to hub");
    el("fightHud").hidden=false; draw();
  }
  function lifeBar(id,fill,text,life,max) {
    el(fill).style.width=(100*life/max)+"%";
    el(text).textContent=life+" / "+max;
    el(id).setAttribute("aria-valuemin","0");
    el(id).setAttribute("aria-valuemax",String(max));
    el(id).setAttribute("aria-valuenow",String(life));
  }
  function projectBar(id,x,y,z) {
    const v=new T.Vector3(x,y,z).project(GameWorld.camera), stage=el("stage");
    el(id).style.left=((v.x*.5+.5)*stage.clientWidth)+"px";
    el(id).style.top=((-v.y*.5+.5)*stage.clientHeight)+"px";
  }
  function draw() {
    GameUI.stats({items:[["Gift",GameItems.claimed(0)?"Collected":"0 / 1"]]});
    const p=sim.p,e=sim.enemy,t=visualTime;
    camera();
    santa.position.set(p.x,.04+Math.sin(t*5)*.018,.65);
    santa.scale.set(1+p.flash*.35,p.duck ? .48 : 1,1);
    santa.rotation.z=phase==="playing" && (controls.left||controls.right)?Math.sin(t*12)*.035:0;
    if(santaArm) santaArm.rotation.z=.35+Math.sin(Math.PI*Math.max(0,Math.min(1,(.5-p.cooldown)/.28)))*1.3;
    penguin.position.set(e.x,.04+Math.sin(t*5+1)*.035,.4);
    penguinWing.rotation.z=-.2-Math.sin(Math.PI*Math.max(0,Math.min(1,(e.throwTimer-1.22)/.5)))*1.2;
    W.animateEyes(santa,t,0); W.animateEyes(penguin,t,1.8);
    penguin.scale.set(1+e.flash*.35,1,1);
    piece.rotation.z=Math.sin(t*1.8)*.12;
    const live=new Set(sim.balls);
    ballMeshes.forEach((m,b)=>{if(!live.has(b)) {scene.remove(m);ballMeshes.delete(b);}});
    sim.balls.forEach(b=>{
      let m=ballMeshes.get(b);
      if(!m) {m=new T.Mesh(ballGeometry,ballMaterial);scene.add(m);ballMeshes.set(b,m);}
      m.position.set(b.x,b.y,.85);
    });
    const flash=p.flash>0?p.flash:e.flash, bx=p.flash>0?p.x:e.x;
    bursts.forEach((m,i)=>{
      m.visible=flash>0;
      if(flash>0) {
        const a=i*Math.PI*2/10, r=(1-flash/.28)*.75+.1;
        m.position.set(bx+Math.cos(a)*r,1.4+Math.sin(a)*r,1);
      }
    });
    lifeBar("santaLife","santaLifeFill","santaLifeText",p.life,p.maxLife);
    lifeBar("penguinLife","penguinLifeFill","penguinLifeText",e.life,e.maxLife);
    projectBar("santaLife",p.x,p.duck?1.65:3.05,.65);
    projectBar("penguinLife",e.x,2.3,.4);
  }
  function pause() {
    if(phase!=="playing") return;
    clearControls(); sim.input(controls); setPhase("paused");
    GameUI.mode("fight","05 / PENGUIN ICE LAND","FIGHT PAUSED","Your snowball fight is paused.",
      "Resume fight","ENTER ↵","Back to hub");
  }
  function outcome() {
    const won=sim.status==="won";
    clearControls(); setPhase(won?"won":"lost");
    if(won) {
      HubScene.completeLevel(0);
      awardTime=0;
      GameUI.mode("fight","05 / PENGUIN ICE LAND","STAR PIECE 1 RECOVERED",
        "The penguin gives Santa the first star piece. The Blue Forest portal is now open.",
        "Return to hub","ENTER ↵",null);
    } else {
      GameUI.mode("fight","05 / PENGUIN ICE LAND","GAME OVER",
        "Santa lost the snowball fight. Retry Level 1 from the runner.",
        "Retry level","ENTER ↵","Back to hub");
    }
    el("fightResultTitle").textContent=won?"STAR PIECE 1 RECOVERED":"GAME OVER";
    el("fightResultText").textContent=won?"Returning to the hub · Enter to continue":"Press Enter to retry Level 1";
    el("fightPiece").hidden=!won; el("fightResult").hidden=false;
    santa.visible=true; penguin.visible=true;
  }
  function confirm() {
    if(phase==="ready" || phase==="paused") { setPhase("playing"); return; }
    if(phase==="won") Game.goHub();
    if(phase==="lost") Game.goRunner(0);
  }
  function update(dt,t) {
    if(!active) return;
    if(phase==="won") {
      awardTime+=dt;
      if(awardTime>=4) Game.goHub();
      return;
    }
    if(phase==="ready" || phase==="playing") {
      visualTime+=dt;
      if(phase==="playing") {
        sim.input(controls); sim.step(dt);
        if(sim.status!=="running") { outcome(); return; }
      }
      draw();
    }
  }
  function leave() {
    active=false; clearControls(); setPhase("ready");
    el("fightHud").hidden=true; el("fightResult").hidden=true;
    ballMeshes.forEach(m=>scene.remove(m)); ballMeshes.clear();
    if(ballGeometry) ballGeometry.dispose();
    if(ballMaterial) ballMaterial.dispose();
    ballGeometry=null; ballMaterial=null;
  }
  const keys={ArrowLeft:"left",ArrowRight:"right",ArrowDown:"duck",Space:"throw"};
  window.addEventListener("keydown",e=>{
    if(!active) return;
    if(e.key==="Escape" && !e.repeat) {
      if(phase==="playing") pause(); else if(phase==="paused") confirm();
      return;
    }
    const a=keys[e.code];
    if(phase==="playing" && a) {
      e.preventDefault(); controls[a]=true;
      if(a==="throw" && !e.repeat) sim.requestThrow();
    }
  });
  window.addEventListener("keyup",e=>{const a=keys[e.code];if(a) controls[a]=false;});
  window.addEventListener("blur",()=>{clearControls();if(active && phase==="playing") pause();});
  el("fightPause").addEventListener("click",pause);
  document.querySelectorAll("[data-fight-action]").forEach(b=>{
    const a=b.dataset.fightAction;
    b.addEventListener("pointerdown",e=>{
      if(!active || phase!=="playing") return;
      e.preventDefault(); b.setPointerCapture(e.pointerId); controls[a]=true;
      if(a==="throw") sim.requestThrow();
    });
    const release=()=>{controls[a]=false;};
    b.addEventListener("pointerup",release); b.addEventListener("pointercancel",release);
    b.addEventListener("lostpointercapture",release);
  });
  return {enter,leave,confirm,update,get playing(){return active && phase==="playing";}};
})();
