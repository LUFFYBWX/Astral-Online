(() => {
  "use strict";
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const coords = document.getElementById("coords");
  const hint = document.getElementById("hint");

  const TILE = 24, MAP_W = 48, MAP_H = 36;
  const COLORS = { grass:"#527b48", grass2:"#5b854d", path:"#b69a68", water:"#315f70", deep:"#284e61", tree:"#294b35", trunk:"#765238", stone:"#777d78", flower:"#e8cf75" };
  const map = Array.from({length:MAP_H}, (_,y) => Array.from({length:MAP_W}, (_,x) => {
    // A winding trail crosses the meadow and leads to a small ancient ruin.
    const trailX = 9 + Math.floor(y * .62) + Math.round(Math.sin(y * .32) * 3);
    const trail = Math.abs(x - trailX) <= 1;
    const pond = ((x-35)/5)**2 + ((y-9)/4)**2 < 1;
    const ruin = x>=27 && x<=34 && y>=23 && y<=29;
    if (pond) return "water";
    if (ruin && (x===27||x===34||y===23||y===29)) return "stone";
    if (trail) return "path";
    // Trees form a broken woodland border, leaving the starting meadow open.
    if ((x<4||x>43||y<3||y>32) && (x*7+y*11)%5!==0) return "tree";
    if ((x*13+y*17)%97===0) return "flower";
    return (x*3+y*5)%7===0 ? "grass2" : "grass";
  }));

  const player = {x:8,y:17,step:0};
  let camera = {x:0,y:0};
  let moving = false;
  const blocked = new Set(["water","tree","stone"]);
  const clamp = (v,min,max) => Math.max(min,Math.min(max,v));

  function resize(){
    const width = Math.max(320, Math.floor(canvas.parentElement.clientWidth));
    const height = Math.round(width * 0.62);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width*dpr);
    canvas.height = Math.floor(height*dpr);
    canvas.style.aspectRatio = width + "/" + height;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    canvas._w = width; canvas._h = height;
    draw();
  }
  function move(dx,dy){
    if(moving) return;
    const nx=player.x+dx, ny=player.y+dy;
    if(nx<0||ny<0||nx>=MAP_W||ny>=MAP_H) return;
    if(blocked.has(map[ny][nx])) { hint.textContent="O caminho está bloqueado"; setTimeout(()=>hint.textContent="WASD / setas para andar",900); return; }
    moving=true; player.x=nx; player.y=ny; player.step++;
    coords.textContent=`X: ${player.x} · Y: ${player.y}`;
    draw();
    setTimeout(()=>{moving=false;},95);
  }
  function drawTile(type,sx,sy){
    ctx.fillStyle=COLORS[type]||COLORS.grass; ctx.fillRect(sx,sy,TILE,TILE);
    if(type==="water"){
      ctx.fillStyle="#6b9aa0"; ctx.fillRect(sx+5,sy+7,7,2); ctx.fillRect(sx+15,sy+16,5,2);
    } else if(type==="tree"){
      ctx.fillStyle=COLORS.trunk; ctx.fillRect(sx+10,sy+13,5,9);
      ctx.fillStyle="#203e2d"; ctx.fillRect(sx+4,sy+4,16,13);
      ctx.fillStyle="#3d6941"; ctx.fillRect(sx+7,sy+1,11,12);
      ctx.fillStyle="#6d9852"; ctx.fillRect(sx+8,sy+4,4,3);
    } else if(type==="stone"){
      ctx.fillStyle="#9b9f91"; ctx.fillRect(sx+3,sy+3,18,18);
      ctx.fillStyle="#626e68"; ctx.fillRect(sx+3,sy+17,18,4);
      ctx.fillStyle="#b9b7a3"; ctx.fillRect(sx+6,sy+5,7,3);
    } else if(type==="flower"){
      ctx.fillStyle="#e9d27a"; ctx.fillRect(sx+11,sy+9,3,3);ctx.fillStyle="#f2e5b8";ctx.fillRect(sx+8,sy+9,3,3);ctx.fillRect(sx+14,sy+9,3,3);
    }
    if(type==="grass"||type==="grass2"){
      ctx.fillStyle="#78975b"; if((sx/TILE+sy/TILE)%3===0)ctx.fillRect(sx+5,sy+15,2,3);
    }
    ctx.strokeStyle="#1e392b22";ctx.strokeRect(sx,sy,TILE,TILE);
  }
  function drawPlayer(sx,sy){
    // Original tiny adventurer sprite, drawn from simple pixel blocks.
    ctx.fillStyle="#17221d";ctx.fillRect(sx+6,sy+18,13,4);
    ctx.fillStyle="#d7a77a";ctx.fillRect(sx+8,sy+4,9,9);
    ctx.fillStyle="#49352d";ctx.fillRect(sx+7,sy+2,11,5);
    ctx.fillStyle="#b84f45";ctx.fillRect(sx+6,sy+12,13,8);
    ctx.fillStyle="#e0c77c";ctx.fillRect(sx+8,sy+13,9,2);
    ctx.fillStyle="#d7a77a";ctx.fillRect(sx+4,sy+13,3,5);ctx.fillRect(sx+18,sy+13,3,5);
    ctx.fillStyle="#354b70";ctx.fillRect(sx+8,sy+20,4,3);ctx.fillRect(sx+15,sy+20,4,3);
  }
  function draw(){
    if(!canvas._w) return;
    const w=canvas._w,h=canvas._h;
    ctx.clearRect(0,0,w,h);
    const visibleX=Math.ceil(w/TILE)+2, visibleY=Math.ceil(h/TILE)+2;
    camera.x=clamp(player.x-Math.floor(visibleX/2),0,MAP_W-visibleX);
    camera.y=clamp(player.y-Math.floor(visibleY/2),0,MAP_H-visibleY);
    for(let sy=0;sy<visibleY;sy++) for(let sx=0;sx<visibleX;sx++){
      const mx=camera.x+sx,my=camera.y+sy;
      if(map[my]&&map[my][mx]) drawTile(map[my][mx],sx*TILE,sy*TILE);
    }
    drawPlayer((player.x-camera.x)*TILE,(player.y-camera.y)*TILE);
  }
  const keyMap={ArrowUp:[0,-1],w:[0,-1],W:[0,-1],ArrowDown:[0,1],s:[0,1],S:[0,1],ArrowLeft:[-1,0],a:[-1,0],A:[-1,0],ArrowRight:[1,0],d:[1,0],D:[1,0]};
  window.addEventListener("keydown",e=>{const dir=keyMap[e.key];if(dir){e.preventDefault();move(...dir);}});
  document.querySelectorAll("[data-dir]").forEach(button=>{
    const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
    button.addEventListener("pointerdown",e=>{e.preventDefault();move(...dirs[button.dataset.dir]);});
  });
  window.addEventListener("resize",resize);
  resize();
})();