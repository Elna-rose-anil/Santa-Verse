/* Level 2 — gather materials and thaw the frozen Glimmerling. */
window.BlueScene = (function () {
  const W=window.SantaWorld,T=window.THREE,C=window.ForestCore,el=id=>document.getElementById(id);
  let active=false,phase="ready",sim,scene,santa,ice,flame,piece,friend,workers=[],objects=[],clock=0,award=0,readyTime=0,critters=[],lantern,lanternModel,shade,landmark,bonus=0;
  const keys={left:false,right:false,up:false,down:false};
  function clear() {Object.keys(keys).forEach(k=>keys[k]=false);}
  function setPhase(p) {
    phase=p; document.body.classList.toggle("blue-playing",p==="playing" || p==="melting");
    el("blueHud").hidden=!(p==="ready" || p==="playing" || p==="melting");
  }
  function glimmer(parent) {
    const g=W.group(parent),eyes=[];
    W.ball(g,0x729d49,0,.45,0,.32,.4,.26);
    const cape=W.cone(g,0x427d45,0,.47,-.17,.13,.4,.62,7);
    cape.scale.z=.72;
    for(const s of [-1,1]) {
      W.ball(g,0x446b39,s*.16,.13,.06,.13,.12,.21);
      W.ball(g,0x91b75a,s*.34,.51,0,.12,.23,.12);
      W.ball(g,0x8eb760,s*.36,.91,.04,.13,.15,.11);
    }
    W.ball(g,0xa8ca70,0,.92,.03,.33,.33,.29);
    for(const s of [-1,1]) eyes.push(W.ball(g,0x243b35,s*.12,.97,.285,.055,.075,.045));
    W.ball(g,0x527040,0,.83,.305,.095,.03,.025);
    const leaf=W.ball(g,0x559546,0,1.24,0,.12,.24,.09); leaf.rotation.z=-.45;
    g.userData.eyes=eyes; return g;
  }
  function build() {
    scene=GameWorld.reset();
    scene.background=new T.Color(0x17365b); scene.fog=new T.FogExp2(0x244873,.018);
    scene.add(new T.HemisphereLight(0x91b9ec,0x425b83,1.15));
    const moon=new T.DirectionalLight(0x779fdc,.48);moon.position.set(-5,10,6);scene.add(moon);
    const ground=W.mesh(scene,new T.PlaneGeometry(80,80),0x567aa4,0,-.07,0);
    ground.rotation.x=-Math.PI/2;
    function instances(geometry,color,transforms){
      const mesh=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({color,flatShading:true}),transforms.length);
      const dummy=new T.Object3D();
      transforms.forEach(([x,y,z,sx,sy,sz,rot=0],i)=>{
        dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.y=rot;
        dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
      });
      scene.add(mesh);
    }
    const bush=[],snow=[],tips=[],iceWalls=[];
    for(let z=0;z<C.SIZE;z++)for(let x=0;x<C.SIZE;x++){
      const cell=sim.grid[z][x],wx=C.world(x),wz=C.world(z);
      if(cell===1){
        bush.push([wx,.59,wz,1.63,1.3,1.63]);
        snow.push([wx,1.25,wz,1.6,.2,1.6]);
        tips.push([wx,1.49,wz,1.12,.64,1.12,(x+z)*.7]);
      } else if(cell===2)iceWalls.push([wx,.76,wz,1.61,1.6,1.61]);
    }
    instances(new T.BoxGeometry(1,1,1),0x235c79,bush);
    instances(new T.BoxGeometry(1,1,1),0xa2c9e5,snow);
    instances(new T.ConeGeometry(.5,1,6),0x8bbad6,tips);
    instances(new T.BoxGeometry(1,1,1),0x6caacb,iceWalls);
    landmark=W.group(scene);
    landmark.position.set(C.world(C.EXIT[0]),0,C.world(C.EXIT[1])+3.3);
    const plinth=W.cone(landmark,0x648eb5,0,.1,-3.3,1.02,1.2,.2,10);
    friend=glimmer(landmark);friend.position.set(0,.22,-3.3);friend.scale.setScalar(1.25);
    ice=W.group(landmark);ice.position.set(0,.23,-3.3);
    const iceMesh=W.mesh(ice,new T.CylinderGeometry(.7,.95,2.05,7),0x88dcff,0,1,0,
      {transparent:true,opacity:.45,emissive:0x246487,emissiveIntensity:.35,side:T.DoubleSide,depthWrite:false});
    W.cone(ice,0x8fcde8,0,2.07,0,.18,.72,.3,7);
    piece=W.star(landmark,0,2.7,-3.3,.38);
    W.cone(landmark,0x677c8e,0,.05,-1.65,.45,.54,.12,10);
    for(let i=0;i<8;i++) {
      const a=i*Math.PI/4;
      W.ball(landmark,0x66788b,Math.cos(a)*.44,.16,-1.65+Math.sin(a)*.44,.17,.15,.17);
    }
    flame=W.group(landmark);flame.position.set(0,.2,-1.65);
    W.glow(flame,0xff8025,0,.32,0,.32);
    W.cone(flame,0xffa72e,0,.58,0,0,.28,.85,7);
    W.cone(flame,0xffe39a,.05,.4,.12,0,.14,.48,6);
    const light=new T.PointLight(0xff9c39,0,8);light.position.set(0,1,0);flame.add(light);flame.userData.light=light;
    workers=[];
    for(const [x,z] of [[-6,-2.7],[5.9,-2.8],[-6,1.2]]) {
      const g=glimmer(landmark);g.position.set(x*.15,0,-3.3+(z+3.3)*.25);g.userData.homeX=g.position.x;workers.push(g);
    }
    objects=sim.items.map(item=>{
      const g=W.group(scene);g.position.set(item.x,0,item.z);
      W.ball(g,0x7599b7,0,.015,0,.48,.025,.39);
      if(item.kind==="wood") {
        for(let i=0;i<1;i++) {
          const log=W.cone(g,0x936044,0,.22,0,.17,.17,.85,8);
          log.rotation.x=Math.PI/2;
          W.ball(g,0xe6b47c,0,.22,.43,.14,.14,.025);
        }
      } else {
        g.userData.berryMats=[];
        const color={red:0xe83c3d,blue:0x318be3,purple:0x9e54d5}[item.kind];
        W.cone(g,0x528049,0,.2,0,.08,.19,.34,7);
        for(let i=0;i<3;i++) {
          const a=i*2.094;
          const berry=W.ball(g,color,Math.cos(a)*.19,.37+(i%2)*.12,Math.sin(a)*.19,.15,.17,.15);
          berry.material.emissive.setHex(0x9c1617);berry.material.emissiveIntensity=.65;
          g.userData.berryMats.push(berry.material);
        }
      }
      return g;
    });
    critters=sim.critters.map(()=>{
      const g=W.group(scene);
      W.ball(g,0x486d94,0,.28,0,.27,.25,.24);
      for(const side of [-1,1]){
        W.ball(g,0x648bb4,side*.16,.49,0,.1,.16,.1);
        W.ball(g,0xffdf9b,side*.1,.33,.2,.055,.065,.04);
      }
      return g;
    });
    santa=W.santa(scene);
    lanternModel=W.group(santa);lanternModel.position.set(.67,.67,.12);
    W.cone(lanternModel,0x795137,0,.22,0,.1,.19,.13,6);
    const glass=W.box(lanternModel,0xffc76a,0,.02,0,.23,.3,.23);
    glass.material.emissive.setHex(0xffa52f);glass.material.emissiveIntensity=1.3;
    W.cone(lanternModel,0x795137,0,-.16,0,.17,.14,.08,6);
    lantern=new T.PointLight(0xffcf77,5,7);scene.add(lantern);
    if(!shade){
      shade=document.createElement("div");shade.setAttribute("aria-hidden","true");
      Object.assign(shade.style,{position:"absolute",inset:"0",pointerEvents:"none",zIndex:"1"});
      document.getElementById("world").appendChild(shade);
    }
    clock=0;camera();draw();
  }
  function camera() {
    const cam=GameWorld.camera,f=Math.max(1,1.55/cam.aspect);
    if(sim.status==="melting" || sim.status==="won"){
      cam.position.set(C.world(C.EXIT[0]),5.5*f,C.world(C.EXIT[1])+7*f);
      cam.lookAt(C.world(C.EXIT[0]),.7,C.world(C.EXIT[1]));
    } else {
      // Frame the whole maze. The lantern mask controls visibility independently.
      const edge=C.world(C.SIZE-1)+C.CELL/2;
      let d=28*Math.max(1,1/cam.aspect);
      const instructions=phase==="ready" || phase==="paused";
      const offset=instructions ? 2.4 : 0;
      for(let i=0;i<12;i++){
        cam.position.set(0,d,.55*d+offset);cam.lookAt(0,0,offset);cam.updateMatrixWorld();
        let mx=0,verticalFit=0;
        for(const x of [-edge,edge])for(const z of [-edge,edge])for(const y of [0,2]){
          const p=new T.Vector3(x,y,z).project(cam);
          mx=Math.max(mx,Math.abs(p.x));
          verticalFit=Math.max(verticalFit,p.y/(instructions?.91:.90),-p.y/(instructions?.54:.90));
        }
        const fit=Math.max(mx/.91,verticalFit);
        if(fit<=1)break;
        d*=fit*1.025;
      }
    }
    cam.updateMatrixWorld();
  }
  function enter(result) {
    active=true;clear();bonus=result?result.candy:0;sim=C.create(bonus);readyTime=0;
    GameUI.mode("blue","07 / BLUE FOREST","LEVEL 2 · BLUE FOREST",
      "Use the arrow keys to move Santa. Walk over 6 red fire berries and 4 wood logs to collect them automatically. Avoid bushes, ice walls and wandering critters. If a critter touches Santa, he drops an item and gets 3 seconds of safety. The lantern reveals nearby items. With all items, reach the frozen Glimmerling to start the melt. You have 90 seconds, plus up to 20 from runner candy. If time runs out, the maze restarts.",
      "Start challenge","ENTER ↵","Back to hub");
    build();setPhase("ready");
    el("blueHud").hidden=true;
    GameWorld.render();
  }
  function draw() {
    camera(); const t=clock;
    const moving=phase==="playing" && Object.values(keys).some(Boolean);
    santa.position.set(sim.x,.025+(moving?Math.abs(Math.sin(t*11))*.08:0),sim.z);
    santa.scale.setScalar(sim.status==="running" ? .72 : 1);
    if(moving) {
      const dx=Number(keys.right)-Number(keys.left),dz=Number(keys.down)-Number(keys.up);
      santa.rotation.y=Math.atan2(dx,dz);
    } else santa.rotation.y=0;
    W.animateEyes(santa,t,0);W.animateEyes(friend,t,1);
    workers.forEach((g,i)=>{
      g.position.x=g.userData.homeX+Math.sin(t*.9+i)*.22;
      g.position.y=.03+Math.abs(Math.sin(t*((phase==="won" || sim.status==="won")?8:2)+i))*((phase==="won" || sim.status==="won") ? .42 : .04);
      W.animateEyes(g,t,i+2);
    });
    objects.forEach((g,i)=>{
      const distance=Math.hypot(sim.items[i].x-sim.x,sim.items[i].z-sim.z);
      g.visible=!sim.items[i].taken && (sim.status!=="running" || distance<3.5);
      g.position.set(sim.items[i].x,0,sim.items[i].z);
      if(g.userData.berryMats){
        const near=distance<3.5;
        g.userData.berryMats.forEach(m=>{m.emissiveIntensity=near?.65:.08;});
      }
    });
    critters.forEach((g,i)=>{
      const c=sim.critters[i];g.position.set(c.x,.03+Math.abs(Math.sin(t*7+i))*.05,c.z);
      g.visible=sim.status!=="running" || Math.hypot(c.x-sim.x,c.z-sim.z)<3.5;
    });
    lantern.position.set(sim.x,1.8,sim.z);
    const collecting=sim.status==="running";
    landmark.visible=!collecting || Math.hypot(sim.x-C.world(C.EXIT[0]),sim.z-C.world(C.EXIT[1]))<3.5;
    lanternModel.visible=collecting;
    shade.hidden=!collecting;
    if(collecting){
      const v=new T.Vector3(sim.x,1.1,sim.z).project(GameWorld.camera);
      const edge=new T.Vector3(sim.x+3.2,1.1,sim.z).project(GameWorld.camera);
      const stage=el("stage"),r=Math.abs(edge.x-v.x)*stage.clientWidth/2;
      const x=(v.x*.5+.5)*100,y=(-v.y*.5+.5)*100;
      shade.style.background="radial-gradient(circle "+r+"px at "+x+"% "+y+"%, transparent 45%, rgba(3,10,29,.48) 75%, rgba(2,7,23,.74) 100%)";
    }
    const melt=Math.min(1,sim.melt/3);
    ice.scale.set(1,Math.max(.001,1-melt),1);ice.visible=melt<.98;
    flame.visible=sim.status==="melting" || sim.status==="won";
    flame.userData.light.intensity=flame.visible?3+Math.sin(t*13)*.5:0;
    flame.scale.y=1+Math.sin(t*12)*.08;
    piece.position.y=2.7+Math.sin(t*2)*.12;piece.rotation.y=Math.sin(t*1.4)*.2;
    piece.visible=melt<1;
    if(melt===1) piece.visible=true;
    GameUI.stats({time:Math.ceil(sim.time),items:[["Gift",GameItems.claimed(1)?"Collected":"0 / 1"],["Red berries",sim.red+" / 6"],["Wood",sim.wood+" / 4"]]});
    el("blueTime").textContent=Math.ceil(sim.time)+"s";
    el("blueWood").textContent=sim.wood+" / 4";
    el("blueRed").textContent=sim.red+" / 6";
    el("bluePrompt").textContent=sim.messageTime>0?sim.message:
      sim.wood===4&&sim.red===6?"Reach the frozen Glimmerling":
      "Arrow keys · Walk over berries and logs · Avoid critters";
    if(sim.status==="melting") el("bluePrompt").textContent="The fire is melting the ice!";
  }
  function pause() {
    if(phase!=="playing") return;
    clear();setPhase("paused");
    GameUI.mode("blue","07 / BLUE FOREST","CHALLENGE PAUSED","Your Blue Forest challenge is paused.","Resume","ENTER ↵","Back to hub");
  }
  function outcome() {
    const won=sim.status==="won";clear();setPhase(won?"won":"lost");
    award=0;
    if(won) {HubScene.completeLevel(1);}
    GameUI.mode("blue","07 / BLUE FOREST",won?"STAR PIECE 2 RECOVERED":"GAME OVER",
      won?"The Glimmerlings celebrate and give Santa the second star piece.":"Time ran out. Try the maze again.",
      won?"Return to hub":"Retry level","ENTER ↵",won?null:"Back to hub");
    el("blueResultTitle").textContent=won?"STAR PIECE 2 RECOVERED":"GAME OVER";
    el("blueResultText").textContent=won?"Portal 3 is open · Enter to continue":"Press Enter to retry the maze";
    el("bluePiece").hidden=!won;el("blueResult").hidden=false;
  }
  function confirm() {
    if(phase==="ready" || phase==="paused") {setPhase("playing");return;}
    if(phase==="won") Game.goHub();
    if(phase==="lost") {enter({candy:bonus});setPhase("playing");}
  }
  function update(dt) {
    if(!active) return;
    if(phase==="won") {award+=dt;clock+=dt;draw();if(award>=4) Game.goHub();return;}
    if(phase==="lost") {award+=dt;if(award>=2.5) confirm();return;}
    if(phase==="ready" || phase==="playing" || phase==="melting") {
      clock+=dt;
      if(phase!=="ready") {
        C.step(sim,dt,keys);
        if(sim.status==="melting") setPhase("melting");
        if(sim.status==="won" || sim.status==="lost") {draw();outcome();return;}
      }
      draw();
    }
  }
  function leave() {
    active=false;clear();if(shade)shade.hidden=true;setPhase("ready");el("blueHud").hidden=true;el("blueResult").hidden=true;
  }
  const mapping={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down"};
  window.addEventListener("keydown",e=>{
    if(!active) return;
    if(e.code==="Escape" && !e.repeat) {if(phase==="playing") pause();else if(phase==="paused") confirm();return;}
    if(phase!=="playing") return;
    if(mapping[e.code]) {e.preventDefault();keys[mapping[e.code]]=true;}

  });
  window.addEventListener("keyup",e=>{if(mapping[e.code]) keys[mapping[e.code]]=false;});
  window.addEventListener("blur",()=>{clear();if(active && phase==="playing") pause();});
  el("bluePause").addEventListener("click",pause);
  document.querySelectorAll("[data-blue-action]").forEach(b=>{
    const a=b.dataset.blueAction;
    b.addEventListener("pointerdown",e=>{
      if(phase!=="playing") return;
      e.preventDefault();b.setPointerCapture(e.pointerId);
      keys[a]=true;
    });
    const release=()=>{if(a!=="pick") keys[a]=false;};
    b.addEventListener("pointerup",release);b.addEventListener("pointercancel",release);b.addEventListener("lostpointercapture",release);
  });
  return {enter,leave,confirm,update,get playing(){return active && (phase==="playing" || phase==="melting");}};
})();
