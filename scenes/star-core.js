/* Three recovered pieces partition the complete star silhouette. */
window.StarCore=(function(){
  const vertices=Array.from({length:10},(_,i)=>{
    const a=-Math.PI/2+i*Math.PI/5,r=i%2?72:162;
    return [Math.cos(a)*r,Math.sin(a)*r];
  });
  const sectors=[[0,1,2],[3,4,5,6],[7,8,9]];
  const pieces=sectors.map((edges,id)=>{
    const points=[[0,0],vertices[edges[0]],...edges.map(e=>vertices[(e+1)%10])];
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    const center=[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2];
    return {id,points,center,path:"M "+points.map(p=>p.join(",")).join(" L ")+" Z"};
  });
  function create(){return {placed:Array(pieces.length).fill(false)};}
  function place(s,id,x,y){
    if(!Number.isInteger(id)||id<0||id>=pieces.length||s.placed[id])return false;
    const c=pieces[id].center;
    if(Math.hypot(x-(450+c[0]),y-(235+c[1]))>52)return false;
    s.placed[id]=true;return true;
  }
  return {pieces,create,place,complete:s=>s.placed.every(Boolean)};
})();
