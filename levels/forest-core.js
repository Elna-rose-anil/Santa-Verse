/* Blue Forest lantern maze rules. All open cells are connected. */
window.ForestCore=(function(){
  const SIZE=13,CELL=1.65,HALF=(SIZE-1)/2,START=[1,11],EXIT=[11,1];
  const directions=[[1,0],[-1,0],[0,1],[0,-1]];
  const world=n=>(n-HALF)*CELL;
  function neighbors(grid,x,z){
    return directions.map(([a,b])=>[x+a,z+b]).filter(([a,b])=>grid[b]?.[a]===0);
  }
  function create(candy=0){
    const grid=Array.from({length:SIZE},()=>Array(SIZE).fill(1));
    const stack=[[...START]];grid[START[1]][START[0]]=0;
    while(stack.length){
      const [x,z]=stack[stack.length-1];
      const choices=directions.map(([a,b])=>[x+a*2,z+b*2,a,b])
        .filter(([a,b])=>a>0&&b>0&&a<SIZE-1&&b<SIZE-1&&grid[b][a]===1);
      if(!choices.length){stack.pop();continue;}
      const [nx,nz,a,b]=choices[Math.floor(Math.random()*choices.length)];
      grid[z+b][x+a]=0;grid[nz][nx]=0;stack.push([nx,nz]);
    }
    // A few extra passages offer alternate routes around wandering critters.
    for(let z=1;z<SIZE-1;z++)for(let x=1;x<SIZE-1;x++){
      if(grid[z][x]===1 && ((grid[z][x-1]===0&&grid[z][x+1]===0)||
        (grid[z-1][x]===0&&grid[z+1][x]===0)) && Math.random()<.16) grid[z][x]=0;
    }
    const cells=[];
    for(let z=1;z<SIZE-1;z++)for(let x=1;x<SIZE-1;x++){
      if(grid[z][x]===0){
        if(!(x===START[0]&&z===START[1])&&!(x===EXIT[0]&&z===EXIT[1]))cells.push([x,z]);
      }
    }
    for(let i=cells.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]];}
    // Ice walls often border dead ends.
    for(let z=1;z<SIZE-1;z++)for(let x=1;x<SIZE-1;x++){
      if(grid[z][x]!==1)continue;
      const dead=directions.some(([a,b])=>grid[z+b]?.[x+a]===0&&neighbors(grid,x+a,z+b).length===1);
      if(Math.random()<(dead?.75:.13))grid[z][x]=2;
    }
    const items=cells.slice(0,10).map(([x,z],i)=>({kind:i<6?"red":"wood",x:world(x),z:world(z),taken:false}));
    const critters=cells.slice(10,12).map(([x,z])=>({x:world(x),z:world(z),cell:[x,z],to:null,prev:null}));
    return {grid,items,critters,x:world(START[0]),z:world(START[1]),time:90+Math.min(20,Math.max(0,candy)),
      wood:0,red:0,status:"running",melt:0,safe:0,message:"",messageTime:0};
  }
  function open(s,x,z){
    const gx=Math.round(x/CELL+HALF),gz=Math.round(z/CELL+HALF);
    return s.grid[gz]?.[gx]===0;
  }
  function fits(s,x,z){
    const r=.29;
    return [-r,r].every(a=>[-r,r].every(b=>open(s,x+a,z+b)));
  }
  function wander(s,c,dt){
    if(!c.to){
      const options=neighbors(s.grid,...c.cell);
      const forward=options.filter(([x,z])=>!c.prev||x!==c.prev[0]||z!==c.prev[1]);
      const choices=forward.length?forward:options;
      c.to=choices[Math.floor(Math.random()*choices.length)];
    }
    const tx=world(c.to[0]),tz=world(c.to[1]),dx=tx-c.x,dz=tz-c.z,d=Math.hypot(dx,dz),v=1.75*dt;
    if(d<=v){c.x=tx;c.z=tz;c.prev=c.cell;c.cell=c.to;c.to=null;}
    else {c.x+=dx/d*v;c.z+=dz/d*v;}
  }
  function message(s,text){s.message=text;s.messageTime=2;}
  function drop(s){
    const taken=s.items.filter(i=>i.taken);
    if(!taken.length)return;
    const item=taken[Math.floor(Math.random()*taken.length)];
    const choices=[];
    for(let z=1;z<SIZE-1;z++)for(let x=1;x<SIZE-1;x++){
      if(s.grid[z][x]!==0)continue;
      const wx=world(x),wz=world(z);
      if(Math.hypot(wx-s.x,wz-s.z)<CELL*2 || Math.hypot(wx-world(EXIT[0]),wz-world(EXIT[1]))<.8)continue;
      if(s.items.some(i=>!i.taken&&Math.hypot(i.x-wx,i.z-wz)<.7))continue;
      choices.push([wx,wz]);
    }
    if(!choices.length)return;
    [item.x,item.z]=choices[Math.floor(Math.random()*choices.length)];
    item.taken=false;s[item.kind]--;
    message(s,"Critter bumped Santa! An item fell.");window.GameSound?.play("hit");
  }
  function step(s,dt,keys={}){
    if(s.status==="melting"){s.melt+=dt;if(s.melt>=3)s.status="won";return;}
    if(s.status!=="running")return;
    s.time-=dt;
    if(s.time<=0){s.time=0;s.status="lost";return;}
    s.safe=Math.max(0,s.safe-dt);s.messageTime=Math.max(0,s.messageTime-dt);
    let x=Number(!!keys.right)-Number(!!keys.left),z=Number(!!keys.down)-Number(!!keys.up);
    const len=Math.hypot(x,z)||1,dx=x/len*4.6*dt,dz=z/len*4.6*dt;
    if(fits(s,s.x+dx,s.z))s.x+=dx;
    if(fits(s,s.x,s.z+dz))s.z+=dz;
    for(const item of s.items){
      if(!item.taken&&Math.hypot(item.x-s.x,item.z-s.z)<.65){
        item.taken=true;s[item.kind]++;
        window.GameSound?.play(item.kind==="wood"?"wood":"berry");
        message(s,item.kind==="wood"?"Wood collected":"Fire berry collected");
      }
    }
    for(const c of s.critters){
      wander(s,c,dt);
      if(s.safe<=0&&Math.hypot(c.x-s.x,c.z-s.z)<.68){
        drop(s);s.safe=3;message(s,"Lantern protected for 3 seconds");
      }
    }
    if(s.wood===4&&s.red===6&&Math.hypot(s.x-world(EXIT[0]),s.z-world(EXIT[1]))<.85){
      s.status="melting";s.melt=0;window.GameSound?.play("fire");window.GameSound?.play("melt");
    }
  }
  return {create,step,SIZE,CELL,START,EXIT,world};
})();
