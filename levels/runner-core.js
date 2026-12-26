/* Saved runner gifts and Sugar Bomb inventory. */
window.GameItems=(function(){
  const key="santaverse.sugar.v1";
  let data={bombs:0,claimed:[false,false,false]};
  try{
    const saved=JSON.parse(localStorage.getItem(key)||"null");
    if(saved && Array.isArray(saved.claimed)){
      data.bombs=Math.max(0,Math.min(3,Math.floor(Number(saved.bombs)||0)));
      data.claimed=[0,1,2].map(i=>saved.claimed[i]===true);
    }
  }catch(_){}
  function save(){try{localStorage.setItem(key,JSON.stringify(data));}catch(_){}}
  return {
    get bombs(){return data.bombs;},
    claimed(i){return data.claimed[i]===true;},
    claim(i){
      if(i<0||i>2||data.claimed[i]||data.bombs>=3)return false;
      data.claimed[i]=true;data.bombs++;save();return true;
    },
    spend(){if(data.bombs<=0)return false;data.bombs--;save();return true;},
    reset(){data={bombs:0,claimed:[false,false,false]};save();}
  };
})();
/* Deterministic runner rules, independent of rendering. */
window.RunnerCore = (function () {
  const LENGTH=320, SPEED=11, LANE_WIDTH=2.5, JUMP=.82, SLIDE=.78;
  function random(seed) {
    return function () {
      seed=(seed+0x6D2B79F5) | 0;
      let t=Math.imul(seed ^ seed>>>15,1|seed);
      t^=t+Math.imul(t ^ t>>>7,61|t);
      return ((t ^ t>>>14)>>>0)/4294967296;
    };
  }
  function speed(distance,level=0) {
    return 14.7+Math.max(0,Math.min(2,level))*1.0+3.2*Math.min(1,Math.max(0,distance/LENGTH));
  }
  function generate(seed,level=0) {
    const rng=random(seed), obstacles=[], candy=[], rows=[];
    level=Math.max(0,Math.min(2,level));
    // Each level has its own rhythm of wide obstacles and open tree lanes.
    const patterns=[
      {actions:["log","branch","log","branch","log","branch"],lanes:[0,1,2,1,0,1]},
      {actions:["branch","log","log","branch","branch","log"],lanes:[0,2,1,0,2,1]},
      {actions:["log","log","branch","branch","log","branch"],lanes:[2,0,2,1,0,1]}
    ];
    const pattern=patterns[level],mirror=rng()<.5;
    let safe=1,s=16,wideIndex=0,treeIndex=0,offset=0,spans=[];
    function nextSpan(){
      if(!spans.length){
        spans=[1,2,3];
        for(let i=2;i>0;i--){const j=Math.floor(rng()*(i+1));[spans[i],spans[j]]=[spans[j],spans[i]];}
      }
      return spans.pop();
    }
    while(s<LENGTH-12) {
      const kind=rows.length%2===0?"wide":"trees";
      if(kind!=="wide") {
        const lane=pattern.lanes[treeIndex++%pattern.lanes.length];
        safe=mirror?2-lane:lane;
      }
      const row={s,safe,kind,obstacles:[]};
      function add(lane,type,span=1) {
        const o={s,lane,type,span,wide:span===3};obstacles.push(o);row.obstacles.push(o);
      }
      if(kind==="wide") {
        if(wideIndex>0 && wideIndex%pattern.actions.length===0) offset=Math.floor(rng()*pattern.actions.length);
        const span=nextSpan();
        const center=span===3?1:span===2?(rng()<.5?.5:1.5):Math.floor(rng()*3);
        add(center,pattern.actions[(wideIndex+offset)%pattern.actions.length],span);wideIndex++;
      }
      else {
        for(const lane of [0,1,2]) if(lane!==safe) add(lane,"tree");
      }
      candy.push({s:s+2,lane:safe,taken:false});
      rows.push(row);
      // Preserve at least 1.1 seconds between rows for reaction and lane changes.
      const progress=s/LENGTH;
      const gap=Math.max(speed(s,level)*1.1,(22-1.8*progress-level*.2)*.7)+rng()*.25;
      s+=gap;
    }
    const giftRow=rows.find(r=>r.kind==="trees");
    const gift={s:giftRow.s+4.5,lane:giftRow.safe,taken:false};
    return {seed,level,obstacles,candy,rows,gift,length:LENGTH};
  }
  function simulation(track) {
    const p={lane:1,x:0,distance:0,jumpTime:0,slideTime:0,height:0,
      candy:0,gift:false,status:"running",hit:null};
    function press(action) {
      if(p.status!=="running") return;
      const lane=p.lane;
      if(action==="left") p.lane=Math.max(0,p.lane-1);
      if(action==="right") p.lane=Math.min(2,p.lane+1);
      if(p.lane!==lane) window.GameSound?.play("lane");
      if(action==="jump" && p.jumpTime<=0 && p.slideTime<=0) {p.jumpTime=JUMP;window.GameSound?.play("jump");}
      if(action==="slide" && p.jumpTime<=0 && p.slideTime<=0) {p.slideTime=SLIDE;window.GameSound?.play("slide");}
    }
    function advance(dt) {
      if(p.status!=="running") return;
      p.distance=Math.min(track.length,p.distance+speed(p.distance,track.level)*dt);
      const target=(p.lane-1)*LANE_WIDTH;
      p.x+=Math.sign(target-p.x)*Math.min(Math.abs(target-p.x),16*dt);
      p.jumpTime=Math.max(0,p.jumpTime-dt);
      p.slideTime=Math.max(0,p.slideTime-dt);
      p.height=p.jumpTime>0?Math.sin(Math.PI*(1-p.jumpTime/JUMP))*1.65:0;
      for(const o of track.obstacles) {
        const halfWidth=o.type==="tree" ? .85 : (o.span||(o.wide?3:1))*LANE_WIDTH/2+.15;
        if(Math.abs(o.s-p.distance)>1.05 || Math.abs((o.lane-1)*LANE_WIDTH-p.x)>halfWidth) continue;
        const feet=p.height,head=feet+(p.slideTime>0?1.15:2.6);
        const clearsLog=o.type==="log" && p.jumpTime>0 && feet>.65;
        const clearsBranch=o.type==="branch" && p.slideTime>0 && head<1.42;
        if(clearsLog || clearsBranch) continue;
        p.status="lost"; p.hit=o.type; window.GameSound?.play("crash"); return;
      }
      for(const c of track.candy) {
        if(!c.taken && Math.abs(c.s-p.distance)<1.1 && Math.abs((c.lane-1)*LANE_WIDTH-p.x)<.85) {
          c.taken=true; p.candy++; window.GameSound?.play("candy");
        }
      }
      const gift=track.gift;
      if(gift&&!gift.taken&&!window.GameItems.claimed(track.level)&&
        Math.abs(gift.s-p.distance)<1.1 && Math.abs((gift.lane-1)*LANE_WIDTH-p.x)<.85){
        if(window.GameItems.claim(track.level)){
          gift.taken=true;p.gift=true;window.GameSound?.play("gift");
        }
      }
      if(p.distance>=track.length) p.status="complete";
    }
    function step(dt) {
      // Small substeps retain lane and vertical motion during slow frames.
      if(!Number.isFinite(dt) || dt<=0)return;
      let remaining=dt;
      while(remaining>0 && p.status==="running"){
        const slice=Math.min(remaining,1/120);
        advance(slice);remaining-=slice;
      }
    }
    return {p,press,step};
  }
  return {generate,simulation,random,speed,LENGTH,SPEED,LANE_WIDTH,JUMP,SLIDE};
})();
