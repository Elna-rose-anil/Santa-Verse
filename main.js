/* Scene switching, controls, rendering and snowfall. */
window.GameUI = (function () {
  const el=id=>document.getElementById(id);
  let secondaryAction=null, candy=0;
  function stats(data){
    if(data.candy!==undefined)candy=data.candy;
    const host=el("inventoryHud");
    const rows=data.shots!==undefined?
      [["Shots fired",data.shots],["Bombs left",data.bombs]]:
      [["Candy canes",candy],...(data.time!==undefined?[["Time left",data.time+"s"]]:[]),...(data.items||[])];
    const signature=JSON.stringify(rows);
    if(host.dataset.rows!==signature){
      host.replaceChildren();
      for(const [label,value] of rows){
        const row=document.createElement("div"),name=document.createElement("span"),count=document.createElement("strong");
        name.textContent=label;count.textContent=String(value);row.append(name,count);host.append(row);
      }
      host.dataset.rows=signature;
    }
    host.hidden=false;document.body.classList.add("inventory-visible");
  }
  function mode(name,chapter,kicker,caption,action,hint,secondary) {
    el("inventoryHud").hidden=true;document.body.classList.remove("inventory-visible");
    if(name==="hub"||name==="title")candy=0;
    window.GameSound?.scene(name);
    if(kicker==="GAME OVER") window.GameSound?.play("over");
    el("chapter").textContent=chapter;
    el("kicker").textContent=kicker;
    el("caption").textContent=caption;
    el("announcement").textContent=caption;
    el("actionText").textContent=action;
    el("keyHint").textContent=hint;
    el("keyHint").hidden=!hint;
    el("primary").disabled=false;
    el("cover").hidden=name!=="title";
    el("coverShade").hidden=name!=="title";
    el("titleLockup").hidden=name!=="title";
    el("world").hidden=name!=="runner" && name!=="fight" && name!=="blue" && name!=="elf" && name!=="boss";
    el("runnerHud").hidden=true;
    el("runnerResult").hidden=true;
    el("fightHud").hidden=true;
    el("fightResult").hidden=true;
    el("blueHud").hidden=true;
    el("blueResult").hidden=true;
    el("elfHud").hidden=true;
    el("elfResult").hidden=true;
    el("bossHud").hidden=true;
    el("bossOverlay").hidden=true;
    el("finaleArt").hidden=name!=="finale";
    el("storyArt").hidden=name!=="story";
    el("hubArt").hidden=name!=="hub";
    el("sceneTag").hidden=true;
    el("secondary").hidden=!secondary;
    el("secondary").textContent=secondary || "";
    secondaryAction=name==="story" ? ()=>Game.goHub() : name==="hub" ? ()=>Game.goStory() : (name==="runner" || name==="fight" || name==="blue" || name==="elf" || name==="finale" || name==="boss") ? ()=>Game.goHub() : null;
  }
  function tag(text) { el("sceneTag").textContent=text; el("sceneTag").hidden=false; }
  el("secondary").addEventListener("click",()=>{
    if(secondaryAction) { secondaryAction(); el("primary").focus({preventScroll:true}); }
  });
  return {mode,tag,stats};
})();

window.GameWorld = (function () {
  let renderer=null, scene=null;
  const camera=new THREE.PerspectiveCamera(38,1,.1,120);
  function init() {
    if(renderer) return;
    renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.6));
    renderer.outputEncoding=THREE.sRGBEncoding;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=.9;
    document.getElementById("world").prepend(renderer.domElement);
  }
  function reset() {
    init();
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=.9;
    if(scene) {
      const materials=new Set(), geometries=new Set();
      scene.traverse(o=>{
        if(o.geometry) geometries.add(o.geometry);
        if(o.material) (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>materials.add(m));
      });
      geometries.forEach(g=>g.dispose()); materials.forEach(m=>m.dispose());
    }
    document.querySelectorAll(".portal-label").forEach(e=>e.remove());
    scene=new THREE.Scene();
    resize();
    return scene;
  }
  function resize() {
    if(!renderer) return;
    const stage=document.getElementById("stage");
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w || !h) return;
    camera.aspect=w/h; camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
  }
  function view(x,y,z,distance) {
    const ratio=Math.max(1,1.65/camera.aspect);
    camera.position.set(x,y+1.25*ratio,z+distance*ratio);
    camera.lookAt(x,y,z);
    camera.updateMatrixWorld();
  }
  function render() { if(renderer && scene) renderer.render(scene,camera); }
  function useRunnerLighting() {
    if(renderer) { renderer.toneMapping=THREE.NoToneMapping; renderer.toneMappingExposure=1; }
  }
  window.addEventListener("resize",resize);
  return {reset,resize,view,render,camera,useRunnerLighting};
})();

window.Game = (function () {
  let mode="title", notice=false;
  function goTitle() {
    if(mode==="finale") FinaleScene.leave();
    if(mode==="boss") BossScene.leave();
    mode="title"; notice=false; TitleScene.enter();
  }
  function goStory() { mode="story"; notice=false; StoryScene.enter(); }
  function goHub() {
    if(mode==="runner") RunnerScene.leave();
    if(mode==="fight") FightScene.leave();
    if(mode==="blue") BlueScene.leave();
    if(mode==="elf") ElfScene.leave();
    if(mode==="finale") FinaleScene.leave();
    if(mode==="boss") BossScene.leave();
    mode="hub"; notice=false; HubScene.enter();
  }
  function goRunner(level) {
    if(mode==="fight") FightScene.leave();
    if(mode==="blue") BlueScene.leave();
    if(mode==="elf") ElfScene.leave();
    mode="runner"; notice=false; RunnerScene.enter(level);
  }
  function goFight(result) {
    RunnerScene.leave(); mode="fight"; FightScene.enter(result);
  }
  function goBlue(result) {
    RunnerScene.leave(); mode="blue"; BlueScene.enter(result);
  }
  function goElf(result) {
    RunnerScene.leave(); mode="elf"; ElfScene.enter(result);
  }
  function goFinale() {
    if(!HubScene.allComplete) return;
    if(mode==="boss") BossScene.leave();
    mode="finale"; FinaleScene.enter();
  }
  function goBoss() {
    if(!HubScene.allComplete) return;
    if(mode==="finale") FinaleScene.leave();
    mode="boss"; BossScene.enter();
  }
  function setPortalNotice(v) { notice=v; }
  function activate() {
    if(mode==="title") goStory();
    else if(mode==="story") StoryScene.next();
    else if(mode==="runner") RunnerScene.confirm();
    else if(mode==="fight") FightScene.confirm();
    else if(mode==="blue") BlueScene.confirm();
    else if(mode==="elf") ElfScene.confirm();
    else if(mode==="finale") FinaleScene.confirm();
    else if(mode==="boss") BossScene.confirm();
    else if(mode==="hub") {
      if(notice) { notice=false; HubScene.resetWalk(); }
      else HubScene.start();
    }
  }
  function update(dt,t) {
    if(mode==="story") StoryScene.update(dt,t);
    else if(mode==="hub") HubScene.update(dt,t);
    else if(mode==="runner") { RunnerScene.update(dt,t); GameWorld.render(); }
    else if(mode==="fight") { FightScene.update(dt,t); GameWorld.render(); }
    else if(mode==="blue") { BlueScene.update(dt,t); GameWorld.render(); }
    else if(mode==="elf") { ElfScene.update(dt,t); GameWorld.render(); }
    else if(mode==="boss") { BossScene.update(dt,t); GameWorld.render(); }
  }
  document.getElementById("primary").addEventListener("click",activate);
  window.addEventListener("keydown",e=>{
    if(e.key==="Enter" && !e.repeat && !e.altKey && !e.ctrlKey && !e.metaKey) {
      if(mode==="runner" && RunnerScene.playing) return;
      if(mode==="fight" && FightScene.playing) return;
      if(mode==="blue" && BlueScene.playing) return;
      if(mode==="elf" && ElfScene.playing) return;
      if(mode==="boss" && BossScene.playing) return;
      if(mode==="finale" && document.activeElement.closest(".finale-art")) return;
      if(document.activeElement===document.getElementById("secondary")) return;
      e.preventDefault();
      if(!document.getElementById("primary").disabled) activate();
    }
  });
  return {goTitle,goStory,goHub,goRunner,goFight,goBlue,goElf,goFinale,goBoss,setPortalNotice,update};
})();

/* Screen-space snow stays visible over the illustrated cover and 3D scenes. */
const snowCanvas=document.getElementById("snow");
const snowCtx=snowCanvas.getContext("2d");
const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const flakes=Array.from({length:105},()=>({
  x:Math.random(), y:Math.random(), size:.6+Math.random()*2.1,
  speed:.018+Math.random()*.052, phase:Math.random()*Math.PI*2
}));
function resizeSnow() {
  const stage=document.getElementById("stage");
  const dpr=Math.min(window.devicePixelRatio || 1,1.5);
  snowCanvas.width=stage.clientWidth*dpr;
  snowCanvas.height=stage.clientHeight*dpr;
  snowCtx.setTransform(dpr,0,0,dpr,0,0);
}
window.addEventListener("resize",resizeSnow);
resizeSnow();
Game.goTitle();
let last=performance.now(), clock=0;
function frame(now) {
  const dt=Math.min(.05,Math.max(0,(now-last)/1000)); last=now; clock+=dt;
  Game.update(dt,clock);
  const stage=document.getElementById("stage"), w=stage.clientWidth,h=stage.clientHeight;
  snowCtx.clearRect(0,0,w,h);
  for(const f of flakes) {
    if(!reducedMotion) {
      f.y+=f.speed*dt;
      f.x+=Math.sin(clock*.7+f.phase)*dt*.008;
      if(f.y>1.02) { f.y=-.02; f.x=Math.random(); }
      if(f.x<0) f.x=1; if(f.x>1) f.x=0;
    }
    snowCtx.beginPath();
    snowCtx.fillStyle="rgba(235,246,255,"+(.35+f.size*.19)+")";
    snowCtx.arc(f.x*w,f.y*h,f.size,0,Math.PI*2); snowCtx.fill();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
