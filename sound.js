/* Procedural Web Audio music and effects. No external audio assets. */
window.GameSound=(function(){
  let ctx,master,music,fx,timer=null,next=0,beat=0,mode="title",muted=false;
  const voices=new Set();
  try{muted=localStorage.getItem("santaverse.mute")==="true";}catch(_){}
  const button=document.createElement("button");
  button.type="button";
  Object.assign(button.style,{position:"fixed",top:"12px",left:"50%",transform:"translateX(-50%)",
    zIndex:"30",border:"1px solid #7594b5",borderRadius:"10px",background:"#102139e8",
    color:"#fff2cf",padding:"7px 12px",font:"700 12px system-ui",cursor:"pointer"});
  function label(){
    button.textContent=muted?"Unmute · M":"Mute · M";
    button.setAttribute("aria-pressed",String(muted));
    button.setAttribute("aria-label",muted?"Unmute sound":"Mute sound");
  }
  label();document.body.appendChild(button);
  function unlock(){
    if(!ctx){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      try{
        ctx=new Audio();master=ctx.createGain();music=ctx.createGain();fx=ctx.createGain();
        master.gain.value=muted?0:.65;music.gain.value=.22;fx.gain.value=.7;
        music.connect(master);fx.connect(master);master.connect(ctx.destination);
      }catch(_){ctx=null;return;}
    }
    if(ctx.state==="suspended")ctx.resume().catch(()=>{});
    if(timer===null){next=ctx.currentTime+.06;timer=setInterval(schedule,80);schedule();}
  }
  function toggle(){
    muted=!muted;label();
    try{localStorage.setItem("santaverse.mute",String(muted));}catch(_){}
    if(ctx){
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(muted?0:.65,ctx.currentTime,.018);
      if(muted){
        for(const v of voices){try{v.stop(ctx.currentTime+.012);}catch(_){}}
        voices.clear();
      }
      if(!muted){next=ctx.currentTime+.06;}
    }
  }
  function tone(bus,f,t,d,volume,type="sine",end){
    const osc=ctx.createOscillator(),g=ctx.createGain();
    osc.type=type;osc.frequency.setValueAtTime(f,t);
    if(end)osc.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+d);
    g.gain.setValueAtTime(.0001,t);
    g.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),t+Math.min(.014,d*.25));
    g.gain.exponentialRampToValueAtTime(.0001,t+d);
    osc.connect(g);g.connect(bus);osc.start(t);osc.stop(t+d+.02);
    if(bus===music)voices.add(osc);
    osc.onended=()=>{voices.delete(osc);osc.disconnect();g.disconnect();};
  }
  function noise(bus,t,d,volume,f){
    const len=Math.ceil(ctx.sampleRate*d),buf=ctx.createBuffer(1,len,ctx.sampleRate),data=buf.getChannelData(0);
    for(let i=0;i<len;i++)data[i]=(Math.random()*2-1)*(1-i/len);
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain();
    src.buffer=buf;filter.type="highpass";filter.frequency.value=f;g.gain.value=volume;
    src.connect(filter);filter.connect(g);g.connect(bus);src.start(t);
    if(bus===music)voices.add(src);
    src.onended=()=>{voices.delete(src);src.disconnect();filter.disconnect();g.disconnect();};
  }
  const note=n=>440*Math.pow(2,(n-69)/12);
  function bell(bus,n,t,d,v){
    const f=note(n);
    tone(bus,f,t,d,v,"sine");
    tone(bus,f*2.01,t,d*.68,v*.36,"sine");
    tone(bus,f*3.97,t,d*.36,v*.12,"sine");
  }
  // Original 16-step melody and its accompaniment.
  const melody=[74,0,78,81,0,76,73,0,71,74,0,78,76,0,73,69];
  const bass=[50,50,47,47,43,43,45,45];
  function schedule(){
    if(!ctx||ctx.state!=="running"||muted)return;
    if(next<ctx.currentTime)next=ctx.currentTime+.035;
    while(next<ctx.currentTime+.18){
      const i=beat%16,spacing=mode==="runner"?.18:.30;
      if(melody[i])bell(music,melody[i],next,spacing*1.65,.14);
      if(i%2===0)tone(music,note(bass[Math.floor(i/2)]),next,spacing*1.7,.13,"triangle");
      if(i%2===1)noise(music,next,.075,.055,6200);
      next+=spacing;beat++;
    }
  }
  function scene(name){
    const speedChanged=(mode==="runner")!==(name==="runner");mode=name;
    if(speedChanged&&ctx){
      for(const v of voices){try{v.stop(ctx.currentTime+.012);}catch(_){}}
      voices.clear();next=ctx.currentTime+.045;beat=0;
    }
  }
  function play(name){
    if(!ctx||muted)return;
    if(ctx.state==="suspended"){ctx.resume().then(()=>{if(ctx.state==="running")play(name);}).catch(()=>{});return;}
    if(ctx.state!=="running")return;
    const t=ctx.currentTime+.008;
    const seq=(ns,step=.075,v=.22)=>ns.forEach((n,i)=>bell(fx,n,t+i*step,.24,v));
    switch(name){
      case "click": tone(fx,640,t,.065,.15,"sine",850);break;
      case "enter": seq([69,76],.065,.16);break;
      case "portal": tone(fx,220,t,.3,.18,"triangle",660);seq([76,83],.09,.14);break;
      case "candy": seq([81,88],.065,.23);break;
      case "jump": tone(fx,330,t,.16,.2,"triangle",620);break;
      case "slide": noise(fx,t,.22,.22,850);tone(fx,230,t,.16,.1,"triangle",95);break;
      case "lane": tone(fx,420,t,.08,.12,"sine",520);break;
      case "crash": tone(fx,90,t,.3,.42,"sine",36);noise(fx,t,.13,.18,180);break;
      case "throw": noise(fx,t,.11,.17,1300);tone(fx,280,t,.09,.1,"triangle",420);break;
      case "hit": noise(fx,t,.15,.3,450);tone(fx,125,t,.12,.2,"sine",70);break;
      case "wood": tone(fx,230,t,.08,.2,"triangle",130);tone(fx,340,t+.05,.09,.13,"triangle");break;
      case "berry": seq([76,83],.07,.2);break;
      case "fire": noise(fx,t,.5,.19,700);tone(fx,150,t,.38,.12,"triangle",260);break;
      case "melt": noise(fx,t,.65,.17,2400);tone(fx,640,t,.5,.12,"sine",300);break;
      case "land": tone(fx,180,t,.12,.22,"triangle",85);break;
      case "splash": noise(fx,t,.38,.3,650);tone(fx,230,t,.24,.14,"sine",80);break;
      case "star": seq([72,79,84,88],.09,.25);break;
      case "place": seq([79,84],.08,.19);break;
      case "win": seq([72,76,79,86],.12,.24);break;
      case "giant": tone(fx,110,t,1.1,.23,"triangle",440);seq([60,67,72,79,84],.17,.23);break;
      case "fist": tone(fx,145,t,.22,.35,"triangle",52);noise(fx,t,.15,.21,500);break;
      case "gift": seq([72,79,84],.06,.2);noise(fx,t+.18,.2,.17,1800);break;
      case "starburst": tone(fx,180,t,.7,.26,"sine",720);seq([72,76,79,84,88],.09,.25);break;
      case "shadow": tone(fx,170,t,.38,.23,"triangle",55);noise(fx,t,.23,.18,380);break;
      case "over": [62,58,53].forEach((n,i)=>tone(fx,note(n),t+i*.16,.28,.23,"triangle"));break;
    }
  }
  document.addEventListener("pointerdown",unlock,true);
  document.addEventListener("keydown",e=>{
    if(e.repeat)return;
    unlock();
    if(e.code==="KeyM"&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();toggle();}
    else if(e.key==="Enter")play("enter");
  },true);
  document.addEventListener("click",e=>{
    if(e.target.closest("button") && !button.contains(e.target))play("click");
  },true);
  button.addEventListener("click",toggle);
  return {play,scene};
})();
