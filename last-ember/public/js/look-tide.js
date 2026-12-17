// The Drowned Sun. A flooded courtyard, lantern keepers, and a procession of masks.
(function () {
  'use strict';
  const { W, H, CELL, STRUCTS } = GD, hearth = SIM.FIRE;
  const tau = Math.PI * 2, ink = '#081419', gold = '#ffca62', paper = '#fff2cc', red = '#fa4525';
  const images = {}, masks = {}, shrines = {}, keepers = {};
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width:w, height:h });
  const halo = canvas(128, 128);
  const g = halo.getContext('2d'), grad = g.createRadialGradient(64,64,0,64,64,64);
  grad.addColorStop(0,'#ffdc83'); grad.addColorStop(.28,'#ff6b25a0'); grad.addColorStop(1,'#dc350000');
  g.fillStyle = grad; g.fillRect(0,0,128,128);
  function ellipse(c,x,y,w,h,col) {
    c.fillStyle = col; c.beginPath(); c.ellipse(x,y,w,h,0,0,tau); c.fill();
  }
  function line(c,col,width,...points) {
    c.strokeStyle = col; c.lineWidth = width; c.beginPath(); c.moveTo(points[0],points[1]);
    for (let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
    c.stroke();
  }
  function stamp(c,img,x,y,size) {
    if (img) c.drawImage(img,x-size/2,y-size/2,size,size);
    else ellipse(c,x,y,size*.35,size*.35,paper);
  }
  function shine(c,x,y,size,alpha) {
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= alpha;
    stamp(c,halo,x,y,size); c.restore();
  }
  // Keep an intermediate resolution for small moving sprites. Use the same
  // atlas in the build menu and on the field.
  function unpack(img, target, columns=4) {
    const step = img.width/columns;
    for (let i=0;i<columns*columns;i++) {
      const cv = canvas(128,128), ctx = cv.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img,(i%columns)*step+2,Math.floor(i/columns)*step+2,step-4,step-4,0,0,128,128);
      target[i] = cv;
    }
  }
  function ground(r,c) {
    c.fillStyle='#223e3d'; c.fillRect(0,0,W,H);
    if (images.court) {
      // The painted dial is at (49.6%, 46.8%). Anchor it to the actual camp cell.
      const w=W*1.04,h=H*1.08;
      c.drawImage(images.court,hearth.x-w*.496,hearth.y-h*.468,w,h);
      return;
    }
    if (r.tideLoading) return;
    r.tideLoading = true;
    for (const key of ['court','masks','shrine','keepers']) {
      const img = new Image();
      img.onload = () => {
        images[key] = img;
        if (key === 'keepers') unpack(img,keepers,2);
        else if (key !== 'court') unpack(img,key === 'masks' ? masks : shrines);
        if (r.style !== 'tide') return;
        if (key === 'court') { ground(r,r.ground.getContext('2d')); r.bakeGround(); }
        else r.sprites = {};
      };
      img.src = (window.LE_BASE || '') + '/img/tide/' + key + '.webp';
    }
  }

  const faces = {walker:0,runner:1,crawler:2,brute:3,bloater:4,screamer:5,leaper:6,ironhide:7,
    splitter:8,splitling:8,tarborn:9,juggernaut:13,broodmother:8,wyrm:10,gorewyrm:11,
    boss:12,smoker:9,gorefly:11,disruptor:14,colossus:15,gravecaller:12};
  function zombie(r,c,z) {
    if (z.burrowed) return false;
    const a=z.ang || 0, rad=z.r, u=r.time*7+z.id*2.4, air=z.air || 0;
    const insect=z.type==='crawler'||z.type==='broodmother'||z.type==='splitling';
    const accent=z.chill ? '#a8faff' : z.rage || z.gore || z.burn ? red : z.lit ? gold : '#609092';
    c.save(); c.globalAlpha *= z.vis ?? 1; c.translate(z.x,z.y);
    ellipse(c,2,6,rad*1.24,rad*.79,'#020e14a8');
    if (z.champ) {
      c.strokeStyle=gold; c.lineWidth=2; c.beginPath(); c.arc(0,0,rad+5,0,tau); c.stroke();
    }
    c.translate(0,-air*19); c.scale(rad/14,rad/14);
    c.save(); c.rotate(a);
    if (z.type==='wyrmseg'||z.type==='goreseg') {
      for (let i=-1;i<=1;i++) {
        ellipse(c,i*8,0,8,15,ink);
        line(c,z.type==='goreseg'?red:paper,2,i*8+4,-15,i*8-3,0,i*8+4,15);
      }
      c.restore(); c.restore(); return;
    }
    // Jointed forelimbs reach towards the target while the ceremonial face stays upright.
    c.lineCap='round';
    for (const side of [-1,1]) {
      const step=Math.sin(u*1.4)*side*(z.stunImm ? .4 : 4);
      if (z.type==='gorefly') {
        c.save(); c.rotate(side*Math.cos(u*4)*.6);
        ellipse(c,-3,side*18,9,16,'#cbf1e59c'); c.restore();
      }
      for (let j=0;j<(insect?3:1);j++) {
        const x=9-j*9, hand=x+7+step+7*(z.lunge || 0), y=side*(13+j);
        line(c,ink,6,x-10,side*6,x-4,y,hand,y+side*3);
        line(c,accent,1.6,x-10,side*6,x-4,y,hand,y+side*3);
        line(c,paper,1.7,hand,y+side*3,hand+4,y);
      }
      line(c,ink,6,-4,side*4,-16+step,side*8,-23+step,side*(6+Math.sin(u)*4));
    }
    ellipse(c,-2,0,15,14,ink);
    c.restore();
    c.translate(Math.cos(a)*3,Math.sin(a)*3-3+Math.sin(u)*1.6);
    c.rotate(.09*Math.sin(u)+.2*Math.cos(a));
    if (z.burn || z.hitT>0) shine(c,0,0,58,.9);
    const face=masks[faces[z.type]];
    stamp(c,face,0,0,z.type==='boss'?41:32);
    if (z.hitT>0 && face) {
      c.save(); c.globalCompositeOperation='lighter'; stamp(c,face,0,0,32); c.restore();
    }
    if (z.chill || z.stunImm) line(c,'#92faff',2,-15,-6,-20,0,-14,3,-18,11);
    if (z.lit) line(c,gold,1.8,-6,-17,0,-20,6,-17);
    if (z.type==='smoker') ellipse(c,0,9,15,6,'#82969ee0');
    if (z.type==='gravecaller') line(c,'#ea8cf5',3,-17,12,0,17,17,12);
    c.restore();
  }

  const gunColors={arc:'#78ffff',cryo:'#acdeff',rail:'#ea92ff',flamer:'#ff5626',shotgun:'#fd9761',
    sniper:paper,smg:'#88ffab',rifle:'#90baff',saw:'#fb792a',launcher:'#bbdb49',minigun:gold};
  function barrel(c,gun,flash) {
    const length=gun==='sniper'||gun==='rail'?32:gun==='shotgun'?20:25;
    const color=gunColors[gun] || paper;
    c.save(); if (flash) c.translate(-3,0);
    c.fillStyle=ink; c.fillRect(-6,-7,length+7,14);
    c.fillStyle='#556466'; c.fillRect(0,-5,length,9);
    c.fillStyle=color; c.fillRect(-2,-5,length,2);
    c.fillStyle=ink; c.fillRect(length-5,-7,6,14);
    if (gun==='minigun'||gun==='shotgun') line(c,ink,2,6,0,length,0);
    if (gun==='saw') ellipse(c,length,0,7,7,color);
    c.fillStyle=gold; c.fillRect(4,-7,3,14);
    if (flash) shine(c,length+5,0,56,.95);
    c.restore();
  }
  function player(r,c,p) {
    const t=r.time*11, stride=p.moving?Math.sin(t)*6:0;
    c.save(); c.translate(p.x,p.y);
    ellipse(c,1,6,21,15,'#011418aa');
    if (p.down) {c.rotate(1.12); c.globalAlpha=.65;}
    else c.rotate(p.aim || 0);
    c.lineCap='round';
    for (const side of [-1,1]) {
      line(c,ink,8,0,side*6,-11+stride*side,side*8);
      const bend=Math.sin(t*.55+side)*5;
      line(c,p.color,4,-7,2,-23,bend,-36+side*4,bend+side*5);
    }
    c.strokeStyle=p.color;c.lineWidth=2.5;
    c.beginPath();c.arc(0,0,21,.65,tau-.65);c.stroke();
    const style=Math.max(0,GD.PLAYER_COLORS.indexOf(p.color))%4;
    stamp(c,keepers[style],p.flash>0?-6:-3,0,55);
    if (!p.down) {
      line(c,p.color,3,29,-5,34,0,29,5);
      if (p.flash>0) shine(c,27,0,58,.94);
    }
    if (p.hurtT>.2) shine(c,0,0,55,1);
    c.restore();
  }

  const tiles={wood:0,steel:1,bunker:2,gate:3,lamp:4,tesla:5,phoenix:6,gravity:7,
    lure:8,medic:9,ward:10,camp:11,torch:11,turret:12,spikes:13,leviathan:14,sunlance:15,
    cannon:12,napalm:12,hellmouth:14,fence:1,sandbag:2};
  function sprite(r,id) {
    const cv=canvas(100,100), c=cv.getContext('2d');
    c.translate(50,50);
    const i=id.startsWith('gt_')?12:tiles[id];
    if (i!==undefined) {
      const w=id==='torch'?57:100;
      if(id==='sandbag') c.scale(1,.6);
      stamp(c,shrines[i],0,0,w);
      if(id==='fence') line(c,'#71ffff',7,-46,0,-15,-13,-4,14,41,-8);
    } else if (id==='trail'||id==='mud') {
      for(let j=0;j<12;j++) ellipse(c,Math.sin(j*7)*31,Math.cos(j*4)*30,15,11,id==='trail'?'#b22419cc':'#2f1d14b0');
    } else if (id==='husk') stamp(c,masks[9],0,0,85);
    else if(id==='wire') {
      for(let j=-1;j<=1;j++) {
        c.beginPath();c.ellipse(j*22,0,22,36,.38,0,tau);c.strokeStyle=paper;c.lineWidth=4;c.stroke();
      }
    } else {
      ellipse(c,0,0,36,36,ink); ellipse(c,0,0,27,27,id==='mine'?red:paper);
      ellipse(c,0,0,19,19,ink);
      for(let j=0;j<8;j++) {c.rotate(tau/8); line(c,gold,4,0,40,0,id==='mine'?30:12);}
    }
    return cv;
  }
  function struct(r,c,s,alpha,noBase) {
    const d=STRUCTS[s.id],x=s.x,y=s.y, live=alpha===undefined;
    c.save(); c.globalAlpha=alpha??1;
    if (live && d.aimed && (s.aiming||s.face!==undefined)) {
      r.drawArc(c,x,y,s.aiming?s.ang:s.face,d,s.aiming ? .95 : r.showOwners ? .4 : .13);
    }
    c.translate(x,y);
    if (d.block && !noBase) ellipse(c,1,9,22,14,'#001215a6');
    const size=d.aimed||s.id==='phoenix'?53:d.block?44:37;
    if (!noBase) stamp(c,r.sprite(s.id),0,0,size);
    if (d.gun||['turret','leviathan','hellmouth','cannon','napalm'].includes(s.id)) {
      c.save(); c.rotate(s.ang || 0);
      barrel(c,d.gun || (s.id==='hellmouth'||s.id==='napalm'?'flamer':'rifle'),s.flash>0);
      ellipse(c,0,0,9,9,ink); ellipse(c,0,0,6,6,gunColors[d.gun]||gold); c.restore();
    }
    if (live) {
      if (s.id==='medic'||s.id==='gravity'||(s.id==='ward'&&r.showOwners)) {
        c.strokeStyle=s.id==='gravity'?'#d59cff80':'#aaffb580'; c.lineWidth=1.5;
        c.setLineDash([4,10]); c.lineDashOffset=r.time*20;
        c.beginPath();c.arc(0,0,s.id==='ward'?d.wardR*CELL:d.range,0,tau);c.stroke();c.setLineDash([]);
      }
      if (s.chargeK>0) {
        c.lineWidth=3;c.strokeStyle=gold;c.beginPath();c.arc(0,0,23,-Math.PI/2,tau*s.chargeK-Math.PI/2);c.stroke();
      }
      if (s.aiming) {c.font='600 18px Barlow';c.textAlign='center';c.fillStyle=paper;c.fillText('Aim and click to lock',0,-35);}
      if (s.hitT>0) shine(c,0,0,56,.75);
      if (r.showOwners) {
        c.fillStyle=r.ownerColor(s.owner); c.fillRect(-18,15,8,3);
        if (d.gun) {
          c.font='600 11px Barlow'; c.textAlign='center'; c.fillStyle=ink;c.fillRect(-18,-23,36,12);
          c.fillStyle=paper;c.fillText(d.gun.toUpperCase(),0,-13,34);
        }
      }
    }
    c.restore(); return true;
  }

  // A floating votive lantern above the sun dial. Its light breaks up on wet stone.
  function beacon(r,c) {
    c.save(); c.translate(hearth.x,hearth.y);
    ellipse(c,0,5,40,32,'#071012cc');
    for(let i=0;i<12;i++) {
      c.rotate(tau/12);
      c.fillStyle=i%2?gold:red; c.fillRect(-2,29,4,9);
      line(c,ink,6,0,20,0,27);
    }
    stamp(c,shrines[15],0,0,59);
    c.restore();
  }
  function flames(r,c,k) {
    if (!k) return;
    const t=r.time;
    c.save(); c.globalAlpha=1; c.translate(hearth.x,hearth.y-14+Math.sin(t*2)*3);
    c.globalCompositeOperation='source-over';
    c.scale(.65+.35*k,.65+.35*k);
    shine(c,0,0,175,k*.7);
    ellipse(c,0,0,21,27,ink); ellipse(c,0,0,18,25,red);
    ellipse(c,0,0,15,23,gold); ellipse(c,0,0,11,20,paper);
    for(let j=-2;j<=2;j++) line(c,'#a441205e',1,-16,j*7,16,j*7);
    for(const side of [-1,1]){
      line(c,ink,6,-12,side*24,12,side*24);
      line(c,gold,2,-10,side*24,10,side*24);
    }
    ellipse(c,0,0,7,7,red); shine(c,0,0,60,.42);
    c.restore();
  }
  function under(r,c,sim) {
    const t=r.time;
    c.save();
    // Wind on the tidal pools, then moving reflected light below the lantern.
    for(let i=0;i<48;i++){
      const age=(t*.55+i*.618)%1;
      const x=i%2 ? 42+(i*137)%155 : W-42-(i*131)%155, y=(i*337)%H;
      c.strokeStyle='#abe1da'; c.lineWidth=1.5; c.globalAlpha=.36*(1-age);
      c.beginPath(); c.ellipse(x,y,age*37,age*17,0,0,tau);c.stroke();
    }
    c.translate(hearth.x,hearth.y); c.globalCompositeOperation='lighter';
    if (sim.phase==='night') {
      const left=sim.queue.length+sim.zombies.length;
      const cleared=Math.max(0,1-left/Math.max(1,sim.totalThisNight));
      c.save();
      c.rotate(-Math.PI/2);
      for (let i=0;i<32;i++) {
        const lit=i/32<cleared;
        c.globalAlpha=lit ? .78 : .21;
        c.lineWidth=lit ? 4 : 2;
        c.strokeStyle=lit ? gold : red;
        c.beginPath(); c.arc(0,0,146,.018,tau/32-.018); c.stroke();
        if (i%4===0) line(c,paper,2,139,0,154,0);
        c.rotate(tau/32);
      }
      c.rotate(tau*cleared);
      c.globalAlpha=1;
      shine(c,146,0,49,.95);
      ellipse(c,146,0,5,5,paper);
      c.restore();
    }
    if (sim.fireHp>0) for(let i=0;i<37;i++){
      c.globalAlpha=(1-i/37)*(.34+.18*Math.sin(i*57+t*4));
      const x=14*Math.sin(t*2+i*12), y=28+i*4, w=7+13*Math.cos(i+t);
      line(c,i%3?red:gold,2,x-w,y,x+w,y);
    }
    c.restore();
  }
  function over(r,c,sim) {
    const t=r.time, k=r.nightK;
    const fc=sim.phase==='night' && sim.forecast;
    c.save();
    if (!(fc && fc.dark)) {
      c.globalCompositeOperation='lighter';
      // Long banks of cold sea mist on regular nights, red surf on blood moons.
      for(const side of [-1,1]) {
        const x=W/2+side*(W*.48+Math.sin(t*.25)*60);
        const fog=c.createRadialGradient(x,H*.5,0,x,H*.5,610);
        fog.addColorStop(0,fc && fc.blood?'#a3221c':'#12727a');fog.addColorStop(1,'#021d2400');
        c.globalAlpha=.08+.45*k;c.fillStyle=fog;c.fillRect(x-610,0,1220,H);
      }
      c.globalAlpha=1;
    }
    if(sim.fireHp>0) shine(c,hearth.x,hearth.y,480,.22+.44*k+.05*Math.sin(t*8));
    for(const s of sim.structs) {
      if(s.id==='lamp'||s.id==='torch'||s.id==='phoenix') shine(c,s.x,s.y-5,117,.44);
    }
    c.globalCompositeOperation='source-over';
    for(let i=0;i<66;i++) {
      const x=((i*227+W-(t*53)%W)+Math.sin(i+t)*15+W)%W;
      const y=(i*113+t*(22+i%11))%H;
      c.globalAlpha=.68-.27*k; c.save();c.translate(x,y);c.rotate(t*1.4+i);
      ellipse(c,0,0,3+i%4,1.7,i%6?red:paper);c.restore();
    }
    c.restore();
  }

  // Vanquished spirits leave a broken porcelain mask and a few flecks of ink.
  function body(r,c,e,size,torn) {
    const mask=masks[faces[e.ztype]];
    if (!mask) return;
    c.globalAlpha=r.gore===1 ? .22 : .45;
    for (const side of [-1,1]) {
      c.save(); c.translate(side*(torn?size*.53:2),0); c.rotate(side*.22);
      c.beginPath(); c.moveTo(0,-size); c.lineTo(size*side,-size);
      c.lineTo(size*side,size); c.lineTo(0,size); c.lineTo(-size*.18,0);
      c.lineTo(size*.17,-size*.25); c.closePath(); c.clip();
      stamp(c,mask,0,0,size*1.75); c.restore();
    }
  }
  function splat(r,c,x,y,rad,bile,alpha,angle) {
    c.save(); c.translate(x,y); c.rotate(angle??x);
    c.globalAlpha=alpha*.85; ellipse(c,0,0,rad,rad*.61,ink);
    for (let i=0;i<5;i++) {
      c.rotate(1.27); ellipse(c,rad*(.8+i*.18),0,rad*.29,rad*.08,bile?'#81a748':'#ba311d');
    }
    c.restore();
  }

  function brush(c,y,h,w) {
    c.save(); c.translate(W/2,y);
    c.fillStyle='#06191aeb'; c.beginPath();c.moveTo(-w,0);c.lineTo(w,0);
    c.lineTo(w-40,h*.26);c.lineTo(w-9,h*.2);c.lineTo(w-74,h*.82);
    c.lineTo(w-38,h*.8);c.lineTo(w-82,h);c.lineTo(-w+42,h);
    c.lineTo(-w+19,h*.81);c.lineTo(-w+49,h*.83);c.closePath();c.fill();
    line(c,red,3,-w+27,h,w-65,h-3);c.restore();
  }
  Renderer.LOOKS = Renderer.LOOKS || {};
  Renderer.LOOKS.tide = {
    ground,sprite,struct,player,zombie,under,over,body,splat,hearth:beacon,flames,ownCamp:true,
    detailWidth:940,titleFont:'400 PXpx Brush, cursive',hudFont:'Barlow, sans-serif',eye:'#ff6838',
    blood:['#a0231b','#c3311e','#771f16','#d4391a'],bloodMul:.7,
    statusFrame(c,sim) {
      if(sim.phase==='night') brush(c,0,100,285);
      if(sim.phase==='day') brush(c,0,113,470);
    },
    bannerFrame(c,h,color,alpha,r,sim) {
      const night=sim.phase==='night', x=W/2, y=300+h/2;
      c.save();
      const slide=55*(1-alpha);
      const face=night ? faces[sim.forecast?.featured] ?? 0 : 15;
      // A pair of seals close in on the announcement as it appears.
      brush(c,300,h,735);
      for(const side of [-1,1]) {
        c.save(); c.translate(x+side*(573+slide),y);
        ellipse(c,0,0,83,83,ink);ellipse(c,0,0,78,78,night?red:gold);
        c.rotate(side*.17);
        stamp(c,night?masks[face]:shrines[15],0,0,149);
        c.restore();
      }
      c.restore();
    },
    nameplate(c,p) {
      c.font='600 18px Barlow, sans-serif';
      const w=c.measureText(p.name).width+12;
      c.fillStyle=ink;c.fillRect(p.x-w/2,p.y-45,w,21);
    }
  };
})();
