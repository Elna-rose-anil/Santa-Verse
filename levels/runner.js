/* Shared snowy runner. The challenge after the track is a future step. */
window.RunnerScene = (function () {
  const W=window.SantaWorld, C=window.RunnerCore, T=window.THREE;
  const el=id=>document.getElementById(id);
  const names=["Penguin Ice Land","Blue Forest","Elf Village"];
  let active=false, phase="ready", level=0, track, sim, root, hero, legs, arms, shadow, treats;
  let crashTime=0, impactStars, giftMesh;
  const CRASH_DURATION=1.15;

  function setPhase(p) {
    phase=p;
    const live=p==="playing" || p==="crashing";
    document.body.classList.toggle("runner-playing",live);
    el("runnerHud").hidden=!live;
    el("runnerImpact").hidden=p!=="crashing";
    el("runnerPause").disabled=p==="crashing";
  }
  function makeHero(scene) {
    const body=W.group(scene), legs=[], arms=[];
    W.ball(body,0xc92738,0,1.12,0,.53,.64,.39);
    W.cone(body,0xffeddb,0,.68,0,.46,.54,.14,12);
    W.cone(body,0x50333a,0,.99,0,.52,.52,.12,12);
    W.ball(body,0xf0ad83,0,1.85,-.05,.4,.39,.36);
    W.ball(body,0xffeddb,0,1.65,-.27,.36,.36,.25);
    W.cone(body,0xffeddb,0,2.12,0,.39,.42,.14,12);
    const hat=W.cone(body,0xd52b39,.03,2.36,.02,.03,.37,.44,10);
    hat.rotation.z=-.2;
    W.ball(body,0xffeddb,.09,2.56,.02,.13,.13,.13);
    // Sack and straps face the camera.
    W.ball(body,0x98603a,0,1.26,.39,.35,.45,.22);
    W.cone(body,0xd39a55,0,1.63,.4,.12,.2,.15,8);
    for(const side of [-1,1]) {
      const leg=W.group(body);
      leg.position.set(side*.22,.73,0);
      W.ball(leg,0xc92738,0,-.22,0,.18,.31,.19);
      W.cone(leg,0xffeddb,0,-.43,0,.16,.16,.11,10);
      W.ball(leg,0x44303a,0,-.57,-.08,.17,.15,.28);
      legs.push(leg);
      const arm=W.group(body);
      arm.position.set(side*.47,1.46,0);
      W.ball(arm,0xc92738,0,-.26,0,.18,.35,.18);
      W.cone(arm,0xffeddb,0,-.48,0,.16,.16,.12,10);
      W.ball(arm,0xb72132,0,-.59,0,.16,.18,.16);
      arms.push(arm);
    }
    return {body,legs,arms};
  }
  function instance(parent,geo,color,transforms) {
    const mat=new T.MeshStandardMaterial({color,flatShading:true,roughness:.9});
    const m=new T.InstancedMesh(geo,mat,transforms.length);
    const dummy=new T.Object3D();
    transforms.forEach((v,i)=>{
      dummy.position.set(v[0],v[1],v[2]);
      dummy.scale.set(v[3],v[4],v[5]);
      dummy.rotation.set(0,v[6]||0,0); dummy.updateMatrix(); m.setMatrixAt(i,dummy.matrix);
    });
    m.frustumCulled=false; parent.add(m);
  }
  function forest(parent,rng) {
    const trunks=[], foliage=[[],[],[]], caps=[[],[],[]], snowbanks=[];
    for(let s=-12;s<C.LENGTH+45;s+=4.4) for(const side of [-1,1]) for(let band=0;band<3;band++) {
      const x=side*(7+band*8+rng()*5), z=-s+rng()*3, h=3.2+rng()*4.5;
      trunks.push([x,h*.12,z,h*.038,h*.24,h*.038]);
      for(let i=0;i<3;i++) {
        const r=h*(.27-i*.052), y=h*(.36+i*.19);
        foliage[i].push([x,y,z,r,h*.43,r,rng()*6.28]);
        caps[i].push([x,y+h*.105,z,r*.68,h*.25,r*.68,rng()*6.28]);
      }
      if(band===0) snowbanks.push([x,0,z,1.2+rng()*1.5,.18+rng()*.28,1.5+rng()]);
    }
    instance(parent,new T.CylinderGeometry(1,1,1,6),0x674638,trunks);
    for(let i=0;i<3;i++) {
      instance(parent,new T.ConeGeometry(1,1,7),i===2?0x318272:0x226458,foliage[i]);
      instance(parent,new T.ConeGeometry(1,1,7),0xd6ecf8,caps[i]);
    }
    instance(parent,new T.IcosahedronGeometry(1,1),0xc3dff0,snowbanks);
  }
  function obstacle(parent,o) {
    const g=W.group(parent); g.position.set((o.lane-1)*C.LANE_WIDTH,0,-o.s);
    if(o.span>1 || o.wide) {
      const span=o.span||3;
      g.scale.x=o.type==="log" ? (span===3?4:2.56) : (span===3?3.35:2.23);
    }
    if(o.type==="tree") {
      W.pine(g,0,0,0,3.5);
      W.ball(g,0xb6d5e9,0,.03,0,.95,.16,.8);
    } else if(o.type==="log") {
      const log=W.cone(g,0x855035,0,.31,0,.29,.32,1.95,9);
      log.rotation.z=Math.PI/2;
      for(const x of [-.98,.98]) {
        const end=W.cone(g,0xd2a16a,x,.31,0,.24,.24,.025,10); end.rotation.z=Math.PI/2;
      }
      W.ball(g,0xd7ebf7,0,.56,0,.78,.08,.22);
    } else {
      W.cone(g,0x694937,0,.85,0,.12,.15,1.7,7).position.x=1.02;
      const branch=W.cone(g,0x79523c,0,1.65,0,.13,.18,2.35,7);
      branch.rotation.z=Math.PI/2;
      W.ball(g,0x236855,.1,1.82,0,1.08,.22,.43);
      W.ball(g,0xcce5f4,.1,2,0,.96,.13,.37);
    }
  }
  function candyTemplate() {
    const g=W.group(), points=[
      new T.Vector3(0,-.43,0),new T.Vector3(0,.19,0),
      new T.Vector3(.04,.42,0),new T.Vector3(.24,.46,0),new T.Vector3(.36,.31,0)
    ];
    const curve=new T.CatmullRomCurve3(points);
    W.mesh(g,new T.TubeGeometry(curve,30,.075,7,false),0xfff1da,0,0,0);
    for(let i=0;i<9;i++) {
      const pts=[];
      for(let j=0;j<5;j++) pts.push(curve.getPointAt(Math.min(1,(i+.1+j*.11)/9)));
      W.mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),5,.079,7,false),0xe13b43,0,0,0);
    }
    return g;
  }
  function buildScene() {
    const scene=GameWorld.reset(), rng=C.random(track.seed ^ 0x51af);
    GameWorld.useRunnerLighting();
    scene.background=new T.Color(0x7da9d0);
    scene.fog=new T.FogExp2(0x9dbedb,.011);
    scene.add(new T.HemisphereLight(0xd7ecff,0x819fbc,.7));
    const sun=new T.DirectionalLight(0xffe2b4,1); sun.position.set(-7,12,5); scene.add(sun);
    const rim=new T.DirectionalLight(0xa1caff,.35); rim.position.set(4,6,-7); scene.add(rim);
    for(let i=0;i<19;i++) {
      const m=W.mesh(scene,new T.ConeGeometry(8+rng()*9,17+rng()*18,5),0x567b9c,-110+i*12,-7,-75-rng()*30);
      m.rotation.y=rng()*6;
    }
    root=W.group(scene);
    const ground=W.mesh(root,new T.PlaneGeometry(160,C.LENGTH+110),0xa9c7dc,0,-.04,-C.LENGTH/2);
    ground.rotation.x=-Math.PI/2;
    W.box(root,0x82a9c3,0,-.016,-C.LENGTH/2,7.65,.035,C.LENGTH+35);
    for(const lane of [-1,0,1])
      W.box(root,lane===0?0x91b5cc:0x89aec8,lane*C.LANE_WIDTH,.005,-C.LENGTH/2,2.36,.015,C.LENGTH+35);
    const marks=[];
    for(let s=-10;s<C.LENGTH+15;s+=3.4) for(const x of [-1.25,1.25])
      marks.push([x,.025,-s,.075,.018,.95]);
    instance(root,new T.BoxGeometry(1,1,1),0xe4f3ff,marks);
    forest(root,rng);
    track.obstacles.forEach(o=>obstacle(root,o));
    const template=candyTemplate();
    treats=track.candy.map(c=>{
      const m=template.clone(true); m.position.set((c.lane-1)*C.LANE_WIDTH,1.05,-c.s);
      root.add(m); return m;
    });
    giftMesh=W.group(root);
    W.box(giftMesh,0xe94853,0,0,0,.72,.68,.72);
    W.box(giftMesh,0xffcf5a,0,0,0,.13,.71,.75);
    W.box(giftMesh,0xffcf5a,0,.32,0,.76,.09,.14);
    W.ball(giftMesh,0xffcf5a,-.14,.42,0,.16,.09,.1);
    W.ball(giftMesh,0xffcf5a,.14,.42,0,.16,.09,.1);
    giftMesh.position.set((track.gift.lane-1)*C.LANE_WIDTH,1.05,-track.gift.s);
    // A visible finish arch.
    for(const x of [-4,4]) {
      W.cone(root,0x976442,x,2,-C.LENGTH,.18,.25,4,8);
      W.glow(root,0xffc45d,x,4.15,-C.LENGTH,.25);
    }
    W.box(root,0xb83d39,0,3.8,-C.LENGTH,8,.34,.35);
    W.star(root,0,4.35,-C.LENGTH,.42);
    const h=makeHero(scene); hero=h.body; legs=h.legs; arms=h.arms;
    impactStars=W.group(scene);
    for(let i=0;i<5;i++) W.star(impactStars,0,0,0,.13);
    impactStars.visible=false;
    shadow=W.mesh(scene,new T.CircleGeometry(1,24),0x587991,0,.035,0,{transparent:true,opacity:.32});
    shadow.rotation.x=-Math.PI/2; shadow.scale.set(.52,.4,1);
    // Diffuse materials keep the snow and Santa's red coat readable at speed.
    const matte=new Map();
    scene.traverse(o=>{
      const m=o.material;
      if(!m || !m.isMeshStandardMaterial) return;
      if(!matte.has(m)) matte.set(m,new T.MeshLambertMaterial({
        color:m.color,emissive:m.emissive,emissiveIntensity:m.emissiveIntensity,
        flatShading:true,transparent:m.transparent,opacity:m.opacity,side:m.side
      }));
      o.material=matte.get(m);
    });
    matte.forEach((_,old)=>old.dispose());
    const camera=GameWorld.camera;
    camera.position.set(0,3.5,8); camera.lookAt(0,1.15,-6.5); camera.updateMatrixWorld();
  }
  function prepare(seed=(Math.random()*4294967296)>>>0) {
    track=C.generate(seed,level);
    sim=C.simulation(track);
    buildScene();
    setPhase("ready");
    GameUI.mode("runner","04 / RUNNER","LEVEL "+(level+1)+" · "+names[level].toUpperCase(),
      "← → change lane · ↑ jump logs · ↓ slide under branches. Logs and branches may cover one, two or three lanes. Collect the gift for a Sugar Bomb.",
      "Start run","ENTER ↵","Back to hub");
    hud(); drawHero(0);
  }
  function enter(index) { active=true; level=Math.max(0,Math.min(2,index||0)); prepare(); }
  function hud() {
    const p=sim.p;
    GameUI.stats({candy:p.candy,items:[["Gift",p.gift||GameItems.claimed(level)?"Collected":"0 / 1"]]});
    el("runnerDistance").textContent=Math.floor(p.distance)+" / "+C.LENGTH+" m";
    el("runnerCandy").textContent=String(p.candy);
    el("runnerBonus").textContent="+"+(Math.floor(p.candy/10)*10)+"%";
  }
  function drawHero(t) {
    const p=sim.p, stride=t*12;
    hero.position.set(p.x,p.height,0);
    const sliding=p.slideTime>0;
    hero.scale.set(1,sliding ? .48 : 1,1);
    hero.rotation.x=sliding?-.55:0;
    hero.rotation.z=(p.lane-1)*.035;
    legs.forEach((g,i)=>{g.rotation.x=sliding?-.65:Math.sin(stride+i*Math.PI)*.8;});
    arms.forEach((g,i)=>{g.rotation.x=sliding?-.4:Math.sin(stride+i*Math.PI+Math.PI)*.75;});
    shadow.position.x=p.x;
    shadow.material.opacity=.32-p.height*.08;
    shadow.scale.set(.52+p.height*.06,.4+p.height*.05,1);
    root.position.z=p.distance;
    giftMesh.visible=!track.gift.taken&&!GameItems.claimed(level);
    giftMesh.position.y=1.05+Math.sin(t*3)*.09;
    giftMesh.rotation.y=Math.sin(t*2)*.25;
    treats.forEach((m,i)=>{
      m.visible=!track.candy[i].taken;
      m.position.y=1.05+Math.sin(t*3+i)*.09;
      m.rotation.y=Math.sin(t*2+i)*.3;
    });
  }
  function drawCrash(progress) {
    const p=sim.p;
    drawHero(p.distance/C.SPEED);
    const fall=1-Math.pow(1-progress,3);
    hero.scale.set(1,1,1);
    hero.position.set(p.x,p.height*(1-fall)+.12*fall,-.35*fall);
    hero.rotation.x=-1.42*fall;
    hero.rotation.z=(p.lane-1)*.035+.18*Math.sin(progress*Math.PI);
    arms.forEach((g,i)=>{g.rotation.x=(i?1:-1)*1.25*(1-fall)-.35*fall;});
    legs.forEach((g,i)=>{g.rotation.x=(i?1:-1)*.9*(1-fall);});
    impactStars.visible=true;
    impactStars.position.set(p.x,2.4*(1-fall)+.8*fall,-1.8*fall);
    impactStars.children.forEach((star,i)=>{
      const a=i*Math.PI*2/5+crashTime*5;
      star.position.set(Math.cos(a)*.67,Math.sin(a)*.2,Math.sin(a)*.48);
      star.rotation.z=crashTime*2+i;
    });
  }
  function showGameOver() {
    setPhase("lost");
    const hit=sim.p.hit==="branch"?"low branch":sim.p.hit;
    GameUI.mode("runner","04 / RUNNER","GAME OVER",
      "Santa was hurt after hitting a "+hit+". Press Enter to retry this race from the beginning.",
      "Retry race","ENTER ↵","Back to hub");
    el("runnerResult").hidden=false;
  }
  function pause() {
    if(phase!=="playing") return;
    setPhase("paused");
    GameUI.mode("runner","04 / RUNNER","RUN PAUSED","Your run is paused.",
      "Resume run","ENTER ↵","Back to hub");
  }
  function confirm() {
    if(!active) return;
    if(phase==="ready" || phase==="paused") { setPhase("playing"); return; }
    if(phase==="lost") {
      const seed=track.seed;
      prepare(seed); setPhase("playing"); return;
    }
    if(phase==="complete") Game.goHub();
  }
  function update(dt,t) {
    if(!active) return;
    if(phase==="playing") {
      sim.step(dt); hud(); drawHero(sim.p.distance/C.SPEED);
      if(sim.p.status==="lost") {
        crashTime=0;
        setPhase("crashing");
        drawCrash(0);
      } else if(sim.p.status==="complete") {
        if(level===0) { Game.goFight(getResult()); return; }
        if(level===1) { Game.goBlue(getResult()); return; }
        if(level===2) { Game.goElf(getResult()); return; }
        setPhase("complete");
        GameUI.mode("runner","04 / RUNNER","RUNNER COMPLETE",
          names[level]+" track cleared. "+sim.p.candy+" candy canes collected. Strength bonus +"+(Math.floor(sim.p.candy/10)*10)+"%. The challenge is the next step.",
          "Return to hub","ENTER ↵",null);
      }
    } else if(phase==="crashing") {
      crashTime+=dt;
      const progress=Math.min(crashTime/CRASH_DURATION,1);
      drawCrash(progress);
      if(progress===1) showGameOver();
    }
  }
  function action(a) { if(active && phase==="playing") sim.press(a); }
  const keys={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"jump",ArrowDown:"slide"};
  window.addEventListener("keydown",e=>{
    if(!active) return;
    if(e.key==="Escape" && !e.repeat) { if(phase==="playing") pause(); else if(phase==="paused") confirm(); return; }
    if(phase==="playing" && keys[e.key]) {
      e.preventDefault(); if(!e.repeat) action(keys[e.key]);
    }
  });
  window.addEventListener("blur",()=>{if(active && phase==="playing") pause();});
  el("runnerPause").addEventListener("click",pause);
  document.querySelectorAll("[data-runner-action]").forEach(button=>{
    button.addEventListener("pointerdown",e=>{e.preventDefault();action(button.dataset.runnerAction);});
  });
  function leave() { active=false; setPhase("ready"); }
  // The next challenge can consume this result after a successful run.
  function getResult() {
    if(!sim || sim.p.status!=="complete") return null;
    return {level,seed:track.seed,candy:sim.p.candy,strength:Math.floor(sim.p.candy/10)*10};
  }
  return {enter,leave,confirm,update,getResult,get playing(){return active && (phase==="playing" || phase==="crashing");}};
})();
