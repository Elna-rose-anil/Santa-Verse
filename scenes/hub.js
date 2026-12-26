/* Hub progression, portal selection and saved replay state. */
window.HubScene = (function () {
  const names=["Penguin Ice Land","Blue Forest","Elf Village"];
  const xs=[276,600,944], saveKey="santaverse.progress.v1";
  const runFrames=Array.from({length:8},(_,i)=>{
    const image=new Image();
    image.src="assets/santa-run/"+String(i).padStart(2,"0")+".png";
    return image;
  });
  let walking=false, walkTime=0, completed=[false,false,false], nextIndex=0, selectedIndex=0;
  try {
    const saved=JSON.parse(window.localStorage.getItem(saveKey)||"null");
    if(Array.isArray(saved)) {
      completed[0]=saved[0]===true;
      completed[1]=completed[0] && saved[1]===true;
      completed[2]=completed[1] && saved[2]===true;
    }
  } catch (_) {}
  function save() {
    try {window.localStorage.setItem(saveKey,JSON.stringify(completed));} catch (_) {}
  }
  function available(i) {return i>=0 && i<names.length && (i===0 || completed[i-1]);}
  const santa=()=>document.getElementById("hubSanta");
  function place(x,progress) {
    const left=(x/1200*100)+"%";
    const opacity=progress>.92?String(Math.max(0,(1-progress)/.08)):"1";
    const shadow=document.getElementById("hubSantaShadow");
    santa().style.left=left;santa().style.top="76%";santa().style.opacity=opacity;
    shadow.style.left=left;shadow.style.opacity=opacity;
  }
  function pose(frame) {
    const src=runFrames[frame].src;
    if(santa().src!==src) santa().src=src;
  }
  function enter() {
    nextIndex=completed.findIndex(v=>!v);
    if(nextIndex<0) nextIndex=0;
    document.getElementById("hubArt").dataset.active=String(completed.every(Boolean)?-1:nextIndex);
    const host=document.getElementById("hubLabels");
    host.innerHTML="";
    names.forEach((name,i)=>{
      const button=document.createElement("button");
      button.type="button";
      button.className="hub-portal"+(i===nextIndex&&!completed[i]?" current":"");
      button.style.left=(xs[i]/1200*100)+"%";
      const label=document.createElement("span");
      label.className="portal-label"+(i===nextIndex&&!completed[i]?" active":"");
      label.textContent=completed[i]?"✓ "+name+" · Play again":
        available(i)?String(i+1).padStart(2,"0")+" / "+name:name+" · Locked";
      button.setAttribute("aria-label",name+(completed[i]?", Play again":available(i)?", Enter level":", Locked"));
      if(!available(i)) button.setAttribute("aria-disabled","true");
      button.appendChild(label);
      button.addEventListener("click",()=>{if(available(i)) start(i);});
      host.appendChild(button);
    });
    const reset=document.createElement("button");
    reset.type="button";reset.className="hub-reset";reset.textContent="Reset progress";
    reset.addEventListener("click",()=>{
      if(walking || !window.confirm("Reset all completed levels and star pieces?")) return;
      resetProgress();enter();
    });
    host.appendChild(reset);
    resetWalk();
  }
  function ready() {
    GameUI.mode("hub","03 / HUB","SANTA'S NORTH POLE",
      completed.every(Boolean)?"All three star pieces are recovered. Assemble the star to see the ending.":
        "Choose a glowing portal or replay a completed level.",
      completed.every(Boolean)?"Assemble star":"Enter "+names[nextIndex],"ENTER ↵","Replay story");
    GameUI.tag("WORLD MAP  /  "+completed.filter(Boolean).length+" OF 3 PIECES");
  }
  function start(index=null) {
    if(index===null && completed.every(Boolean)) {Game.goFinale();return;}
    if(index===null) index=nextIndex;
    if(walking || !available(index)) return;
    window.GameSound?.play("portal");
    selectedIndex=index;walking=true;walkTime=0;
    GameUI.mode("hub","03 / HUB","ENTERING PORTAL",
      "Santa is heading to "+names[selectedIndex]+".","Walking…","",null);
    document.getElementById("primary").disabled=true;
  }
  function update(dt) {
    if(!walking) return;
    walkTime+=dt;
    const duration=Math.max(1.2,1.2*(xs[selectedIndex]-145)/131);
    const time=Math.min(walkTime/duration,1),q=time*time*(3-2*time);
    pose(Math.floor(walkTime*10)%runFrames.length);
    place(145+(xs[selectedIndex]-145)*q,q);
    if(q===1) {walking=false;Game.goRunner(selectedIndex);}
  }
  function resetWalk() {walking=false;walkTime=0;pose(0);place(145,0);ready();}
  function completeLevel(index) {
    if(available(index)) {
      completed[index]=true;save();window.GameSound?.play("star");
      setTimeout(()=>window.GameSound?.play("win"),500);
    }
  }
  function resetProgress() {
    completed=[false,false,false];save();window.GameItems?.reset();
    try {localStorage.removeItem("santaverse.finale.v1");localStorage.removeItem("santaverse.boss.v1");} catch (_) {}
  }
  return {enter,start,update,resetWalk,completeLevel,resetProgress,
    get allComplete(){return completed.every(Boolean);},get walking(){return walking;}};
})();
