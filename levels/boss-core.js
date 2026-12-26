/* Magical fortress duel rules. */
window.BossCore=(function(){
  const ATTACKS=["comet","crystal","wave","hands"];
  function create(){
    return {x:-3.3,hp:100,bossHp:180,jump:0,dodge:0,dodgeCd:0,shotCd:0,
      attack:0,phase:"warning",clock:0,target:-3.3,hit:false,shots:[],status:"running",flash:0,bossFlash:0,
      giant:false,transform:0,meter:0,fistCd:0,giftCd:0,burst:0,abilityFlash:0,giftFlash:0};
  }
  const duration={warning:1.05,strike:.48,recovery:1.35};
  function timing(s){return s.giant?{warning:.76,strike:.36,recovery:1.08}:duration;}
  function damage(s,amount){
    if(s.phase!=="recovery")return;
    s.bossHp=Math.max(0,s.bossHp-amount);s.bossFlash=.2;
    s.meter=Math.min(100,s.meter+20);window.GameSound?.play("hit");
    if(!s.giant&&s.bossHp<=90){
      s.bossHp=90;s.giant=true;s.status="transform";s.transform=2.5;
      s.shots=[];window.GameSound?.play("giant");
    }
  }
  function action(s,a){
    if(s.status!=="running")return;
    if(a==="jump"&&s.jump<=0){s.jump=.72;window.GameSound?.play("jump");}
    if(a==="dodge"&&s.dodgeCd<=0){s.dodge=.44;s.dodgeCd=.9;window.GameSound?.play("slide");}
    if(a==="blast"&&s.shotCd<=0){
      s.shots.push({x:s.x,h:1.25+height(s)});s.shotCd=.32;window.GameSound?.play("throw");
    }
    if(!s.giant)return;
    if(a==="fist"&&s.fistCd<=0){
      s.fistCd=2.4;s.abilityFlash=.38;window.GameSound?.play("fist");
      if(s.x>=1.25)damage(s,22);
    }
    if(a==="gift"&&s.giftCd<=0){
      s.giftCd=4.5;s.shots.push({x:s.x,h:1.15,gift:true});window.GameSound?.play("gift");
    }
    if(a==="burst"&&s.meter>=100){
      s.meter=0;s.burst=.8;s.bossFlash=.2;
      s.bossHp=Math.max(0,s.bossHp-55);window.GameSound?.play("starburst");
    }
  }
  function height(s){return s.jump>0?Math.sin(Math.PI*(1-s.jump/.72))*1.55:0;}
  function advance(s,dt,keys){
    s.x=Math.max(-4.7,Math.min(2.4,s.x+(Number(!!keys.right)-Number(!!keys.left))*4.2*dt));
    for(const k of ["jump","dodge","dodgeCd","shotCd","flash","bossFlash","fistCd","giftCd","burst","abilityFlash","giftFlash"])s[k]=Math.max(0,s[k]-dt);
    const times=timing(s);
    s.clock+=dt;
    if(s.clock>=times[s.phase]){
      s.clock=0;
      if(s.phase==="warning"){
        s.phase="strike";
        const kind=ATTACKS[s.attack%(s.giant?4:3)];
        window.GameSound?.play(kind==="hands"?"shadow":kind==="wave"?"land":"melt");
      }
      else if(s.phase==="strike")s.phase="recovery";
      else {s.phase="warning";s.attack++;s.target=s.x;s.hit=false;}
    }
    if(s.phase==="strike"&&!s.hit){
      const kind=ATTACKS[s.attack%(s.giant?4:3)],waveX=4.2-(s.clock/times.strike)*10;
      const contact=kind==="wave"?Math.abs(s.x-waveX)<.75:
        s.clock>=times.strike*.82 && (Math.abs(s.x-s.target)<.78 ||
          (kind==="hands" && Math.abs(s.x-(-s.target-1))<.78));
      const protectedNow=s.dodge>0||(kind==="wave"&&height(s)>.55);
      if(contact){
        s.hit=true;
        if(!protectedNow){s.hp=Math.max(0,s.hp-14);s.flash=.25;window.GameSound?.play("hit");}
      }
    }
    for(const shot of s.shots){
      shot.x+=12*dt;
      if(shot.x>=3.65){
        shot.done=true;
        if(shot.gift)s.giftFlash=.55;
        if(s.phase==="recovery"&&shot.h<3.7){
          damage(s,shot.gift?30:12);
          if(s.status==="transform")return;
        }else window.GameSound?.play("place");
      }
    }
    s.shots=s.shots.filter(q=>!q.done);
    if(s.bossHp<=0)s.status="won";
    else if(s.hp<=0)s.status="lost";
  }
  function step(s,dt,keys={}){
    if(!Number.isFinite(dt)||dt<=0)return;
    if(s.status==="transform"){
      s.transform=Math.max(0,s.transform-dt);
      if(s.transform===0){s.status="running";s.phase="warning";s.clock=0;s.attack++;s.target=s.x;s.hit=false;}
      return;
    }
    while(dt>0&&s.status==="running"){const d=Math.min(dt,1/120);advance(s,d,keys);dt-=d;}
  }
  return {create,action,step,height,ATTACKS,duration,timing};
})();
