/* Elf chase rules, independent of rendering. */
window.ElfCore=(function(){
  const LAST=22, LANES=3, JUMP=.65, BLOCK_LIFE=3.2;
  function create(candy,seed=318){
    const rand=RunnerCore.random(seed), rows=[{lanes:[0,1,2],elf:1,candy:-1}];
    let lane=1;
    for(let i=1;i<=LAST;i++){
      const options=[lane-1,lane,lane+1].filter(n=>n>=0&&n<LANES);
      lane=options[Math.floor(rand()*options.length)];
      const lanes=[lane];
      for(let n=0;n<LANES;n++) if(n!==lane && rand()<.68) lanes.push(n);
      rows.push({lanes,elf:lane,candy:i%4===0?lane:-1});
    }
    return {rows,row:0,lane:1,target:1,elfRow:3,elfClock:0,groundTime:0,
      jump:0,fromLane:1,toLane:1,status:"running",fall:0,
      elfInterval:1.05+Math.min(.35,Math.floor(candy/10)*.07),
      collected:[],lastCandy:0};
  }
  function select(s,d){
    if(s.status!=="running" || s.jump>0) return;
    const old=s.target;
    s.target=Math.max(0,Math.min(2,s.target+d));
    s.target=Math.max(s.lane-1,Math.min(s.lane+1,s.target));
    if(s.target!==old)window.GameSound?.play("lane");
  }
  function jump(s){
    if(s.status!=="running" || s.jump>0) return;
    if(s.row>=LAST){s.status="falling";window.GameSound?.play("splash");return;}
    s.fromLane=s.lane;s.toLane=s.target;s.jump=JUMP;
    window.GameSound?.play("jump");
  }
  function check(s){
    if(!s.jump && s.row===s.elfRow && s.lane===s.rows[s.elfRow].elf) s.status="won";
  }
  function step(s,dt){
    if(s.status==="falling"){s.fall+=dt;if(s.fall>=1.1)s.status="lost";return;}
    if(s.status!=="running") return;
    s.lastCandy=Math.max(0,s.lastCandy-dt);
    s.elfClock+=dt;
    while(s.elfClock>=s.elfInterval && s.elfRow<LAST){
      s.elfClock-=s.elfInterval;s.elfRow++;
      check(s);if(s.status==="won")return;
    }
    if(s.jump>0){
      s.jump=Math.max(0,s.jump-dt);
      if(s.jump===0){
        const next=s.row+1;
        if(!s.rows[next].lanes.includes(s.toLane)){s.status="falling";s.fall=0;window.GameSound?.play("splash");return;}
        s.row=next;s.lane=s.toLane;s.target=s.lane;s.groundTime=0;
        window.GameSound?.play("land");
        if(s.rows[next].candy===s.lane && !s.collected.includes(next)){
          s.collected.push(next);s.elfInterval=Math.min(1.85,s.elfInterval+.12);s.lastCandy=2;
          window.GameSound?.play("candy");
        }
        check(s);
      }
    } else {
      s.groundTime+=dt;
      if(s.groundTime>=BLOCK_LIFE && s.row<LAST){s.status="falling";s.fall=0;window.GameSound?.play("splash");}
    }
  }
  return {create,select,jump,step,LAST,JUMP,BLOCK_LIFE};
})();
