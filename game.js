(() => {
  "use strict";
  const canvas=document.getElementById("game"),ctx=canvas.getContext("2d");
  const coords=document.getElementById("coords"),hint=document.getElementById("hint");
  const WORLD=160;
  let tile=32,viewW=0,viewH=0,dpr=1,cameraX=0,cameraY=0;
  const player={x:80,y:80,walk:0,dir:0};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const hash=(x,y)=>{let n=(x*374761393+y*668265263)|0;n=(n^(n>>>13))*1274126177;return ((n^(n>>>16))>>>0)/4294967295;};
  const ellipse=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<1;
  const structures=[];
  function makeWorld(){
    const m=Array.from({length:WORLD},(_,y)=>Array.from({length:WORLD},(_,x)=>{
      const r=hash(x,y);
      let t=r>.84?"grass2":"grass";
      if(r>.985)t="flower";
      // Broad lake and a winding river in the eastern wilderness.
      if(ellipse(x,y,119,39,15,10))t="water";
      const riverX=111+Math.round(Math.sin(y*.075)*9)+Math.round(Math.sin(y*.021)*12);
      if(y>5&&y<151&&Math.abs(x-riverX)<=1)t="water";
      if(Math.abs(x-riverX)===2&&y>5&&y<151&&t!=="water")t="sand";
      // Woodland clearings and dense tree clusters.
      const forest=((x-30)**2/520+(y-37)**2/700<1)||((x-125)**2/620+(y-116)**2/500<1)||((x-54)**2/300+(y-126)**2/380<1);
      if(forest&&r>.22&&t!=="water")t="tree";
      // Paths lead from the starting village toward the lake and old ruins.
      const mainPath=Math.abs(y-(80+Math.round(Math.sin(x*.035)*5)))<=1;
      const northPath=Math.abs(x-(80+Math.round(Math.sin(y*.04)*4)))<=1&&y<80;
      if((mainPath||northPath)&&t!=="water")t="path";
      // Small stone ruins in the far south-west.
      if(x>=22&&x<=31&&y>=104&&y<=112&&(x===22||x===31||y===104||y===112))t="stone";
      return t;
    }));
    // A tiny settlement around the spawn, with three distinct buildings.
    const buildings=[{x:70,y:72,w:7,h:6,roof:"#765044"},{x:91,y:72,w:8,h:7,roof:"#8b6044"},{x:72,y:91,w:8,h:6,roof:"#596b58"}];
    for(const b of buildings){
      structures.push(b);
      for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)m[y][x]=(x===b.x||x===b.x+b.w-1||y===b.y||y===b.y+b.h-1)?"wall":"floor";
      m[b.y+b.h-1][b.x+Math.floor(b.w/2)]="door";
    }
    // A well in the village square.
    m[84][84]="well";m[84][85]="well";
    return m;
  }
  const map=makeWorld();
  const blocked=new Set(["water","tree","stone","wall","well"]);
  function resize(){
    const r=canvas.getBoundingClientRect();viewW=Math.max(1,r.width);viewH=Math.max(1,r.height);
    dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(viewW*dpr);canvas.height=Math.round(viewH*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    tile=clamp(Math.floor(Math.min(viewW/15,viewH/9)),22,38);
    draw();
  }
  function move(dx,dy){
    const nx=player.x+dx,ny=player.y+dy;
    if(nx<1||ny<1||nx>=WORLD-1||ny>=WORLD-1||blocked.has(map[ny][nx]))return;
    player.x=nx;player.y=ny;player.walk++;player.dir=dx===1?1:dx===-1?2:dy===-1?3:0;
    coords.textContent=`X: ${nx} · Y: ${ny}`;draw();
  }
  function tileDraw(type,sx,sy,wx,wy){
    const s=tile,r=hash(wx,wy);
    const colors={grass:"#527b43",grass2:"#5d884a",path:"#b59a69",water:"#315f70",sand:"#b7a06c",tree:"#315a39",stone:"#777d78",flower:"#527b43",wall:"#80634a",floor:"#9a805e",door:"#60432f",well:"#697d80"};
    ctx.fillStyle=colors[type]||colors.grass;ctx.fillRect(sx,sy,s+1,s+1);
    if(type==="grass"||type==="grass2"){
      ctx.fillStyle=type==="grass"?"#719653":"#83a35c";
      if(r>.42)ctx.fillRect(sx+s*.2,sy+s*.58,Math.max(2,s*.07),Math.max(3,s*.13));
      if(r>.76)ctx.fillRect(sx+s*.72,sy+s*.25,Math.max(2,s*.06),Math.max(3,s*.12));
      if(r<.08){ctx.fillStyle="#3f6a39";ctx.fillRect(sx+s*.45,sy+s*.35,2,2);}
    }else if(type==="path"||type==="sand"){
      ctx.fillStyle="#d0b47c";ctx.fillRect(sx+s*.18,sy+s*.25,s*.12,2);ctx.fillRect(sx+s*.67,sy+s*.7,s*.1,2);
      ctx.fillStyle="#927b55";ctx.fillRect(sx+s*.43,sy+s*.12,2,2);
    }else if(type==="water"){
      ctx.fillStyle="#477f88";ctx.fillRect(sx+s*.18,sy+s*.25,s*.28,2);ctx.fillRect(sx+s*.58,sy+s*.68,s*.22,2);
      ctx.fillStyle="#8ab0a0";ctx.fillRect(sx+s*.25,sy+s*.22,s*.12,2);
    }else if(type==="tree"){
      ctx.fillStyle="#68482f";ctx.fillRect(sx+s*.4,sy+s*.48,s*.22,s*.46);
      ctx.fillStyle="#203f2b";ctx.fillRect(sx+s*.12,sy+s*.17,s*.75,s*.55);
      ctx.fillStyle="#376b3e";ctx.fillRect(sx+s*.2,sy+s*.05,s*.62,s*.55);
      ctx.fillStyle="#56874a";ctx.fillRect(sx+s*.27,sy+s*.14,s*.22,s*.16);
      ctx.fillStyle="#79a65a";ctx.fillRect(sx+s*.31,sy+s*.18,s*.1,s*.08);
      ctx.fillStyle="#2b5535";ctx.fillRect(sx+s*.12,sy+s*.55,s*.72,s*.12);
    }else if(type==="stone"){
      ctx.fillStyle="#a5a596";ctx.fillRect(sx+s*.1,sy+s*.12,s*.8,s*.76);
      ctx.fillStyle="#666f68";ctx.fillRect(sx+s*.1,sy+s*.72,s*.8,s*.14);
      ctx.fillStyle="#c5c2ad";ctx.fillRect(sx+s*.2,sy+s*.18,s*.25,s*.1);
    }else if(type==="wall"){
      ctx.fillStyle="#a18a6a";ctx.fillRect(sx+2,sy+2,s-4,s-4);
      ctx.fillStyle="#594b3b";ctx.fillRect(sx+2,sy+s*.72,s-4,s*.1);
      ctx.fillStyle="#c1a17b";ctx.fillRect(sx+s*.12,sy+s*.2,s*.28,2);
    }else if(type==="floor"){
      ctx.fillStyle="#b99a70";ctx.fillRect(sx+2,sy+2,s-4,s-4);
      ctx.strokeStyle="#755c43";ctx.strokeRect(sx+s*.12,sy+s*.12,s*.76,s*.76);
    }else if(type==="door"){
      ctx.fillStyle="#563c2c";ctx.fillRect(sx+s*.25,sy+s*.12,s*.5,s*.88);
      ctx.fillStyle="#d9b76f";ctx.fillRect(sx+s*.64,sy+s*.56,2,2);
    }else if(type==="well"){
      ctx.fillStyle="#a6a28c";ctx.fillRect(sx+s*.12,sy+s*.2,s*.76,s*.65);
      ctx.fillStyle="#315f70";ctx.fillRect(sx+s*.25,sy+s*.32,s*.5,s*.38);
      ctx.fillStyle="#d0c49e";ctx.fillRect(sx+s*.08,sy+s*.12,s*.84,s*.12);
    }else if(type==="flower"){
      ctx.fillStyle="#e7cb79";ctx.fillRect(sx+s*.45,sy+s*.42,4,4);ctx.fillStyle="#f4e7b5";ctx.fillRect(sx+s*.33,sy+s*.42,3,3);ctx.fillRect(sx+s*.56,sy+s*.42,3,3);
    }
    ctx.strokeStyle="#203a2b22";ctx.strokeRect(sx,sy,s,s);
  }
  function drawPlayer(sx,sy){
    const s=tile, bob=player.walk%2?1:0;
    ctx.fillStyle="#17221d99";ctx.fillRect(sx+s*.2,sy+s*.82,s*.62,s*.12);
    // Shadow, boots, tunic, face and hair.
    ctx.fillStyle="#26384b";ctx.fillRect(sx+s*.31,sy+s*.68+bob,s*.16,s*.2);ctx.fillRect(sx+s*.54,sy+s*.68+bob,s*.16,s*.2);
    ctx.fillStyle="#b64e43";ctx.fillRect(sx+s*.25,sy+s*.38+bob,s*.5,s*.36);
    ctx.fillStyle="#e0c17a";ctx.fillRect(sx+s*.32,sy+s*.44+bob,s*.36,s*.07);
    ctx.fillStyle="#d9a77e";ctx.fillRect(sx+s*.34,sy+s*.15+bob,s*.34,s*.27);
    ctx.fillStyle="#49352d";ctx.fillRect(sx+s*.29,sy+s*.12+bob,s*.43,s*.13);ctx.fillRect(sx+s*.25,sy+s*.2+bob,s*.12,s*.12);
    ctx.fillStyle="#29251f";ctx.fillRect(sx+s*.56,sy+s*.27+bob,2,2);
  }
  function draw(){
    if(!viewW||!viewH)return;
    ctx.clearRect(0,0,viewW,viewH);
    const cols=Math.ceil(viewW/tile)+2,rows=Math.ceil(viewH/tile)+2;
    cameraX=clamp(player.x-Math.floor(cols/2),0,WORLD-cols);
    cameraY=clamp(player.y-Math.floor(rows/2),0,WORLD-rows);
    const offX=Math.floor((viewW-(Math.min(cols,WORLD)*tile))/2);
    for(let sy=0;sy<rows;sy++)for(let sx=0;sx<cols;sx++){
      const wx=cameraX+sx,wy=cameraY+sy,tx=offX+sx*tile,ty=sy*tile;
      if(map[wy]&&map[wy][wx])tileDraw(map[wy][wx],tx,ty,wx,wy);
    }
    drawPlayer(offX+(player.x-cameraX)*tile,((player.y-cameraY)*tile));
    // Soft edge shade adds depth without hiding the playfield.
    const g=ctx.createLinearGradient(0,0,0,viewH);g.addColorStop(0,"#07110d18");g.addColorStop(.75,"#07110d00");g.addColorStop(1,"#07110d35");ctx.fillStyle=g;ctx.fillRect(0,0,viewW,viewH);
  }
  const keyMap={ArrowUp:[0,-1],w:[0,-1],W:[0,-1],ArrowDown:[0,1],s:[0,1],S:[0,1],ArrowLeft:[-1,0],a:[-1,0],A:[-1,0],ArrowRight:[1,0],d:[1,0],D:[1,0]};
  let repeat=null;
  function stop(){if(repeat){clearInterval(repeat);repeat=null;}document.querySelectorAll(".dpad button").forEach(b=>b.classList.remove("pressed"));}
  function start(button,dir){stop();button.classList.add("pressed");move(...dir);repeat=setInterval(()=>move(...dir),145);}
  window.addEventListener("keydown",e=>{const d=keyMap[e.key];if(d){e.preventDefault();if(!e.repeat)move(...d);}});
  window.addEventListener("keyup",()=>{});
  window.addEventListener("blur",stop);
  document.querySelectorAll("[data-dir]").forEach(b=>{
    const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},dir=dirs[b.dataset.dir];
    b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture(e.pointerId);start(b,dir);});
    b.addEventListener("pointerup",stop);b.addEventListener("pointercancel",stop);b.addEventListener("lostpointercapture",stop);
  });
  window.addEventListener("resize",resize);window.addEventListener("orientationchange",()=>setTimeout(resize,120));
  resize();
})();