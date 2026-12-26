/* Level 3 — chase the elf across a freezing river. */
window.ElfScene=(function(){
  const W=SantaWorld,T=THREE,C=ElfCore,el=id=>document.getElementById(id);
  let active=false,phase="ready",sim,scene,santa,elf,blocks=[],candies=[],ripples=[],time=0,award=0,selected;
  function setPhase(p){
    phase=p;document.body.classList.toggle("elf-playing",p==="playing"||p==="falling");
    document.body.classList.toggle("elf-ready",p==="ready");
    el("elfHud").hidden=!(p==="ready"||p==="playing"||p==="falling");
  }
  function makeElf(){
    const g=W.group(scene),eyes=[];
    W.ball(g,0x35834c,0,.94,0,.35,.53,.28);
    W.cone(g,0x3b9250,0,.65,0,.24,.42,.38,9);
    W.cone(g,0x784633,0,.83,0,.32,.32,.1,10);
    W.box(g,0xf3bd55,0,.83,.32,.14,.13,.06);
    const legs=[];
    for(const s of [-1,1]){
      const leg=W.group(g);leg.position.set(s*.17,.63,0);
      W.ball(leg,0xd73a40,0,-.22,0,.13,.28,.13);
      W.ball(leg,0x448a4c,0,-.52,.08,.14,.12,.25);legs.push(leg);
      W.ball(g,0x4a9b55,s*.36,1,0,.15,.32,.15);
      W.ball(g,0xf1ae83,s*.36,.75,.03,.12,.13,.12);
    }
    W.ball(g,0xf1ae83,0,1.47,0,.36,.36,.32);
    for(const s of [-1,1]){
      const ear=W.ball(g,0xf1ae83,s*.38,1.48,0,.2,.095,.1);ear.rotation.z=s*.4;
      eyes.push(W.ball(g,0x293842,s*.13,1.52,.29,.06,.075,.045));
    }
    W.ball(g,0x9d5242,0,1.34,.3,.11,.035,.03);
    W.cone(g,0xd5413b,0,1.76,0,.28,.4,.16,10);
    const hat=W.cone(g,0x408c4b,0,1.99,0,.02,.32,.45,9);hat.rotation.z=.35;
    W.ball(g,0xffcb64,.08,2.2,0,.1,.1,.1);
    g.userData.eyes=eyes;g.userData.legs=legs;return g;
  }
  function build(){
    scene=GameWorld.reset();GameWorld.useRunnerLighting();
    scene.background=new T.Color(0x8abbdc);scene.fog=new T.FogExp2(0x8abbdc,.012);
    scene.add(new T.HemisphereLight(0xd9efff,0x7199bf,.75));
    const sun=new T.DirectionalLight(0xffe7c0,1.05);sun.position.set(-7,12,6);scene.add(sun);
    const water=W.mesh(scene,new T.PlaneGeometry(180,180),0x236489,0,-.48,-25,{roughness:.24,metalness:.16});
    water.rotation.x=-Math.PI/2;
    for(let i=0;i<26;i++){
      const z=12-i*3.5;
      for(const side of [-1,1]){
        const x=side*(12+(i%3)*2);
        W.pine(scene,x,-.4,z,3+(i%4)*.65);
      }
      if(i%3===0){
        const m=W.mesh(scene,new T.ConeGeometry(7,11,5),0x577e9f,(i%2?1:-1)*24,1,z);
        m.rotation.y=i;
      }
    }
    blocks=[];candies=[];ripples=[];
    sim.rows.forEach((row,r)=>{
      const parts=[];
      row.lanes.forEach(l=>{
        const g=W.group(scene);g.position.set((l-1)*2.3,0,-r*2.7);
        const ice=W.cone(g,0x70c8e9,0,-.13,0,1.05,.83,.48,7);ice.rotation.y=r*.5;
        const snow=W.cone(g,0xdaf2ff,0,.13,0,1.01,1.05,.13,7);snow.rotation.y=r*.5;
        const ring=W.mesh(g,new T.RingGeometry(1.13,1.17,18),0x91d9ef,0,-.46,0,{transparent:true,opacity:.55,side:T.DoubleSide});
        ring.rotation.x=-Math.PI/2;ripples.push(ring);
        parts.push(g);
        if(row.candy===l){
          const c=W.group(g);c.position.y=.23;
          W.cone(c,0xe34546,0,.3,0,.055,.055,.55,8);
          W.ball(c,0xffe5cc,0,.58,0,.13,.13,.13);
          candies.push({g:c,row:r});
        }
      });
      blocks.push(parts);
    });
    selected=W.mesh(scene,new T.RingGeometry(.87,.96,24),0xffcc65,0,.22,0,{emissive:0xff9c24,emissiveIntensity:.65,side:T.DoubleSide});
    selected.rotation.x=-Math.PI/2;
    santa=W.santa(scene);
    W.ball(santa,0x96613c,0,1.23,-.46,.37,.46,.22);
    W.cone(santa,0xc99555,0,1.63,-.46,.12,.2,.15,8);
    elf=makeElf();time=0;draw();
  }
  function draw(){
    const p=sim.jump>0?1-sim.jump/C.JUMP:0;
    const row=sim.row+p, lane=sim.jump>0?sim.fromLane+(sim.toLane-sim.fromLane)*p:sim.lane;
    const falling=sim.status==="falling"||sim.status==="lost";
    santa.position.set((lane-1)*2.3,.21+Math.sin(p*Math.PI)*1.45-(falling?sim.fall*sim.fall*3:0),-row*2.7);
    santa.rotation.y=Math.PI;santa.rotation.z=falling?sim.fall*2:0;
    W.animateEyes(santa,time,0);
    const e=sim.elfRow, ep=Math.min(1,sim.elfClock/sim.elfInterval);
    const next=Math.min(C.LAST,e+1), from=sim.rows[e].elf,to=sim.rows[next].elf;
    const q=e===C.LAST?0:Math.max(0,(ep-.65)/.35);
    elf.position.set((from+(to-from)*q-1)*2.3,.21+Math.sin(q*Math.PI)*.8,-(e+q)*2.7);
    elf.rotation.y=q>0?Math.PI:0;
    elf.userData.legs.forEach((g,i)=>g.rotation.x=Math.sin(time*14+i*Math.PI)*.55);
    W.animateEyes(elf,time,1);
    selected.visible=sim.row<C.LAST && sim.jump===0 && !falling;
    selected.position.set((sim.target-1)*2.3,.215,-(sim.row+1)*2.7);
    candies.forEach(c=>{c.g.visible=!sim.collected.includes(c.row);c.g.rotation.y=time*2;});
    ripples.forEach((r,i)=>{r.material.opacity=.38+Math.sin(time*2+i)*.12;});
    const cam=GameWorld.camera,f=Math.max(1,1.45/cam.aspect);
    cam.position.set(0,11.5*f,-row*2.7+6.5*f);cam.lookAt(0,.15,-row*2.7-5);cam.updateMatrixWorld();
    el("elfDistance").textContent=String(Math.max(0,sim.elfRow-sim.row))+" blocks";
    GameUI.stats({items:[["Gift",GameItems.claimed(2)?"Collected":"0 / 1"]]});
    el("elfCandy").textContent=String(sim.collected.length);
    el("elfPrompt").textContent=sim.lastCandy>0?"Candy slows the elf!":"Gold ring marks your next block";
  }
  function enter(result){
    active=true;sim=C.create(result?result.candy:0,result?result.seed:318);
    GameUI.mode("elf","09 / ELF VILLAGE","LEVEL 3 · ELF ICE-BLOCK CHASE",
      "Press Enter to start. Left / Right arrow keys select the next ice block. Up arrow jumps to it. Follow the elf and avoid the water.",
      "Start chase","ENTER ↵","Back to hub");
    build();setPhase("ready");GameWorld.render();
  }
  function pause(){
    if(phase!=="playing")return;
    setPhase("paused");
    GameUI.mode("elf","09 / ELF VILLAGE","CHASE PAUSED","Your ice-block chase is paused.","Resume chase","ENTER ↵","Back to hub");
  }
  function outcome(){
    const won=sim.status==="won";setPhase(won?"won":"lost");award=0;
    if(won)HubScene.completeLevel(2);
    GameUI.mode("elf","09 / ELF VILLAGE",won?"STAR PIECE 3 RECOVERED":"GAME OVER",
      won?"Santa caught the elf and recovered the third star piece.":"Santa fell into the freezing river. Retry Level 3 from the runner.",
      won?"Return to hub":"Retry level","ENTER ↵",won?null:"Back to hub");
    el("elfResultTitle").textContent=won?"STAR PIECE 3 RECOVERED":"GAME OVER";
    el("elfResultText").textContent=won?"All three pieces recovered · Enter to continue":"Press Enter to retry Level 3";
    el("elfPiece").hidden=!won;el("elfResult").hidden=false;
  }
  function confirm(){
    if(phase==="ready"||phase==="paused"){setPhase("playing");return;}
    if(phase==="won")Game.goHub();
    if(phase==="lost")Game.goRunner(2);
  }
  function update(dt){
    if(!active)return;
    if(phase==="won"){award+=dt;if(award>=4)Game.goHub();return;}
    if(phase!=="ready"&&phase!=="playing"&&phase!=="falling")return;
    time+=dt;
    if(phase==="playing"||phase==="falling"){
      C.step(sim,dt);
      if(sim.status==="falling")setPhase("falling");
      if(sim.status==="won"||sim.status==="lost"){draw();outcome();return;}
    }
    draw();
  }
  function leave(){
    active=false;setPhase("ready");el("elfResult").hidden=true;
  }
  function action(a){
    if(phase!=="playing")return;
    if(a==="left")C.select(sim,-1);
    if(a==="right")C.select(sim,1);
    if(a==="jump")C.jump(sim);
  }
  const mapping={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"jump"};
  window.addEventListener("keydown",e=>{
    if(!active)return;
    if(e.key==="Escape"&&!e.repeat){if(phase==="playing")pause();else if(phase==="paused")confirm();return;}
    if(phase==="playing"&&mapping[e.key]){e.preventDefault();if(!e.repeat)action(mapping[e.key]);}
  });
  window.addEventListener("blur",()=>{if(active&&phase==="playing")pause();});
  el("elfPause").addEventListener("click",pause);
  document.querySelectorAll("[data-elf-action]").forEach(b=>b.addEventListener("pointerdown",e=>{e.preventDefault();action(b.dataset.elfAction);}));
  return {enter,leave,confirm,update,get playing(){return active&&(phase==="playing"||phase==="falling");}};
})();
