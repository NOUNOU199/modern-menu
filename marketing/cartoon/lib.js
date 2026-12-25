// Shared cartoon style. Canvas 2D, plain script (window.T). y goes DOWN. A character's origin (0,0) is the ground point between its feet.
window.T=(()=>{
const INK='#2a1310',LW=11;                       // one outline colour and width for everything
const PAL={cream:'#fff3d9',paper:'#f3dfae',paperDk:'#d9b877',coffee:'#9a6234',red:'#e23b30',redDk:'#a92127',merguez:'#c9412c',merguezDk:'#93291f',fry:'#ffc93c',fryDk:'#e89a1c',wood:'#c9803f',woodDk:'#94552a',green:'#174a3c',mint:'#2fae7d',gold:'#f3bf69',sky:'#7fd0e8',pink:'#ff8fa0',tear:'#6cc9ff',white:'#ffffff',mouth:'#7d1622',tongue:'#ff7c7c'};
const lerp=(a,b,k)=>a+(b-a)*k,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=k=>{k=cl(k);return k*k*(3-2*k)};
const wob=(t,hz=1,ph=0)=>Math.sin((t*hz+ph)*Math.PI*2);
const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}; // deterministic; never use Math.random
// fill + optional inner shade + outline. path(ctx) builds the path. shade={color,dx,dy}: a darker crescent on the side opposite to (dx,dy)
function shape(c,path,fill,o={}){c.save();c.beginPath();path(c);if(fill){c.fillStyle=fill;c.fill()}
 if(o.shade){c.save();c.clip();c.beginPath();c.rect(-3000,-3000,6000,6000);c.translate(o.shade.dx??-22,o.shade.dy??-18);path(c);c.fillStyle=o.shade.color;c.fill('evenodd');c.restore();c.beginPath();path(c)}
 if(o.lw!==0){c.lineWidth=o.lw??LW;c.strokeStyle=o.ink??INK;c.lineJoin='round';c.lineCap='round';c.stroke()}c.restore()}
const rr=(x,y,w,h,r)=>c=>c.roundRect(x,y,w,h,r);
const ell=(x,y,rx,ry,a=0)=>c=>{c.moveTo(x+rx*Math.cos(a),y+rx*Math.sin(a));c.ellipse(x,y,rx,ry,a,0,Math.PI*2)};
function line(c,pts,w=LW,col=INK){c.save();c.beginPath();c.moveTo(...pts[0]);if(pts.length===3)c.quadraticCurveTo(...pts[1],...pts[2]);else for(const p of pts.slice(1))c.lineTo(...p);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke();c.restore()}
// rubber-hose limb from a to b, bend = sideways bulge in px, then a glove or a shoe at the end
function limb(c,a,b,{bend=30,w=17,col=INK}={}){const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;line(c,[a,[mx-dy/l*bend*2,my+dx/l*bend*2],b],w,col)}
// kind: open | fist | point | flat. dir = angle in radians the fingers point to. flip mirrors the thumb
function hand(c,x,y,{kind='open',dir=-Math.PI/2,s=1,flip=1}={}){c.save();c.translate(x,y);c.rotate(dir+Math.PI/2);c.scale(s*flip,s);const f=PAL.white,o={lw:8};
 const fg=(x0,y0,a,l)=>{c.save();c.translate(x0,y0);c.rotate(a);shape(c,rr(-11,-l,22,l+14,11),f,o);c.restore()};
 if(kind==='open'){fg(-20,-10,-.35,34);fg(0,-16,0,38);fg(20,-10,.35,34);fg(26,10,1.15,28)}
 if(kind==='point'){fg(-6,-12,0,48);fg(24,8,1.0,22)}
 if(kind==='flat'){fg(-14,-10,-.05,34);fg(4,-12,.0,38);fg(20,-8,.08,32);fg(26,10,1.2,20)}
 shape(c,ell(0,4,31,29),f,o);if(kind==='fist'||kind==='point'){line(c,[[-14,-6],[-10,4],[-15,12]],6);line(c,[[4,-8],[8,3],[3,12]],6);if(kind==='fist')fg(22,14,-1.3,20)}
 c.restore()}
function shoe(c,x,y,{flip=1,col=PAL.redDk,s=1,rot=0}={}){c.save();c.translate(x,y);c.scale(flip*s,s);c.rotate(rot);shape(c,k=>{k.moveTo(-26,0);k.lineTo(-26,-26);k.quadraticCurveTo(-6,-44,16,-30);k.quadraticCurveTo(54,-26,54,0);k.closePath()},col,{lw:9});line(c,[[-24,-6],[52,-6]],6,'#fff3d9');c.restore()}
// EYES. (x,y) = middle between the eyes, r = eye radius, gap = half distance. mood sets lids and brows. look=[-1..1,-1..1]
function eyes(c,x,y,r,gap,{mood='happy',look=[0,0],blink=0,t=0,brow=INK,brows=true}={}){
 const M={happy:{top:.05,bot:.22,br:[-.12,-1.55]},sad:{top:.22,bot:0,br:[.42,-1.42]},cry:{top:.12,bot:.12,br:[.55,-1.5]},shock:{top:0,bot:0,br:[.05,-1.95],pr:.32,big:1.18},angry:{top:.26,bot:.1,br:[-.5,-1.18]},smug:{top:.44,bot:.08,br:[-.08,-1.35],one:1},gossip:{top:.3,bot:.12,br:[-.1,-1.5],one:1},love:{top:.02,bot:.2,br:[.1,-1.6],heart:1}}[mood]||{top:0,bot:0,br:[0,-1.5]};
 for(const s of[-1,1]){const R=r*(M.big||1),ex=x+s*gap;c.save();c.translate(ex,y);
  shape(c,ell(0,0,R*.9,R),PAL.white,{lw:0});c.save();c.beginPath();c.ellipse(0,0,R*.9,R,0,0,7);c.clip();
  const pr=R*(M.pr||.5),px=look[0]*R*.42,py=look[1]*R*.42;
  if(M.heart){c.save();c.translate(px,py);const h=R*.62;shape(c,k=>{k.moveTo(0,h*.8);k.bezierCurveTo(-h*1.5,-h*.2,-h*.6,-h*1.2,0,-h*.35);k.bezierCurveTo(h*.6,-h*1.2,h*1.5,-h*.2,0,h*.8)},PAL.red,{lw:6});c.restore()}
  else{c.fillStyle='#1a0a09';c.beginPath();c.ellipse(px,py,pr,pr*1.08,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(px-pr*.32,py-pr*.38,pr*.34,0,7);c.fill();c.beginPath();c.arc(px+pr*.34,py+pr*.3,pr*(mood==='cry'||mood==='sad'?.24:.13),0,7);c.fill()}
  const lid=(M.one&&s>0?M.top*.45:M.top),top=lerp(lid,.82,blink),bot=M.bot*(1-blink);c.fillStyle=c._skin||PAL.paper;
  c.save();c.rotate(s*M.br[0]*.6);c.fillRect(-R*2,-R*2.0,R*4,R*(1+0)+R*2*top);c.lineWidth=8;c.strokeStyle=INK;if(top>.03){c.beginPath();c.moveTo(-R*2,-R+R*2*top);c.lineTo(R*2,-R+R*2*top);c.stroke()}c.restore();
  if(bot>.02){c.fillRect(-R*2,R-R*2*bot,R*4,R*3);c.lineWidth=8;c.strokeStyle=INK;c.beginPath();c.moveTo(-R*2,R-R*2*bot);c.lineTo(R*2,R-R*2*bot);c.stroke()}
  c.restore();shape(c,ell(0,0,R*.9,R),null,{lw:9});
  if(brows){c.save();const up=M.one&&s>0?-.35:0;c.translate(0,(M.br[1]+up)*R);c.rotate(s*M.br[0]);line(c,[[-R*.72,R*.08],[0,-R*.24],[R*.72,R*.08]],14,brow);c.restore()}
  c.restore()}}
// MOUTH. w = half width, talk 0..1 opens it
function mouth(c,x,y,w,{mood='happy',talk=0}={}){c.save();c.translate(x,y);const sad=['sad','cry','angry'].includes(mood),k=sad?-1:1;
 if(mood==='shock'){const h=w*(.75+.35*talk);shape(c,ell(0,h*.4,w*.55,h),PAL.mouth,{lw:9});shape(c,ell(0,h*1.05,w*.34,h*.3),PAL.tongue,{lw:0})}
 else{const o=Math.max(talk,mood==='cry'?.35:0),h=w*1.15*o,cv=w*.42*k,ly=sad?cv*.0:0;
  if(o<.06){const sk=mood==='smug'||mood==='gossip'?w*.28:0;line(c,[[-w,sad?w*.18:0],[sk*.4,sad?-w*.34:w*.5],[w,(sad?w*.18:0)-sk]],11)}
  else{const p=q=>{q.moveTo(-w,sad?w*.25:0);q.quadraticCurveTo(0,sad?-w*.55:w*.12,w,sad?w*.25:0);q.quadraticCurveTo(w*.75,h+w*.35,0,h+w*.38);q.quadraticCurveTo(-w*.75,h+w*.35,-w,sad?w*.25:0);q.closePath()};
   shape(c,p,PAL.mouth,{lw:0});c.save();c.beginPath();p(c);c.clip();shape(c,ell(0,h+w*.42,w*.62,w*.42),PAL.tongue,{lw:0});if(!sad)shape(c,rr(-w*.72,-w*.2,w*1.44,w*.42,8),PAL.white,{lw:0});c.restore();shape(c,p,null,{lw:10})}}
 c.restore()}
function tear(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);shape(c,k=>{k.moveTo(0,-26);k.quadraticCurveTo(24,6,14,18);k.quadraticCurveTo(0,32,-14,18);k.quadraticCurveTo(-24,6,0,-26);k.closePath()},PAL.tear,{lw:7});c.restore()}
function shadow(c,x,y,rx){c.save();c.globalAlpha*=.25;c.fillStyle='#1a0806';c.beginPath();c.ellipse(x,y,rx,rx*.16,0,0,7);c.fill();c.restore()}
// Arabic text: font 'Readex' (weights 200-700). Latin: 'Figtree', logo serif: 'Newsreader'
function text(c,s,x,y,size,{col=PAL.cream,weight=700,font='Readex, ReadexLatin',align='center',stroke=0,ink=INK,rtl=true}={}){c.save();c.direction=rtl?'rtl':'ltr';c.font=`${weight} ${size}px ${font}`;c.textAlign=align;c.textBaseline='middle';if(stroke){c.lineWidth=stroke;c.strokeStyle=ink;c.lineJoin='round';c.strokeText(s,x,y)}c.fillStyle=col;c.fillText(s,x,y);c.restore()}
return{INK,LW,PAL,lerp,cl,ease,wob,rnd,shape,rr,ell,line,limb,hand,shoe,eyes,mouth,tear,shadow,text,chars:{},sets:{}}})();
// default pose; characters receive T.pose({...})
T.pose=p=>({t:0,mood:'happy',talk:0,look:[0,0],blink:0,squash:0,lean:0,...Object.fromEntries(Object.entries(p).filter(e=>e[1]!==undefined))});
// draw character `name` at x,y (ground) with scale s; handles shadow, lean, squash and stretch
T.draw=(c,name,x,y,s,p)=>{p=T.pose(p);const ch=T.chars[name];c.save();c.translate(x,y);c.scale(s*(p.flip?-1:1),s);if(p.shadow!==false)T.shadow(c,0,4,ch.w*.5);c.rotate(p.lean);c.scale(1+p.squash*.6,1-p.squash);ch.draw(c,p);c.restore()};
