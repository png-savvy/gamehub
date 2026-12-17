// Whiteout — frozen production deck. No simulation or network state lives here.
(function () {
  'use strict';
  const { W, H, CELL, STRUCTS } = GD, fire = SIM.FIRE, TAU = Math.PI * 2;
  const random = (lo, hi) => lo + Math.random() * (hi - lo);
  const surface = (size) => Object.assign(document.createElement('canvas'), { width:size, height:size });
  const frames = { crew:[], infected:[], rig:[] };
  const shadows = new WeakMap();
  const cold = '#93e7ff', hot = '#ffad48', steel = '#728ba0';
  const tint = { arc:cold, cryo:'#30dcff', rail:'#c7acff', flamer:'#ff5524', shotgun:'#ff9860',
    smg:'#95ff91', rifle:'#86b7ff', sniper:'#fff', minigun:hot, saw:'#ff8938', launcher:'#c4d560' };
  const types = { walker:0, runner:1, crawler:2, brute:3, bloater:4, screamer:5, leaper:6, ironhide:7,
    splitter:8, splitling:8, tarborn:9, juggernaut:10, broodmother:11, boss:12, smoker:13, disruptor:14,
    wyrm:15, gorewyrm:15, colossus:12, gravecaller:5, gorefly:11 };
  const prefab = { wood:0, steel:1, bunker:2, gate:3, sandbag:4, wire:5, spikes:6, beartrap:7,
    lamp:8, medic:9, lure:10, camp:11, torch:11, tesla:13, fence:3, ward:10, phoenix:11,
    sunlance:13, gravity:12, mine:12, cannon:12, napalm:12, leviathan:12, hellmouth:12, turret:12 };
  const gunMount = (id) => id === 'turret' || id.startsWith('gt_') ||
    id === 'leviathan' || id === 'hellmouth' || id === 'cannon' || id === 'napalm';
  function oval(c,x,y,w,h,color,angle=0) {
    c.fillStyle=color; c.beginPath(); c.ellipse(x,y,w,h,angle,0,TAU); c.fill();
  }
  function draw(c,img,x,y,w,h=w) {
    if (img) c.drawImage(img,x-w/2,y-h/2,w,h);
  }
  function glowMap(rgb) {
    const cv=surface(128), c=cv.getContext('2d'), g=c.createRadialGradient(64,64,0,64,64,64);
    for (const [at,a] of [[0,1],[.15,.57],[.45,.18],[1,0]]) g.addColorStop(at,'rgba('+rgb+','+a+')');
    c.fillStyle=g; c.fillRect(0,0,128,128); return cv;
  }
  const flare=glowMap('255,46,22'), sodium=glowMap('255,136,50'), ice=glowMap('95,193,255');
  function shade(c,img,x,y,w,h=w) {
    let shadow=shadows.get(img);
    if (!shadow) {
      shadow=surface(80);
      const s=shadow.getContext('2d');
      s.drawImage(img,0,0,80,80); s.globalCompositeOperation='source-in';
      s.fillStyle='#010711be'; s.fillRect(0,0,80,80); shadows.set(img,shadow);
    }
    draw(c,shadow,x,y,w,h);
  }
  // Decode to fixed resolution once. Individual draws never sample adjacent atlas cells.
  const sheets = {};
  function load(r,key) {
    if (!sheets[key]) sheets[key]=new Promise((done) => {
      const image=new Image();
      image.onload=() => {
        if (key!=='deck') {
          const n=key==='crew'?2:4, step=image.width/n;
          for(let i=0;i<n*n;i++) {
            const cv=surface(144), c=cv.getContext('2d');
            c.imageSmoothingQuality='high';
            c.drawImage(image,i%n*step+3,Math.floor(i/n)*step+3,step-6,step-6,0,0,144,144);
            frames[key].push(cv);
          }
        }
        done(image);
      };
      image.onerror=()=>{delete sheets[key]; done(null);};
      image.src=(window.LE_BASE||'')+'/img/whiteout/'+key+'.webp';
    });
    sheets[key].then((img)=>{
      if (!img || r.style!=='whiteout') return;
      if (key==='deck') {
        r.ground.getContext('2d').drawImage(img,0,0,W,H);
        r.bakeGround();
      } else r.sprites={};
    });
  }
  function ground(r,c) {
    c.fillStyle='#203039'; c.fillRect(0,0,W,H);
    for(const key of ['deck','infected','crew','rig']) load(r,key);
  }
  function player(r,c,p) {
    const actor=frames.crew[Math.max(0,GD.PLAYER_COLORS.indexOf(p.color))%4];
    c.save(); c.translate(p.x,p.y);
    if(p.down) {
      c.rotate(1.45); c.globalAlpha=.68;
      if (actor) draw(c,actor,0,0,54,46);
      else oval(c,0,0,17,12,p.color);
      c.restore(); return;
    }
    const stride=p.moving?Math.sin(r.time*15):0;
    c.strokeStyle=p.color; c.lineWidth=2.8;
    c.rotate(p.aim || 0);
    c.beginPath(); c.arc(0,0,21,.52,TAU-.52); c.stroke();
    for(const side of [-1,1]) oval(c,-9+side*stride*9,side*8,9,5,'#091018');
    if(actor) {
      shade(c,actor,-3,5,58);
      draw(c,actor,-1-(p.flash>0?3:0),stride*1.4,57);
      if(p.hurtT>.2) { c.globalCompositeOperation='lighter'; draw(c,flare,0,0,56); }
    } else oval(c,0,0,15,15,p.color);
    c.fillStyle=p.color; c.beginPath(); c.moveTo(36,0); c.lineTo(28,-4); c.lineTo(28,4); c.fill();
    c.restore();
  }
  function zombie(r,c,z) {
    if (z.burrowed) return false;
    const rad=z.r, air=z.air || 0, img=frames.infected[types[z.type]];
    const phase=r.time*(z.type==='runner'?16:9)+z.id*2.1;
    c.save(); c.globalAlpha*=z.vis??1; c.translate(z.x,z.y); c.rotate(z.ang || 0);
    if (z.type==='wyrmseg'||z.type==='goreseg') {
      for(let i=-1;i<=1;i++) {
        oval(c,i*rad*.45,0,rad*.55,rad,'#21141b');
        oval(c,i*rad*.45+2,0,rad*.36,rad*.93,z.type==='goreseg'?'#852322':'#b6ae98');
      }
      c.restore(); return;
    }
    if(!img) { c.restore(); return false; }
    const w=rad*(z.type==='gorefly'?4:3.06);
    shade(c,img,2+air*9,4+air*10,w,w*.91);
    const step=Math.sin(phase);
    if (!air && z.type!=='crawler') {
      for (const side of [-1,1]) oval(c,-rad*(.93+side*.4*step),side*rad*.49,rad*.6,rad*.24,'#101722');
    }
    if (z.champ || z.lit || z.rage) {
      c.strokeStyle=z.champ?hot:z.rage?'#ff3118':'#ffed9bba'; c.lineWidth=z.champ?2.5:1.3;
      c.beginPath(); c.arc(0,0,rad+5,.58,TAU-.58); c.stroke();
    }
    c.rotate(step*.085);
    if (z.type==='gorefly') {
      for(const side of [-1,1]) oval(c,0,side*rad*1.2,rad*1.35,rad*.54,'#bcd8e4a8',side*Math.sin(phase*3));
    }
    const x=(z.lunge||0)*rad*.38, y=-air*13;
    draw(c,img,x,y,w);
    if (r.gore===2 && z.hp < z.maxhp*.6) {
      oval(c,x-rad*.5,y+rad*.44,rad*.45,rad*.19,'#660405bd',.7);
      oval(c,x-rad*.43,y+rad*.36,rad*.21,rad*.095,'#d12122cf',.7);
    }
    c.globalCompositeOperation='lighter';
    if(z.hitT>0) {c.globalAlpha*=.65;draw(c,img,x,y,w);}
    if(z.chill || z.stunImm) draw(c,ice,x,y,w*1.3);
    if(z.burn) draw(c,sodium,x,y,w*(1.2+.18*step));
    if(z.type==='colossus'||z.type==='gravecaller') {
      c.strokeStyle=z.type==='colossus'?'#df7535':'#ce9dff'; c.lineWidth=rad*.1;
      c.beginPath(); c.arc(0,0,rad*1.15,1.8,4.48); c.stroke();
    }
    c.restore();
  }

  function sprite(r,id) {
    if (!frames.rig.length) return null;
    const cv=surface(96), c=cv.getContext('2d');
    c.translate(48,48);
    const key=id.startsWith('gt_')?12:prefab[id];
    if (key!==undefined) {
      const w=id==='torch'?54:id==='mine'?62:96;
      draw(c,frames.rig[key],0,0,w);
      if(id==='mine'||id==='gravity') {
        draw(c,id==='mine'?flare:ice,0,0,w);
        oval(c,0,0,5,5,'white');
      }
      if(id==='ward') {
        c.fillStyle='#0b0c10';c.fillRect(-23,-21,46,42);
        c.strokeStyle='#fcca43'; c.lineWidth=6;
        c.beginPath(); c.moveTo(-16,-13); c.lineTo(16,13); c.moveTo(-16,13); c.lineTo(16,-13); c.stroke();
      }
      if(id==='fence') {
        for(let i=-1;i<=1;i++) {c.fillStyle=cold;c.fillRect(-43,i*14,86,3);}
      }
    } else if(id==='husk') draw(c,frames.infected[15],0,0,84);
    else {
      for(let i=0;i<23;i++) oval(c,Math.cos(i*3.8)*32,Math.sin(i*7)*30,12,8,id==='trail'?'#841420b8':'#392d259e',i);
    }
    return cv;
  }
  function struct(r,c,s,alpha,noBase) {
    if (!frames.rig.length) return false;
    const d=STRUCTS[s.id], live=alpha===undefined, gun=d.gun;
    c.save(); c.globalAlpha=alpha??1;
    if(live && d.aimed && (s.aiming || s.face!==undefined))
      r.drawArc(c,s.x,s.y,s.aiming?s.ang:s.face,d,s.aiming ? .95 : r.showOwners ? .45 : .14);
    c.translate(s.x,s.y);
    if(!noBase) {
      const base=r.sprite(s.id);
      if(d.block) shade(c,base,3,5,43);
      draw(c,base,0,0,42);
    }
    if(gunMount(s.id)) {
      const heavy=d.aimed || ['minigun','launcher','shotgun','saw'].includes(gun) || ['napalm','cannon'].includes(s.id);
      c.save(); c.rotate(s.ang||0);
      const length=d.aimed?64:gun==='sniper'||gun==='rail'?55:46;
      draw(c,frames.rig[heavy?15:14],6-(s.flash>0?3:0),0,length,length*.86);
      c.fillStyle=tint[gun]||hot;c.fillRect(-10,-4,4,8);
      if(s.flash>0){ c.globalCompositeOperation='lighter';draw(c,gun==='cryo'||gun==='arc'?ice:sodium,26,0,88); }
      c.restore();
    }
    if(live) {
      if (s.id==='medic'||s.id==='gravity'||(r.showOwners&&s.id==='ward')) {
        c.strokeStyle=s.id==='medic'?'#9bec9877':'#86ccff70'; c.lineWidth=1.4;
        c.setLineDash([6,9]); c.beginPath();c.arc(0,0,s.id==='ward'?d.wardR*CELL:d.range,0,TAU);c.stroke();c.setLineDash([]);
      }
      if(s.chargeK>0) {
        c.strokeStyle=hot;c.lineWidth=3;c.beginPath();c.arc(0,0,21,-Math.PI/2,TAU*s.chargeK-Math.PI/2);c.stroke();
      }
      if(s.aiming){ c.fillStyle='white';c.textAlign='center';c.font='600 18px Barlow';c.fillText('Aim and click to lock',0,-37); }
      if(r.showOwners) {
        c.fillStyle=r.ownerColor(s.owner);c.fillRect(-17,15,9,3);
        if(gun){c.fillStyle='#03101bd9';c.fillRect(-19,-23,38,12);c.fillStyle='white';c.font='600 11px Barlow';c.textAlign='center';c.fillText(gun.toUpperCase(),0,-13,36);}
      }
      if(s.hitT>0){ c.globalCompositeOperation='lighter'; draw(c,flare,0,0,54); }
    }
    c.restore(); return true;
  }

  // Death decals are drawn once, in local coordinates oriented along the impact.
  // Split the actual enemy sprite so torn sleeves retain their original fabric.
  function body(r,c,e,rad,torn,acid) {
    const corpse=frames.infected[types[e.ztype]];
    if(!corpse) return;
    const size=rad*2.9;
    c.globalAlpha=e.burn ? .42 : .75;
    if (r.gore!==2 || e.burn) {draw(c,corpse,0,0,size);return;}
    const dark=acid?'#253614':'#340207', fresh=acid?'#8ca32d':'#b41017';
    const split=torn || Math.random()<.46;
    if(split) {
      const edge=size*.54;
      c.drawImage(corpse,0,0,78,144,-size/2,-size/2,edge,size);
      // Limbs land at independent distances with a dragged smear behind each.
      for(const side of [-1,1]) {
        const x=random(.45,1.8)*size, y=side*random(.28,1.1)*size;
        const angle=Math.atan2(y,x), distance=Math.hypot(x,y);
        oval(c,x*.53,y*.53,distance*.5,rad*.19,dark,angle);
        oval(c,x*.58,y*.58,distance*.45,rad*.09,fresh,angle);
        c.save(); c.translate(x,y); c.rotate(random(-2.4,2.4));
        c.drawImage(corpse,78,side<0?0:72,66,72,-rad*.65,-rad*.7,rad*1.34,rad*1.45);
        oval(c,-rad*.5,0,rad*.23,rad*.31,fresh);
        oval(c,-rad*.65,0,rad*.22,rad*.09,'#dbbea1',.24); c.restore();
      }
    } else draw(c,corpse,0,0,size);
    // Wet exposed tissue, bone and pinpoint highlights in the ruptured torso.
    c.globalAlpha=.94;
    oval(c,0,0,rad*.82,rad*.63,dark);
    for(let i=0;i<14;i++) {
      const x=random(-.7,.6)*rad,y=random(-.55,.55)*rad;
      oval(c,x,y,rad*random(.13,.35),rad*.13,i%3?fresh:dark,i);
      oval(c,x-1,y-1,1.2,.5,'#ffcfb798',i);
    }
    if(!acid) {
      c.strokeStyle='#e4cbb5'; c.lineWidth=rad*.079;
      for(let i=0;i<4;i++){
        const x=(i-2)*rad*.21;
        c.beginPath();c.moveTo(x,rad*.38);c.quadraticCurveTo(x-rad*.3,0,x,-rad*.32);c.stroke();
      }
    }
    if(torn) {
      c.save(); c.resetTransform();
      r.spray(e.x,e.y,e.ang||0,1.7,acid?'#71aa21':'#b71012');
      c.restore();
    }
  }
  // A wet boot picks up the colour of a fresh pool. Distance, rather than
  // elapsed time, controls spacing so stationary players leave no extra prints.
  function track(r,p) {
    if (r.gore!==2 || p.down) return;
    const tracks=r.whiteoutTracks || (r.whiteoutTracks=new WeakMap());
    let foot=tracks.get(p);
    if(!foot) {
      foot={x:p.x,y:p.y,side:1,wet:0};
      tracks.set(p,foot);
    }
    const dx=p.x-foot.x, dy=p.y-foot.y, step=Math.hypot(dx,dy);
    if(step<18) return;
    foot.x=p.x; foot.y=p.y;
    if(step>90) {foot.wet=0;return;}
    if(r.bpools) for(const pool of r.bpools) {
      if((pool.x-p.x)**2+(pool.y-p.y)**2 < pool.r**2) {
        foot.wet=10; foot.color=pool.c; break;
      }
    }
    if(!foot.wet) return;
    const d=r.dctx;
    d.save();d.translate(p.x,p.y);d.rotate(Math.atan2(dy,dx));d.translate(-9,foot.side*6);
    d.globalAlpha=foot.wet*.085;d.fillStyle=foot.color;
    d.fillRect(-7,-3,4,6);
    for(let i=0;i<3;i++) d.fillRect(i*3-1,-3.5,2,7);
    d.restore();
    foot.wet--;foot.side*=-1;
  }
  const beacons=[[83,10],[360,10],[638,10],[35,191],[685,191],[83,388],[360,388],[639,388]];
  const snow=Array.from({length:250},()=>({x:Math.random()*W,y:Math.random()*H,depth:random(.25,1.2)}));
  function under(r,c,sim) {
    const t=r.time;
    for (const p of sim.players) if (!p.away) track(r,p);
    c.save();
    c.globalCompositeOperation='lighter';
    for(const [px,py] of beacons) {
      const x=px*W/720, y=py*H/405;
      c.globalAlpha=.23+.12*Math.sin(t*4+x);
      draw(c,flare,x,y+(y>H/2?-45:45),88,260);
    }
    // Raking work lights sweep the surface only. Visibility remains server-independent.
    if(!sim.forecast?.dark) {
      for(const side of [-1,1]){
        c.save(); c.translate(W/2+side*710,side===1?H:0);c.rotate(side===1?Math.PI+.65+.35*Math.sin(t*.42):.65+.35*Math.sin(t*.42));
        c.globalAlpha=.19;draw(c,ice,370,0,960,275);c.restore();
      }
    }
    c.restore();
  }
  function over(r,c,sim) {
    const t=r.time, pitch=sim.phase==='night'&&sim.forecast?.dark;
    c.save();c.globalCompositeOperation='lighter';
    for(const [x,y] of beacons) {
      c.globalAlpha=(pitch ? .08 : .62)*(.65+.35*Math.cos(t*4+x));
      draw(c,flare,x*W/720,y*H/405,188);
      draw(c,flare,x*W/720,y*H/405,132,9);
    }
    c.globalAlpha=sim.fireHp>0 ? .54+.06*Math.sin(t*16) : 0;
    draw(c,sodium,fire.x,fire.y,395);
    for(const p of sim.players){
      if(p.away||p.down) continue;
      c.save();c.translate(p.x,p.y);c.rotate(p.aim||0);
      c.globalAlpha=.13*r.nightK; draw(c,ice,186,0,400,129);
      if(p.flash>0){ c.globalAlpha=.77;draw(c,sodium,30,0,120); }
      c.restore();
    }
    c.globalCompositeOperation='source-over';
    const gust=32*Math.sin(t*.72);
    for(let layer=0;layer<3;layer++) {
      c.strokeStyle='#dbf3ff';c.lineWidth=.75+layer*.62;c.globalAlpha=.18+layer*.09;
      c.beginPath();
      for(let i=layer;i<snow.length;i+=3) {
        const flake=snow[i], d=flake.depth, dx=(flake.x+(t*145+gust)*d+W)%W, dy=(flake.y+t*104*d)%H;
        c.moveTo(dx,dy);c.lineTo(dx+d*9,dy+d*6);
      }
      c.stroke();
    }
    c.restore();
  }
  function hearth(r,c) {
    oval(c,fire.x+4,fire.y+6,40,32,'#040910bc');
    draw(c,frames.rig[11],fire.x,fire.y,78);
  }
  function flames(r,c,k) {
    if(!k) return;
    c.save();c.translate(fire.x,fire.y-9);c.scale(k,k);c.globalAlpha=.56;
    draw(c,sodium,0,0,115);
    for(let i=0;i<24;i++){
      const f=(r.time*(1+i%4*.35)+i*.618)%1;
      const x=14*Math.sin(i*56)+f*17,y=-f*(25+i%6*4);
      c.globalAlpha=.7*(1-f); draw(c,sodium,x,y,17*(1-f),40*(1-f));
      if(i%4===0) oval(c,x+f*20,y*1.7,1,2,'#ffc151',.65);
    }
    c.restore();
  }
  function plate(c,y,h,w) {
    c.save();c.translate(W/2,y);
    c.fillStyle='#06121edb';c.fillRect(-w/2,0,w,h);
    c.fillStyle='#f44824';c.fillRect(-w/2,0,4,h);c.fillRect(w/2-4,0,4,h);
    c.restore();
  }
  Renderer.LOOKS.whiteout={
    ground,player,zombie,struct,sprite,body,under,over,hearth,flames,ownCamp:true,
    reset(r) { r.whiteoutTracks=null; },
    resetGore(r) { r.whiteoutTracks=null; },
    eye:'#ff6b49',blood:['#77040a','#9c080e','#620408','#ae0d15','#450107'],bloodMul:1.65,
    titleFont:'400 PXpx Tide, Impact, sans-serif',hudFont:'Barlow, sans-serif',
    statusFrame(c,sim) {
      if(sim.phase==='day') plate(c,0,112,860);
      if(sim.phase==='night') plate(c,0,99,420);
    },
    detailWidth:1240,
    bannerFrame(c,h){plate(c,300,h,1300);},
    nameplate(c,p) {
      c.font='600 18px Barlow,sans-serif';
      const w=c.measureText(p.name).width+14;
      c.fillStyle='#030b16e8';c.fillRect(p.x-w/2,p.y-45,w,21);
    }
  };
})();
