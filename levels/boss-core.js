/* Fortress duel rules. */
window.BossCore=(function(){
  const ATTACKS=["crystal","wave"];
  const times={warning:1.15,strike:.65,recovery:1.05};
  function create(){
    return {x:-2.8,hp:100,bossHp:100,jump:0,shotCd:0,attack:0,phase:"warning",
      clock:0,target:-2.8,hit:false,shots:[],shotsFired:0,bombFlash:0,
      bossFlash:0,flash:0,status:"running"};
  }
  function height(s){return s.jump>0?Math.sin(Math.PI*(1-s.jump/.72))*1.55:0;}
  function damage(s,n){
    s.bossHp=Math.max(0,s.bossHp-n);s.bossFlash=.2;
    window.GameSound?.play("hit");
    if(s.bossHp===0)s.status="won";
  }
  function action(s,a){
    if(s.status!=="running")return;
    if(a==="jump"&&s.jump<=0){s.jump=.72;window.GameSound?.play("jump");}
    if(a==="blast"&&s.shotCd<=0){
      s.shots.push({x:s.x,h:1.25+height(s)});s.shotsFired++;
      s.shotCd=.3;window.GameSound?.play("throw");
    }
    if(a==="bomb"&&window.GameItems.spend()){
      s.bombFlash=.75;window.GameSound?.play("gift");damage(s,25);
    }
  }
  function advance(s,d,keys){
    s.x=Math.max(-4.7,Math.min(2.4,s.x+(Number(!!keys.right)-Number(!!keys.left))*4.2*d));
    for(const k of ["jump","shotCd","bombFlash","bossFlash","flash"])s[k]=Math.max(0,s[k]-d);
    s.clock+=d;
    if(s.clock>=times[s.phase]){
      s.clock=0;
      if(s.phase==="warning"){s.phase="strike";window.GameSound?.play(s.attack%2?"land":"melt");}
      else if(s.phase==="strike")s.phase="recovery";
      else {s.phase="warning";s.attack++;s.target=s.x;s.hit=false;}
    }
    if(s.phase==="strike"&&!s.hit){
      const kind=ATTACKS[s.attack%2],wx=4.2-s.clock/times.strike*10;
      const contact=kind==="wave"?Math.abs(s.x-wx)<.8:
        s.clock>=times.strike*.8&&Math.abs(s.x-s.target)<.85;
      if(contact){
        s.hit=true;
        if(height(s)<.55){
          s.hp=Math.max(0,s.hp-20);s.flash=.25;window.GameSound?.play("hit");
        }
      }
    }
    for(const q of s.shots){
      q.x+=13*d;
      if(q.x>=3.65){q.done=true;damage(s,6);if(s.status==="won")break;}
    }
    s.shots=s.shots.filter(q=>!q.done);
    if(s.hp<=0&&s.status!=="won")s.status="lost";
  }
  function step(s,dt,keys={}){
    if(!Number.isFinite(dt)||dt<=0)return;
    while(dt>0&&s.status==="running"){const d=Math.min(dt,1/120);advance(s,d,keys);dt-=d;}
  }
  return {create,action,step,height,ATTACKS,timing:()=>times};
})();
