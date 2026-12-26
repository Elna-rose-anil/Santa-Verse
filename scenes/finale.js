/* Pointer and keyboard assembly of the six star fragments. */
window.FinaleScene=(function(){
  const NS="http://www.w3.org/2000/svg",C=StarCore,el=id=>document.getElementById(id);
  let state,drag=null,chosen=-1,finished=false,active=false;
  const colors=["#ffc65d","#ffae43","#ffe395","#e99a35","#ffd16e","#fff0ad"];
  const tray=[[105,150],[105,310],[795,235]];
  const scale=.48;
  function svgNode(tag,attrs,parent){
    const n=document.createElementNS(NS,tag);
    Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));
    if(parent)parent.appendChild(n);return n;
  }
  function targetCenter(id){const c=C.pieces[id].center;return [450+c[0],235+c[1]];}
  function position(id,x,y,s){
    const c=C.pieces[id].center;
    el("fragment"+id).setAttribute("transform","translate("+x+" "+y+") scale("+s+") translate("+(-c[0])+" "+(-c[1])+")");
  }
  function render(){
    const board=el("starBoard");board.replaceChildren();
    const defs=svgNode("defs",{},board);
    const grad=svgNode("linearGradient",{id:"goldStar",x1:"0%",y1:"0%",x2:"85%",y2:"100%"},defs);
    [["0%","#fff5b2"],["45%","#ffc351"],["100%","#ad601a"]].forEach(([offset,color])=>svgNode("stop",{offset,"stop-color":color},grad));
    const target=svgNode("g",{class:"star-target"},board);
    C.pieces.forEach(p=>{
      svgNode("path",{d:p.path,transform:"translate(450 235)",class:"star-slot"},target);
      const [x,y]=targetCenter(p.id);
      const text=svgNode("text",{x,y:y+5,class:"slot-number","text-anchor":"middle"},target);text.textContent=p.id+1;
    });
    C.pieces.forEach(p=>{
      const g=svgNode("g",{id:"fragment"+p.id,class:"star-fragment",tabindex:0,role:"button","aria-label":"Star fragment "+(p.id+1)},board);
      const xs=p.points.map(v=>v[0]),ys=p.points.map(v=>v[1]);
      svgNode("rect",{x:Math.min(...xs),y:Math.min(...ys),
        width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys),
        fill:"transparent","pointer-events":"all"},g);
      svgNode("path",{d:p.path,fill:"url(#goldStar)",stroke:colors[p.id],"stroke-width":3,"stroke-linejoin":"round"},g);
      const text=svgNode("text",{x:p.center[0],y:p.center[1]+5,"text-anchor":"middle",class:"fragment-number"},g);
      text.textContent=p.id+1;
      g.addEventListener("pointerdown",e=>begin(e,p.id));
      g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();e.stopPropagation();choose(p.id);}});
      if(state.placed[p.id]){
        const [x,y]=targetCenter(p.id);position(p.id,x,y,1);g.classList.add("placed");g.setAttribute("tabindex","-1");
      }else position(p.id,...tray[p.id],scale);
    });
    const ending=el("endingStar");ending.replaceChildren();
    const endingDefs=svgNode("defs",{},ending);
    const endingGold=svgNode("linearGradient",{id:"endingGold",x1:"0%",y1:"0%",x2:"85%",y2:"100%"},endingDefs);
    [["0%","#fff5b2"],["45%","#ffc351"],["100%","#ad601a"]].forEach(([offset,color])=>svgNode("stop",{offset,"stop-color":color},endingGold));
    C.pieces.forEach(p=>svgNode("path",{d:p.path,fill:"url(#endingGold)",stroke:"#ffe6a1","stroke-width":2},ending));
    const sparks=el("finaleCelebration").querySelector(".celebration-sparks");
    if(!sparks.children.length) for(let i=0;i<28;i++){
      const spark=document.createElement("i");
      spark.style.setProperty("--x",((i*37)%100)+"%");
      spark.style.setProperty("--delay",(-(i%9)*.37)+"s");
      spark.style.setProperty("--turn",(i%2?1:-1)*220+"deg");
      sparks.appendChild(spark);
    }
    target.addEventListener("click",()=>{if(chosen>=0) snapChosen();});
    el("starBoard").classList.toggle("star-complete",finished);
    el("finaleCelebration").hidden=!finished;
    el("finaleBoardWrap").hidden=finished;
  }
  function choose(id){
    if(finished||state.placed[id])return;
    chosen=id;
    document.querySelectorAll(".star-fragment").forEach(n=>n.classList.remove("chosen"));
    el("fragment"+id).classList.add("chosen");
    el("starStatus").textContent="Place fragment "+(id+1)+" in its numbered space.";
  }
  function point(e){
    const svg=el("starBoard"),p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  }
  function begin(e,id){
    if(finished||state.placed[id]||e.button!==0)return;
    e.preventDefault();choose(id);
    const p=point(e),[x,y]=tray[id];
    drag={id,pointer:e.pointerId,dx:p.x-x,dy:p.y-y,x,y,moved:false};
    el("starBoard").setPointerCapture(e.pointerId);
    el("starBoard").appendChild(el("fragment"+id));
  }
  function move(e){
    if(!drag||e.pointerId!==drag.pointer)return;
    const p=point(e),x=p.x-drag.dx,y=p.y-drag.dy;
    drag.x=x;drag.y=y;drag.moved=true;
    position(drag.id,x,y,1);
  }
  function attempt(id,x,y){
    if(!C.place(state,id,x,y))return false;
    window.GameSound?.play("place");
    chosen=-1;drag=null;
    el("starStatus").textContent=state.placed.filter(Boolean).length+" of "+C.pieces.length+" pieces placed.";
    if(C.complete(state)){
      finished=true;
      try{localStorage.setItem("santaverse.finale.v1","true");}catch(_){}
      if(!bossDefeated()){Game.goBoss();return true;}
      showEnding();
    }
    render();return true;
  }
  function end(e){
    if(!drag||e.pointerId!==drag.pointer)return;
    const d=drag;drag=null;
    if(d.moved&&attempt(d.id,d.x,d.y))return;
    position(d.id,...tray[d.id],scale);
  }
  function cancel(){if(drag){position(drag.id,...tray[drag.id],scale);drag=null;}}
  function snapChosen(){
    if(chosen<0)return;
    const [x,y]=targetCenter(chosen);attempt(chosen,x,y);
  }
  function showEnding(){
    GameUI.mode("finale","10 / CHRISTMAS SAVED","THE SHATTERED STAR",
      "The star shines again. Magic returns to the North Pole.","Play Again","ENTER ↵","Back to hub");
  }
  function bossDefeated(){
    try{return localStorage.getItem("santaverse.boss.v1")==="true";}catch(_){return false;}
  }
  function enter(){
    active=true;drag=null;chosen=-1;state=C.create();
    try{finished=localStorage.getItem("santaverse.finale.v1")==="true";}catch(_){finished=false;}
    if(finished&&!bossDefeated()){Game.goBoss();return;}
    if(finished)state.placed.fill(true);
    GameUI.mode("finale","10 / STAR PUZZLE","ASSEMBLE THE STAR",
      "Drag the three recovered star pieces into their numbered spaces.",
      "Place selected","ENTER ↵","Back to hub");
    el("finaleArt").hidden=false;el("starStatus").textContent="0 of "+C.pieces.length+" pieces placed.";
    if(finished)showEnding();
    render();
  }
  function confirm(){
    if(finished){HubScene.resetProgress();Game.goTitle();}
    else if(chosen>=0) snapChosen();
    else el("starStatus").textContent="Select a fragment first, then place it in its numbered space.";
  }
  function leave(){active=false;cancel();el("finaleArt").hidden=true;}
  el("starBoard").addEventListener("pointermove",move);
  el("starBoard").addEventListener("pointerup",end);
  el("starBoard").addEventListener("pointercancel",cancel);
  return {enter,leave,confirm};
})();
