/* Full-window illustrated prologue with overlaid captions. */
window.StoryScene = (function () {
  const beats=[
    ["THE CHRISTMAS STAR","Santa's magical star fills the snowy kingdom with Christmas light.","assets/star.jpg"],
    ["KRAMPUS'S SPELL","Krampus reaches for the star and draws its magic into a swirling spell.","assets/confrontation.jpg"],
    ["THE SHATTERING","The spell tears the star apart into three glowing pieces!","assets/cover.jpg"],
    ["THREE PORTALS","The pieces tumble into Penguin Ice Land, the Blue Forest and the Elf Village. Santa must bring them home.","assets/forest.jpg"]
  ];
  let beat=0, elapsed=0;
  const art=()=>document.getElementById("storyArt");
  const caption=()=>document.getElementById("caption");
  const still=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function enter() { beat=0; setBeat(); }
  function setBeat() {
    elapsed=0;
    const b=beats[beat];
    GameUI.mode("story","02 / STORY","STORY  ·  "+(beat+1)+" / 4  ·  "+b[0],
      b[1],beat===3?"Press Enter to start":"Next scene","ENTER ↵","Skip story");
    GameUI.tag("PROLOGUE  /  "+String(beat+1).padStart(2,"0"));
    art().innerHTML='<img class="story-picture" alt="">';
    const image=art().querySelector(".story-picture");
    image.src=b[2];
    image.alt=["The glowing golden Christmas star","Santa facing the mysterious villain",
      "The shattered star amid purple magic","The magical Blue Forest"][beat];
    caption().classList.toggle("typing",!still);
    caption().textContent=still?b[1]:"";
  }
  function next() {
    if(beat===3) { caption().classList.remove("typing"); Game.goHub(); return; }
    beat++; setBeat();
  }
  function update(dt) {
    elapsed+=dt;
    const full=beats[beat][1];
    const count=still?full.length:Math.floor(elapsed*34);
    caption().textContent=full.slice(0,count);
    if(count>=full.length) caption().classList.remove("typing");
    if(beat<3 && elapsed>Math.max(6,full.length/34+3)) next();
  }
  return {enter,next,update};
})();
