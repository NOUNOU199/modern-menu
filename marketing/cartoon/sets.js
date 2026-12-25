// Full-frame sets (1080x1920) + T.strap, T.caption. Every set also paints an 80 px margin outside the frame, so camera shake and small zooms show no empty edge.
(()=>{const {INK,PAL,lerp,cl,ease,wob,rnd,shape,rr,ell,line,text}=T,W=1080,HH=1920,M=80,TAU=Math.PI*2;
const back=k=>{k=cl(k);const s=1.9;return 1+(s+1)*Math.pow(k-1,3)+s*Math.pow(k-1,2)},seg=(k,a,b)=>cl((k-a)/(b-a));
// still parts are painted once and reused (same picture every time)
const store={};function still(c,key,paint){let v=store[key];if(!v){v=document.createElement('canvas');v.width=W+2*M;v.height=HH+2*M;const g=v.getContext('2d');g.translate(M,M);paint(g);store[key]=v}c.drawImage(v,-M,-M)}
const full=(c,f)=>{c.fillStyle=f;c.fillRect(-M,-M,W+2*M,HH+2*M)};
const lin=(c,x0,y0,x1,y1,...s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((v,i)=>Array.isArray(v)?g.addColorStop(...v):g.addColorStop(i/(s.length-1),v));return g};
const rad=(c,x,y,r0,r1,...s)=>{const g=c.createRadialGradient(x,y,r0,x,y,r1);s.forEach((v,i)=>Array.isArray(v)?g.addColorStop(...v):g.addColorStop(i/(s.length-1),v));return g};
const hex=(h,a)=>{const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`};
const mix=(a,b,k)=>{const p=parseInt(a.slice(1),16),q=parseInt(b.slice(1),16),f=s=>Math.round(lerp(p>>s&255,q>>s&255,k));return'#'+(f(16)<<16|f(8)<<8|f(0)).toString(16).padStart(6,'0')};
const glow=(c,x,y,r,col,a)=>{c.save();c.globalCompositeOperation='screen';c.fillStyle=rad(c,x,y,0,r,hex(col,a),[.45,hex(col,a*.38)],hex(col,0));c.fillRect(x-r,y-r,2*r,2*r);c.restore()};
const vignette=(c,a,y=900)=>{full(c,rad(c,540,y,520,1250,'rgba(0,0,0,0)',`rgba(0,0,0,${a})`))};
const heart=(x,y,s)=>k=>{k.moveTo(x,y+s*.95);k.bezierCurveTo(x-s*1.65,y-s*.1,x-s*.95,y-s*1.15,x,y-s*.42);k.bezierCurveTo(x+s*.95,y-s*1.15,x+s*1.65,y-s*.1,x,y+s*.95);k.closePath()};
const star4=(c,x,y,r,col)=>{c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.7,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r*.7,y);c.quadraticCurveTo(x,y,x,y-r);c.fillStyle=col;c.fill()};
// tiled floor in perspective: top edge y0, horizon yh, tile width at the bottom edge
function tiles(c,y0,yh,wide,a,b,grout,rows=9,x0=540){c.save();c.beginPath();c.rect(-M,y0,W+2*M,HH+M-y0);c.clip();full(c,a);const yb=HH+M,X=(i,y)=>x0+i*wide*(y-yh)/(yb-yh),z=i=>{const zn=1/(yb-yh),zf=1/(y0-yh);return yh+1/lerp(zf,zn,i)};
 const n=Math.ceil((W+2*M)/2/(wide*(y0-yh)/(yb-yh)))+1,R=[];for(let r=0;r<=rows;r++)R.push(z(r/rows));
 for(let r=0;r<rows;r++)for(let i=-n;i<n;i++){const k=rnd(r*57+i*13+400);c.fillStyle=(r+i)&1?mix(b,a,k*.25):mix(a,b,k*.18);c.beginPath();c.moveTo(X(i,R[r]),R[r]);c.lineTo(X(i+1,R[r]),R[r]);c.lineTo(X(i+1,R[r+1]),R[r+1]);c.lineTo(X(i,R[r+1]),R[r+1]);c.fill()}
 c.strokeStyle=grout;for(let r=1;r<rows;r++){c.lineWidth=lerp(2,6,r/rows);c.beginPath();c.moveTo(-M,R[r]);c.lineTo(W+M,R[r]);c.stroke()}c.lineWidth=3;for(let i=-n;i<=n;i++){c.beginPath();c.moveTo(X(i,y0),y0);c.lineTo(X(i,yb),yb);c.stroke()}c.restore()}
function bricks(c,y0,y1,w,h,cols,gap,seed=0){c.fillStyle=gap;c.fillRect(-M,y0,W+2*M,y1-y0);let r=0;for(let y=y0+3;y<y1;y+=h,r++)for(let x=-M-(r%2?w/2:0),i=0;x<W+M;x+=w,i++){c.fillStyle=mix(cols[0],cols[1],rnd(r*31+i*7+seed));c.beginPath();c.roundRect(x+3,y,w-6,Math.min(h-6,y1-y-3),5);c.fill()}}

/* ---------- RESTAURANT: wall meets floor at 1310, characters stand at about 1450 ---------- */
function chair(c,x,y,s,col,flip=1){const d=mix(col,'#2a1310',.38);c.save();c.translate(x,y);c.scale(s*flip,s);c.lineCap='round';c.lineJoin='round';
 for(const[a,b,k,e]of[[-62,-150,-70,-8],[58,-150,68,0],[-40,-150,-36,-26],[40,-150,44,-22]]){c.strokeStyle=e<-10?d:col;c.lineWidth=15;c.beginPath();c.moveTo(a,b);c.lineTo(k,e);c.stroke()}
 c.strokeStyle=d;c.lineWidth=9;c.beginPath();c.moveTo(-64,-70);c.lineTo(62,-68);c.stroke();
 c.strokeStyle=col;c.lineWidth=16;c.beginPath();c.moveTo(-60,-150);c.lineTo(-74,-350);c.moveTo(46,-160);c.lineTo(38,-350);c.stroke();
 c.fillStyle=col;for(const y of[-346,-290,-234]){c.beginPath();c.roundRect(-80,y,124,32,12);c.fill()}
 c.fillStyle=col;c.beginPath();c.roundRect(-76,-172,152,30,13);c.fill();c.fillStyle=d;c.beginPath();c.roundRect(-70,-150,142,10,5);c.fill();c.restore()}
T.sets.restaurant=(c,t,o={})=>{still(c,'restaurant',g=>{
  g.fillStyle=lin(g,0,-M,0,960,'#4d1420','#7c2430',[1,'#8a2c35']);g.fillRect(-M,-M,W+2*M,1050);
  for(let i=0;i<60;i++){const x=rnd(i)*W,y=rnd(i+90)*900;g.fillStyle=`rgba(255,190,150,${.012+rnd(i+7)*.018})`;g.beginPath();g.ellipse(x,y,60+rnd(i+3)*120,26+rnd(i+5)*50,rnd(i)*3,0,7);g.fill()}
  bricks(g,960,1310,132,58,['#8b8580','#a39b92'],'#6c6560');
  // patterned tile band, like an old Algerian dining room
  g.fillStyle='#d8c6a4';g.fillRect(-M,892,W+2*M,72);for(let x=-M,i=0;x<W+M;x+=66,i++){g.save();g.translate(x+33,928);g.fillStyle=i%2?'#2f6b63':'#355d8a';for(const a of[0,Math.PI/4]){g.save();g.rotate(a);g.fillRect(-19,-19,38,38);g.restore()}g.fillStyle='#d8c6a4';g.beginPath();g.arc(0,0,10,0,7);g.fill();g.fillStyle='#b5533f';g.beginPath();g.arc(0,0,5.5,0,7);g.fill();g.fillStyle='#b5533f';for(const y of[-29,29]){g.beginPath();g.moveTo(33,y-8);g.lineTo(41,y);g.lineTo(33,y+8);g.lineTo(25,y);g.fill()}g.restore()}
  g.fillStyle='#4a1a1c';g.fillRect(-M,884,W+2*M,10);g.fillRect(-M,962,W+2*M,8);
  // window on a blue night
  const win=k=>{k.moveTo(92,842);k.lineTo(92,520);k.bezierCurveTo(92,345,418,345,418,520);k.lineTo(418,842);k.closePath()};
  g.save();g.beginPath();win(g);g.fillStyle='#5a2a1e';g.lineWidth=52;g.strokeStyle='#5e2e20';g.lineJoin='round';g.stroke();g.lineWidth=34;g.strokeStyle='#8a4c30';g.stroke();g.clip();g.fillStyle=lin(g,0,390,0,842,'#0f1c4a','#24408a','#4f78b8');g.fillRect(60,340,400,520);
  for(let i=0;i<22;i++){g.fillStyle=`rgba(255,250,225,${.35+rnd(i)*.6})`;g.beginPath();g.arc(100+rnd(i+40)*310,400+rnd(i+80)*230,1.6+rnd(i+9)*2.4,0,7);g.fill()}
  g.fillStyle='#fdf0c4';g.beginPath();g.arc(330,498,36,0,7);g.fill();g.fillStyle='#1b3070';g.beginPath();g.arc(346,488,32,0,7);g.fill();
  for(const[x,y,w]of[[70,720,80],[146,672,66],[208,738,84],[288,696,60],[344,744,90]]){g.fillStyle='#18285c';g.fillRect(x,y,w,200);for(let i=0;i<8;i++)if(rnd(x+i)>.45){g.fillStyle='#f5c767';g.fillRect(x+12+(i%2)*(w/2-4),y+16+(i>>1)*32,13,17)}}
  g.restore();g.strokeStyle='#8a4c30';g.lineWidth=14;g.beginPath();g.moveTo(255,392);g.lineTo(255,842);g.moveTo(92,628);g.lineTo(418,628);g.stroke();g.fillStyle='#8a4c30';g.beginPath();g.roundRect(56,838,398,30,10);g.fill();g.fillStyle='#5e2e20';g.fillRect(66,864,378,9);
  // two plain frames (food pictures, no text)
  for(const[x,y,w,h,k]of[[640,520,170,200,0],[846,560,140,160,1]]){g.fillStyle='#5e2e20';g.beginPath();g.roundRect(x-12,y-12,w+24,h+24,8);g.fill();g.fillStyle=k?'#3f6d68':'#c98a4a';g.fillRect(x,y,w,h);g.fillStyle='#efe0c0';g.beginPath();g.ellipse(x+w/2,y+h/2,w*.36,w*.36,0,0,7);g.fill();g.fillStyle=k?'#c4543a':'#b8863c';g.beginPath();g.ellipse(x+w/2,y+h/2,w*.22,w*.2,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,.09)';g.beginPath();g.moveTo(x,y);g.lineTo(x+w*.5,y);g.lineTo(x,y+h*.6);g.fill()}
  tiles(g,1310,1010,330,'#c98f63','#a96a48','#7d4a33',8);g.fillStyle='#5b3a30';g.fillRect(-M,1290,W+2*M,24);g.fillStyle='rgba(40,12,10,.35)';g.fillRect(-M,1314,W+2*M,16);
  // chairs and plant, slightly out of focus
  const f=document.createElement('canvas');f.width=W+2*M;f.height=HH+2*M;const q=f.getContext('2d');q.translate(M,M);
  q.fillStyle='rgba(40,12,10,.28)';for(const[x,y,r]of[[120,1398,130],[330,1376,100],[720,1376,105],[945,1420,140]]){q.beginPath();q.ellipse(x,y,r,r*.17,0,0,7);q.fill()}
  chair(q,330,1374,.92,'#c99a35',-1);chair(q,716,1376,.92,'#b03a34');chair(q,112,1398,1.02,'#a83631');chair(q,560,1366,.86,'#35628f');
  q.fillStyle='#8d4a30';q.beginPath();q.moveTo(872,1290);q.lineTo(1022,1290);q.lineTo(1000,1424);q.lineTo(894,1424);q.fill();q.fillStyle='#a65a3b';q.beginPath();q.roundRect(860,1268,174,34,10);q.fill();
  for(let i=0;i<13;i++){const a=lerp(-1.32,1.32,i/12),l=250+rnd(i+20)*130+(1-Math.abs(a))*70,ex=947+Math.sin(a)*l*.86,ey=1275-Math.cos(a*.8)*l,mx=947+Math.sin(a)*l*.25,my=1275-l*.72,n=[Math.cos(a)*30,Math.sin(a)*30];q.fillStyle=i%2?'#3a7a4c':'#2c6340';q.beginPath();q.moveTo(941,1278);q.quadraticCurveTo(mx-n[0],my-n[1],ex,ey);q.quadraticCurveTo(mx+n[0],my+n[1],953,1278);q.fill()}
  g.save();g.filter='blur(3.5px)';g.drawImage(f,-M,-M);g.restore();
  g.fillStyle=lin(g,0,1500,0,HH+M,'rgba(40,10,14,0)','rgba(40,10,14,.42)');g.fillRect(-M,1500,W+2*M,HH+M-1500);g.fillStyle=rad(g,540,1450,40,560,'rgba(255,214,140,.30)','rgba(255,214,140,0)');g.save();g.translate(0,1450);g.scale(1,.34);g.translate(0,-1450);g.fillRect(-M,300,W+2*M,2300);g.restore();
 });
 // lamps: small sway, living glow
 [[212,300,0],[566,214,.35],[902,330,.7]].forEach(([x,y,ph],i)=>{c.save();c.translate(x,-M);c.rotate(wob(t,.16,ph)*.012);const Y=y+M;line(c,[[0,0],[0,Y-60]],6,'#2c0f12');
  c.fillStyle='#caa04a';c.beginPath();c.roundRect(-15,Y-76,30,26,6);c.fill();c.fillStyle=lin(c,-92,0,92,0,'#2f7a68','#23594e');c.beginPath();c.moveTo(-24,Y-54);c.quadraticCurveTo(-30,Y-20,-96,Y+16);c.quadraticCurveTo(0,Y+34,96,Y+16);c.quadraticCurveTo(30,Y-20,24,Y-54);c.closePath();c.fill();
  c.fillStyle='#ffe9ad';c.beginPath();c.ellipse(0,Y+19,78,13,0,0,7);c.fill();c.fillStyle='#fffbe8';c.beginPath();c.arc(0,Y+24,23,0,7);c.fill();
  const a=.62+.05*wob(t,.5,ph)+.03*wob(t,1.7,ph);glow(c,0,Y+36,430,'#ffb347',a);glow(c,0,Y+28,130,'#ffe2a0',a);
  c.globalCompositeOperation='screen';c.fillStyle=lin(c,0,Y+20,0,Y+900,'rgba(255,190,100,.17)','rgba(255,190,100,0)');c.beginPath();c.moveTo(-80,Y+22);c.lineTo(80,Y+22);c.lineTo(330,Y+900);c.lineTo(-330,Y+900);c.fill();c.restore()});
 vignette(c,.38)};

/* ---------- CONFESSION: stand at about 1500 ---------- */
T.strap=(c,name,role,o={})=>{const k=o.k??1,y=o.y??1330,x=o.x??540;if(k<=0)return;const a=back(seg(k,0,.7)),b=back(seg(k,.25,1));c.save();c.translate(x,y);c.rotate(-.045);
 c.save();c.font="700 66px Readex, ReadexLatin";const w1=Math.max(430,c.measureText(name).width+150);c.font="600 40px Readex, ReadexLatin";const w2=role?c.measureText(role).width+90:0;c.restore();
 const sl=(X,Y,w,h,r,col,sh)=>{c.save();c.translate(X,Y);c.transform(1,0,-.2,1,0,0);c.fillStyle='rgba(30,4,30,.35)';c.beginPath();c.roundRect(-w/2+10,-h/2+13,w,h,r);c.fill();shape(c,rr(-w/2,-h/2,w,h,r),col,{lw:9});c.save();c.beginPath();c.roundRect(-w/2,-h/2,w,h,r);c.clip();c.fillStyle=sh;c.fillRect(w/2-30,-h/2,30,h);c.restore();shape(c,rr(-w/2,-h/2,w,h,r),null,{lw:9});c.restore()};
 if(role&&b>0){c.save();c.translate((1-b)*1100+26,86);sl(0,0,w2+40,72,22,'#4b1263',PAL.gold);text(c,role,-6,3,40,{col:'#ffe3a3',weight:600});c.restore()}
 c.save();c.translate((a-1)*1100,0);sl(0,0,w1,112,30,lin(c,-w1/2,0,w1/2,0,'#ff7a2f','#e5267f'),PAL.gold);text(c,name,-10,4,66,{col:'#fffaf0'});c.restore();c.restore()};
T.sets.confession=(c,t,o={})=>{still(c,'confession',g=>{
  full(g,lin(g,0,0,1080,1500,'#5a1470','#b81f78',[.62,'#d8364f'],[1,'#f0803a']));
  const n=15,w=(W+2*M)/n;for(let i=0;i<n;i++){const x=-M+i*w;g.fillStyle=lin(g,x,0,x+w,0,'rgba(40,0,50,.44)','rgba(40,0,50,.08)',[.45,'rgba(255,200,220,.17)'],[.62,'rgba(255,200,220,.05)'],'rgba(40,0,50,.44)');g.beginPath();g.moveTo(x,-M);g.lineTo(x+w,-M);g.bezierCurveTo(x+w-7,500,x+w+9,1000,x+w+(rnd(i+1)-.5)*16,1500);g.lineTo(x+(rnd(i)-.5)*16,1500);g.bezierCurveTo(x+9,1000,x-7,500,x,-M);g.fill()}
  g.fillStyle=lin(g,0,1300,0,1500,'rgba(40,0,40,0)','rgba(40,0,40,.5)');g.fillRect(-M,1300,W+2*M,200);
  g.fillStyle=lin(g,0,1470,0,HH+M,'#8f1c5e','#5a124f','#2c0a34');g.fillRect(-M,1470,W+2*M,HH+M-1470);g.fillStyle='rgba(255,190,150,.35)';g.fillRect(-M,1468,W+2*M,5);
  g.save();g.translate(540,1560);g.scale(1,.2);g.fillStyle=rad(g,0,0,30,560,'rgba(255,190,130,.62)','rgba(255,140,150,.22)','rgba(255,120,150,0)');g.beginPath();g.arc(0,0,560,0,7);g.fill();g.restore()});
 for(let i=0;i<20;i++){const x=rnd(i+2)*W+wob(t,.05+rnd(i)*.05,rnd(i+5))*34,y=70+rnd(i+31)*1150+wob(t,.06,rnd(i+8))*26,r=22+rnd(i+13)*56,a=(.10+rnd(i+17)*.15)*(.75+.25*wob(t,.2+rnd(i)*.2,rnd(i+3)));if(Math.abs(x-540)<240&&y>520)continue;const col=['#ffb36b','#ff7fc4','#ffe1a0','#c58bff'][i%4];c.save();c.globalCompositeOperation='screen';c.fillStyle=hex(col,a);c.beginPath();c.arc(x,y,r,0,7);c.fill();c.lineWidth=3;c.strokeStyle=hex(col,a*1.2);c.stroke();c.restore()}
 for(const s of[-1,1]){c.save();c.globalCompositeOperation='screen';c.filter='blur(16px)';c.translate(540+s*560,-60);c.rotate(s*(.42+wob(t,.09,s>0?.4:0)*.035));c.fillStyle=lin(c,0,0,0,1750,'rgba(255,196,120,.62)','rgba(255,170,170,.20)','rgba(255,190,190,0)');c.beginPath();c.moveTo(-34,0);c.lineTo(34,0);c.lineTo(300,1750);c.lineTo(-300,1750);c.fill();c.restore();glow(c,540+s*545,-30,300,'#ffc26a',.7)}
 vignette(c,.45);if(o.name)T.strap(c,o.name,o.role,{k:o.k})};

/* ---------- DRAMA ---------- */
T.sets.drama=(c,t,o={})=>{const col=o.color||'#a3141f',x=o.x??540,y=o.y??880,dk=mix(col,'#080103',.93);full(c,rad(c,x,y,40,1120,mix(col,'#ff5a3c',.16),[.26,mix(col,'#080103',.12)],[.58,mix(col,'#080103',.62)],dk));
 c.save();c.globalCompositeOperation='screen';for(let i=0;i<18;i++){const a=i/18*TAU+t*.13,h=.075+.03*rnd(i);c.fillStyle=rad(c,x,y,120,1300,hex(mix(col,'#ff9a70',.45),0),[.35,hex(mix(col,'#ff9a70',.45),.2)],hex(col,.05));c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a-h)*1500,y+Math.sin(a-h)*1500);c.lineTo(x+Math.cos(a+h)*1500,y+Math.sin(a+h)*1500);c.fill()}c.restore();
 // speed lines, redrawn 12 times a second like hand-drawn animation
 const f=Math.floor(t*12);for(let i=0;i<64;i++){const a=(i+rnd(i+f*71)*.9)/64*TAU,r0=lerp(470,820,rnd(i*3+f*37)),w=.007+rnd(i*5+f*13)*.016,ex=1.0+.42*Math.abs(Math.sin(a));c.fillStyle=i%3?hex(mix(col,'#120204',.86),.8):hex(mix(col,'#ffd9b0',.55),.5);c.beginPath();c.moveTo(x+Math.cos(a)*r0*.86,y+Math.sin(a)*r0*ex);c.lineTo(x+Math.cos(a-w)*1700,y+Math.sin(a-w)*1700);c.lineTo(x+Math.cos(a+w)*1700,y+Math.sin(a+w)*1700);c.fill()}
 vignette(c,.55,y)};

/* ---------- SPOTLIGHT: stand at about 1450. o.k 0..1 = light coming on ---------- */
T.sets.spotlight=(c,t,o={})=>{const k=cl(o.k??1),a=ease(k)*(.95+.05*wob(t,.6));still(c,'spotlight',g=>{full(g,lin(g,0,-M,0,1340,'#06140f','#0e3127',[1,'#174a3c']));
  const n=13,w=(W+2*M)/n;for(let i=0;i<n;i++){const x=-M+i*w;g.fillStyle=lin(g,x,0,x+w,0,'rgba(0,10,6,.46)','rgba(120,220,180,.07)','rgba(0,10,6,.46)');g.fillRect(x,-M,w,1340+M)}
  g.fillStyle=lin(g,0,1340,0,HH+M,'#123b30','#0a231c','#04100c');g.fillRect(-M,1340,W+2*M,HH+M-1340);g.fillStyle='rgba(243,191,105,.28)';g.fillRect(-M,1338,W+2*M,4);
  g.strokeStyle='rgba(0,0,0,.24)';g.lineWidth=4;for(let i=-9;i<=9;i++){g.beginPath();g.moveTo(540+i*92,1342);g.lineTo(540+i*210,HH+M);g.stroke()}});
 if(k>0){c.save();c.globalAlpha=a;c.save();c.filter='blur(9px)';c.fillStyle=lin(c,0,-60,0,1470,'rgba(255,214,122,.86)',[.5,'rgba(240,184,84,.52)'],[1,'rgba(236,176,74,.40)']);c.beginPath();c.moveTo(478,-M);c.lineTo(602,-M);c.lineTo(918,1450);c.quadraticCurveTo(540,1540,162,1450);c.fill();c.fillStyle='rgba(255,226,140,.26)';c.beginPath();c.moveTo(506,-M);c.lineTo(574,-M);c.lineTo(760,1450);c.quadraticCurveTo(540,1500,320,1450);c.fill();c.restore();
  c.save();c.translate(540,1452);c.scale(1,.21);c.fillStyle=rad(c,0,0,20,400,'rgba(255,238,180,.95)',[.6,'rgba(250,205,120,.72)'],[.93,'rgba(243,191,105,.42)'],'rgba(243,191,105,0)');c.beginPath();c.arc(0,0,400,0,7);c.fill();c.restore();glow(c,540,-20,420,'#ffe2a0',.75);
  for(let i=0;i<34;i++){const z=rnd(i+4),q=(t*(.035+z*.05)+rnd(i+50))%1,y=1420-q*1330,half=lerp(110,400,(y+80)/1530),x=540+(rnd(i+21)*2-1)*half*1.12+wob(t,.17,rnd(i))*16,tw=.35+.65*Math.abs(wob(t,.55+z*.5,rnd(i+77))),r=(13+z*24)*tw;c.globalAlpha=a*cl(q*7)*cl((1-q)*6)*(.45+.55*tw);i%3?star4(c,x,y,r,i%2?'#ffe6a6':PAL.gold):(c.fillStyle='#ffe9b8',c.beginPath(),c.arc(x,y,3.5+z*5,0,7),c.fill())}c.restore()}
 vignette(c,.5)};

/* ---------- FLOOR: low camera, wall meets floor at 1130, objects stand at about 1250 ---------- */
T.sets.floor=(c,t,o={})=>{still(c,'floor',g=>{g.save();g.filter='blur(7px)';g.fillStyle=lin(g,0,-M,0,560,'#5d1a24','#8a2f36');g.fillRect(-2*M,-2*M,W+4*M,760);bricks(g,560,1130,250,116,['#8b8178','#a89a8b'],'#6a5f58',9);g.fillStyle='#4a1a1c';g.fillRect(-2*M,540,W+4*M,24);g.fillStyle='#55352c';g.fillRect(-2*M,1086,W+4*M,50);g.restore();
  tiles(g,1130,1040,560,'#d39a6b','#b0714c','#7d4a33',7,500);g.fillStyle=lin(g,0,1130,0,1210,'rgba(50,16,12,.55)','rgba(50,16,12,0)');g.fillRect(-M,1130,W+2*M,80);
  g.save();g.filter='blur(9px)';g.lineCap='round';
  for(const[x,s,col,y]of[[150,1,'#a83631',1196],[900,1.05,'#35628f',1202],[560,.8,'#c0923a',1172]]){const d=mix(col,'#2a1310',.4);g.fillStyle='rgba(40,12,10,.35)';g.beginPath();g.ellipse(x,y+4,190*s,20*s,0,0,7);g.fill();g.lineWidth=30*s;g.strokeStyle=d;g.beginPath();g.moveTo(x-92*s,y-24);g.lineTo(x-98*s,y-560*s);g.moveTo(x+98*s,y-24);g.lineTo(x+92*s,y-560*s);g.stroke();
   g.lineWidth=20*s;g.beginPath();g.moveTo(x-150*s,y-210*s);g.lineTo(x+150*s,y-206*s);g.stroke();g.lineWidth=40*s;g.strokeStyle=col;g.beginPath();g.moveTo(x-166*s,y);g.lineTo(x-142*s,y-570*s);g.moveTo(x+166*s,y);g.lineTo(x+142*s,y-570*s);g.stroke();g.fillStyle=col;g.beginPath();g.roundRect(x-190*s,y-640*s,380*s,84*s,30);g.fill();g.fillStyle=d;g.fillRect(x-176*s,y-568*s,352*s,20*s)}
  g.restore();g.save();g.translate(540,1290);g.scale(1,.3);g.fillStyle=rad(g,0,0,30,620,'rgba(255,224,150,.55)','rgba(255,214,140,.2)','rgba(255,214,140,0)');g.beginPath();g.arc(0,0,620,0,7);g.fill();g.restore();
  g.fillStyle=lin(g,0,1500,0,HH+M,'rgba(40,10,10,0)','rgba(40,10,10,.4)');g.fillRect(-M,1500,W+2*M,HH+M-1500)});
 const a=.5+.04*wob(t,.45);glow(c,860,120,900,'#ffae4a',a);glow(c,120,300,560,'#ff9a4a',a*.45);
 for(let i=0;i<14;i++){const q=(t*.03+rnd(i))%1;c.fillStyle=`rgba(255,232,180,${.32*Math.sin(q*Math.PI)})`;c.beginPath();c.arc(rnd(i+9)*W+wob(t,.07,rnd(i))*40,1150-q*900,3+rnd(i+6)*4,0,7);c.fill()}
 vignette(c,.42,1000)};

/* ---------- TITLE CARD: o.k 0..1 reveal, hold at 1 ---------- */
T.sets.title=(c,t,o={})=>{const k=cl(o.k??1);T.sets.drama(c,t,{color:o.color,y:900});
 const h=back(seg(k,0,.32)),br=ease(seg(k,.46,.62)),tx=seg(k,.2,.5),st=back(seg(k,.6,.9)),hit=k>.5&&k<.8?Math.sin(k*190)*(1-seg(k,.5,.8))*13:0,beat=1+.022*Math.max(0,wob(t,1.1));c.save();c.translate(540+hit,900-hit*.6);
 if(h>0){const S=372*h*beat,zig=[[8,-.5],[-40,-.30],[34,-.10],[-34,.14],[30,.36],[-10,.62],[0,.9]].map(([a,b])=>[a/330*S,b*S]);
  glow(c,0,0,760,'#ff4a3a',.35*cl(h));
  for(const s of[-1,1]){c.save();c.rotate(s*.10*br);c.translate(s*24*br,br*12);c.beginPath();c.moveTo(0,-S*1.5);zig.forEach(p=>c.lineTo(...p));c.lineTo(0,S*1.5);c.lineTo(s*S*2.2,S*1.5);c.lineTo(s*S*2.2,-S*1.5);c.closePath();c.save();c.clip();
    shape(c,heart(0,0,S),s<0?'#e2322e':'#c42229',{lw:22,shade:{color:'#8d141c',dx:-34,dy:-26}});if(s<0){c.save();c.globalAlpha*=.85;line(c,[[-S*.90,-S*.20],[-S*.90,-S*.52],[-S*.62,-S*.60]],26,'#ff8d7c');c.restore()}c.restore();
    if(br>0){c.beginPath();c.moveTo(0,-S*.46);zig.slice(0).forEach(p=>c.lineTo(...p));c.lineWidth=13;c.strokeStyle=INK;c.lineJoin='round';c.lineCap='round';c.stroke()}c.restore()}
  if(br>0)for(let i=0;i<12;i++){const a=rnd(i+3)*TAU,d=ease(seg(k,.46,.95))*(300+rnd(i+8)*230),r=11+rnd(i+5)*15;c.save();c.translate(Math.cos(a)*d*1.05,Math.sin(a)*d+d*.12);c.rotate(a*3+d*.01);shape(c,q=>{q.moveTo(-r,r*.6);q.lineTo(r*.2,-r);q.lineTo(r,r*.7);q.closePath()},i%2?'#e2322e':'#ff8d7c',{lw:7});c.restore()}}
 if(tx>0){const z=lerp(2.7,1,1-Math.pow(1-tx,3))*(1+.05*Math.sin(cl(seg(k,.5,.75))*Math.PI));c.save();c.globalAlpha*=cl(tx*3);c.translate(0,24);c.rotate(-.075);c.transform(1,0,-.13,1,0,0);c.scale(z,z);const s='الخيانة',F={weight:700};
  text(c,s,18,24,250,{...F,col:INK,stroke:62});text(c,s,18,24,250,{...F,col:PAL.red,stroke:38,ink:PAL.red});text(c,s,0,0,250,{...F,col:PAL.cream,stroke:38});c.restore()}
 if(st>0){c.save();c.translate((1-st)*-1100+150,-292);c.rotate(-.075);c.transform(1,0,-.18,1,0,0);shape(c,rr(-178,-48,356,100,24),INK,{lw:0});shape(c,rr(-186,-58,356,100,24),PAL.gold,{lw:10});text(c,'الحلقة 1',-8,-5,58,{col:INK});c.restore()}c.restore()};

/* ---------- CAPTION: y = middle of the label. 'text with *gold*|second line'. k 0..1 pop-in. o={x,size,max} ---------- */
const AR=/[\u0600-\u06ff\u0750-\u077f\ufb50-\ufeff]/,LA=/[A-Za-z0-9\u00c0-\u024f]/;
// one line -> words with gold flags per letter; neighbouring Latin words become one left-to-right block, blocks run right to left
function words(s){const out=[];let g=false,w={s:'',g:[]};const push=()=>{if(w.s)out.push(w);w={s:'',g:[]}};for(const ch of s){if(ch==='*')g=!g;else if(ch===' ')push();else{w.s+=ch;for(let i=0;i<ch.length;i++)w.g.push(g)}}push();
 return out.reduce((a,w)=>{w.lat=!AR.test(w.s)&&LA.test(w.s);const p=a[a.length-1];if(p&&p.lat&&w.lat&&/[A-Za-z\u00c0-\u024f]/.test(p.s+w.s)&&p.g[p.g.length-1]===w.g[0]){p.g.push(w.g[0],...w.g);p.s+=' '+w.s}else a.push(w);return a},[])}
T.caption=(c,str,y,k=1,o={})=>{k=cl(k);if(k<=0)return;let size=o.size||72;const max=o.max||1000,F=()=>{c.font=`700 ${size}px Readex, ReadexLatin`;c.direction='rtl';c.textAlign='right';c.textBaseline='alphabetic'};c.save();F();
 const L=str.split('|').map(words),W1=x=>c.measureText(x).width,wl=l=>l.reduce((a,w)=>a+W1(w.s),0)+W1(' ')*(l.length-1);let w=Math.max(...L.map(wl));if(w+108>max){size*=(max-108)/w;F();w=Math.max(...L.map(wl))}
 const lh=size*1.36,bw=w+108,bh=lh*L.length+54,z=lerp(.55,1,back(k));c.globalAlpha*=cl(k*4);c.translate(o.x??540,y);c.scale(z,z);
 c.save();c.shadowColor='rgba(0,0,0,.32)';c.shadowBlur=26;c.shadowOffsetY=10;c.fillStyle='#123e32';c.beginPath();c.roundRect(-bw/2,-bh/2,bw,bh,32);c.fill();c.restore();
 L.forEach((l,i)=>{let x=wl(l)/2;const by=-bh/2+27+lh*(i+.5)+size*.30,sp=W1(' ');for(const q of l){const qw=W1(q.s),all=q.g.every(Boolean),some=q.g.some(Boolean);c.fillStyle=all?'#f4ce85':'#faf8f0';c.fillText(q.s,x,by);
   if(some&&!all){ // gold on part of a word: paint the whole word in gold through a window, so the letters stay joined
    const at=n=>{const a=q.s.slice(0,n);return n?W1(a+(AR.test(q.s[n-1])&&AR.test(q.s[n]||'')?'\u200d':'')):0};for(let a=0;a<q.g.length;a++)if(q.g[a]){let b=a;while(q.g[b])b++;const r=at(a),e=at(b);c.save();c.beginPath();c.rect(x-e-(b===q.g.length?20:0),by-size*1.5,e-r+(b===q.g.length?20:0)+(a?0:20),size*2.4);c.clip();c.fillStyle='#f4ce85';c.fillText(q.s,x,by);c.restore();a=b}}
   x-=qw+sp}});c.restore()};
})();
