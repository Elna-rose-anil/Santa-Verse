/* Side-view snowball duel. Positions and hits use world units. */
window.SnowballCore = (function () {
  function create(bonus=0) {
    const maxLife=100+Math.max(0,bonus);
    const p={x:-3.1,life:maxLife,maxLife,duck:false,cooldown:0,invulnerable:0,flash:0};
    const enemy={x:3.2,life:100,maxLife:100,flash:0,throwTimer:1.3};
    const balls=[];
    let time=0,status="running",queued=false,controls={};
    function input(value) { controls=value; }
    function requestThrow() { if(status==="running") queued=true; }
    function launch(side) {
      const player=side==="player", owner=player?p:enemy;
      const y=player && p.duck ? .76 : 1.4;
      balls.push({side,x:owner.x+(player ? .48 : -.48),y,
        vx:player?8.5:-7.2,age:0,baseY:y});
      window.GameSound?.play("throw");
    }
    function step(dt) {
      if(status!=="running") return;
      dt=Math.max(0,Math.min(.05,dt)); time+=dt;
      p.duck=!!controls.duck;
      p.x=Math.max(-4.4,Math.min(-.65,p.x+((controls.right?1:0)-(controls.left?1:0))*3.3*dt));
      p.cooldown=Math.max(0,p.cooldown-dt);
      p.invulnerable=Math.max(0,p.invulnerable-dt);
      p.flash=Math.max(0,p.flash-dt); enemy.flash=Math.max(0,enemy.flash-dt);
      enemy.x=3.15+Math.sin(time*1.35)*.8;
      if((controls.throw || queued) && p.cooldown<=0) {
        launch("player"); p.cooldown=.5; queued=false;
      }
      enemy.throwTimer-=dt;
      if(enemy.throwTimer<=0) {
        launch("enemy"); enemy.throwTimer=1.55+.2*Math.sin(time*1.7);
      }
      for(let i=balls.length-1;i>=0;i--) {
        const b=balls[i], oldX=b.x;
        b.x+=b.vx*dt; b.age+=dt;
        b.y=b.baseY+Math.sin(Math.min(1,b.age/.8)*Math.PI)*.13;
        const target=b.side==="player"?enemy:p;
        const crossed=Math.min(oldX,b.x)-.42<=target.x && Math.max(oldX,b.x)+.42>=target.x;
        const inHeight=b.side==="player" ? b.y<2.05 : b.y<(p.duck ? .88 : 2.5);
        if(crossed && inHeight) {
          window.GameSound?.play("hit");
          if(b.side==="player") { enemy.life=Math.max(0,enemy.life-10); enemy.flash=.23; }
          else if(p.invulnerable<=0) {
            p.life=Math.max(0,p.life-12); p.flash=.28; p.invulnerable=.65;
          }
          balls.splice(i,1);
        } else if(b.x < -5.5 || b.x > 5.5) balls.splice(i,1);
      }
      if(enemy.life<=0) { status="won"; balls.length=0; }
      else if(p.life<=0) { status="lost"; balls.length=0; }
    }
    return {p,enemy,balls,input,requestThrow,step,get status(){return status;},get time(){return time;}};
  }
  return {create};
})();
