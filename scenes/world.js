/* Shared low-poly scenery and characters. No external models or textures. */
window.SantaWorld = (function () {
  const T = window.THREE;
  const palette = { snow:0xd6eaff, white:0xfff4df, red:0xc82b39, dark:0x302639, gold:0xffc354, skin:0xf3b487 };
  function group(parent) {
    const g = new T.Group();
    if (parent) parent.add(g);
    return g;
  }
  function mesh(parent, geometry, color, x, y, z, options) {
    const mat = new T.MeshStandardMaterial(Object.assign({color:color, flatShading:true, roughness:0.8}, options || {}));
    const m = new T.Mesh(geometry, mat);
    m.position.set(x,y,z);
    parent.add(m);
    return m;
  }
  function ball(p,c,x,y,z,a,b,d) {
    const m = mesh(p,new T.SphereGeometry(1,12,9),c,x,y,z);
    m.scale.set(a,b,d);
    return m;
  }
  function box(p,c,x,y,z,a,b,d) { return mesh(p,new T.BoxGeometry(a,b,d),c,x,y,z); }
  function cone(p,c,x,y,z,top,bottom,h,n) {
    return mesh(p,new T.CylinderGeometry(top,bottom,h,n || 8),c,x,y,z);
  }
  function glow(p,c,x,y,z,r) {
    return mesh(p,new T.IcosahedronGeometry(r,1),c,x,y,z,{emissive:c,emissiveIntensity:1.15});
  }
  function star(p,x,y,z,r) {
    const shape = new T.Shape();
    for (let i=0;i<10;i++) {
      const a = Math.PI/2+i*Math.PI/5, q = i%2 ? r*.43 : r;
      const px=Math.cos(a)*q, py=Math.sin(a)*q;
      if (!i) shape.moveTo(px,py); else shape.lineTo(px,py);
    }
    shape.closePath();
    const m = mesh(p,new T.ExtrudeGeometry(shape,{depth:r*.16,bevelEnabled:true,bevelSize:r*.06,bevelThickness:r*.06,bevelSegments:1,steps:1}),palette.gold,x,y,z,{emissive:0xffa82c,emissiveIntensity:.65,metalness:.25});
    return m;
  }
  function santa(parent) {
    const g=group(parent), eyes=[];
    ball(g,palette.red,0,1.05,0,.62,.73,.46);
    cone(g,palette.white,0,.65,0,.55,.63,.15,12);
    cone(g,0x47303a,0,.91,0,.61,.61,.15,12);
    box(g,palette.gold,0,.91,.48,.22,.19,.08);
    box(g,0x47303a,0,.91,.53,.12,.09,.04);
    for (const s of [-1,1]) {
      ball(g,palette.red,s*.29,.48,0,.23,.3,.23);
      ball(g,0x44303a,s*.29,.18,.12,.24,.18,.36);
      const arm=group(g); arm.position.set(s*.52,1.38,0); arm.rotation.z=s*.35;
      ball(arm,palette.red,0,-.29,0,.22,.43,.22);
      cone(arm,palette.white,0,-.56,0,.19,.19,.14);
      ball(arm,palette.red,0,-.69,0,.18,.2,.18);
    }
    ball(g,palette.skin,0,1.94,.02,.48,.47,.42);
    ball(g,0xffeee0,0,1.67,.23,.47,.48,.34);
    ball(g,0xffeee0,-.19,1.86,.51,.23,.12,.13);
    ball(g,0xffeee0,.19,1.86,.51,.23,.12,.13);
    ball(g,palette.skin,0,1.96,.53,.14,.13,.15);
    for (const s of [-1,1]) {
      const e=ball(g,0x263249,s*.18,2.07,.386,.072,.095,.055); eyes.push(e);
      ball(g,0xffc1a5,s*.34,1.99,.34,.11,.06,.06);
    }
    cone(g,palette.white,0,2.27,0,.47,.49,.16,12);
    const hat=cone(g,palette.red,0,2.51,0,.04,.44,.48,10); hat.rotation.z=-.2;
    ball(g,palette.white,.11,2.76,0,.15,.15,.15);
    g.userData.eyes=eyes;
    return g;
  }
  function krampus(parent) {
    const g=group(parent), eyes=[];
    cone(g,0x50345f,0,1.05,0,.46,.82,1.4,9);
    ball(g,0x654272,0,1.62,0,.58,.33,.4);
    for (const s of [-1,1]) {
      ball(g,0x302638,s*.28,.25,.1,.23,.25,.34);
      const arm=group(g); arm.position.set(s*.48,1.62,0); arm.rotation.z=s*.55;
      ball(arm,0x654272,0,-.3,0,.2,.4,.2);
      ball(arm,0xb598bb,0,-.62,.03,.16,.18,.16);
      const horn=cone(g,0xe7bb80,s*.44,2.48,0,0,.14,.52,7); horn.rotation.z=-s*.42;
    }
    ball(g,0x392747,0,2.05,0,.53,.53,.43);
    ball(g,0xb698bd,0,2.04,.28,.38,.37,.24);
    for (const s of [-1,1]) {
      const e=ball(g,0xffe6b5,s*.15,2.10,.48,.075,.09,.045); eyes.push(e);
    }
    ball(g,0x72476f,0,1.91,.48,.12,.035,.03);
    g.userData.eyes=eyes;
    return g;
  }
  function pine(p,x,y,z,h) {
    const g=group(p); g.position.set(x,y,z);
    cone(g,0x604439,0,h*.15,0,h*.045,h*.06,h*.3,7);
    for (let i=0;i<3;i++) {
      const yy=h*(.36+i*.2), rr=h*(.29-i*.065);
      cone(g,0x247065,0,yy,0,0,rr,h*.43,8);
      cone(g,0xc5e3f3,0,yy+h*.105,0,0,rr*.72,h*.25,8);
    }
    return g;
  }
  function house(p,x,z) {
    const g=group(p); g.position.set(x,0,z);
    box(g,0xa94d39,0,.85,0,2.4,1.7,1.65);
    const roof=cone(g,0x783746,0,1.95,0,0,1.9,1.25,4); roof.rotation.y=Math.PI/4; roof.scale.z=.82;
    const snow=cone(g,0xd6eaff,0,2.15,0,0,1.65,1.12,4); snow.rotation.y=Math.PI/4; snow.scale.z=.82;
    box(g,0x813d32, .75,2.35,-.3,.27,.7,.27);
    box(g,0x633a34,0,.55,.85,.48,1.1,.09);
    for (const xx of [-.78,.78]) {
      const win=box(g,0xffcb69,xx,1.08,.85,.43,.48,.08);
      win.material.emissive.setHex(0xff942a); win.material.emissiveIntensity=.8;
      box(g,0x86462d,xx,1.08,.91,.035,.48,.04);
    }
    return g;
  }
  function portal(p,x,z,color) {
    const g=group(p); g.position.set(x,0,z);
    const rim=mesh(g,new T.TorusGeometry(.84,.13,8,32),color,0,1.14,0,{emissive:color,emissiveIntensity:.5});
    rim.scale.y=1.25;
    const disk=mesh(g,new T.CircleGeometry(.79,32),color,0,1.14,-.04,{emissive:color,emissiveIntensity:.75,transparent:true,opacity:.38,side:T.DoubleSide});
    disk.scale.y=1.25;
    cone(g,0x8199b2,0,.05,0,.98,1.08,.12,12);
    return g;
  }
  function environment(scene) {
    scene.background=new T.Color(0x172d4e);
    scene.fog=new T.FogExp2(0x233e5c,.023);
    const ground=mesh(scene,new T.PlaneGeometry(100,100),0xbcd9ef,0,-.045,0);
    ground.rotation.x=-Math.PI/2;
    let seed=271;
    function rand(){ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; }
    for(let i=0;i<28;i++) {
      const x=-20+rand()*40,z=-5-rand()*14;
      pine(scene,x,0,z,1.6+rand()*3.2);
    }
    for(let i=0;i<12;i++) {
      const m=mesh(scene,new T.ConeGeometry(4+rand()*4,7+rand()*9,5),0x405b79,-32+i*6,-1,-24-rand()*5);
      m.rotation.y=rand()*3;
    }
    scene.add(new T.HemisphereLight(0xd8ebff,0x8c9fcb,1.35));
    const sun=new T.DirectionalLight(0xffe2a9,1.75); sun.position.set(-4,8,5); scene.add(sun);
    const rim=new T.DirectionalLight(0x8ebcff,1.1); rim.position.set(3,4,-5); scene.add(rim);
  }
  function animateEyes(g,t,offset) {
    const blink=(t+offset)%3.7;
    (g.userData.eyes || []).forEach(e=>{e.scale.y=(e.userData.openY || (e.userData.openY=e.scale.y))*(blink<.13 ? .12 : 1);});
  }
  return {T,palette,group,mesh,ball,box,cone,glow,star,santa,krampus,pine,house,portal,environment,animateEyes};
})();
