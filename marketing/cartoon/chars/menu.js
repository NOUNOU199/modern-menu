// "le menu القديم": the old paper menu (hero). Registers T.chars.menu and T.chars.menuFolded.
// Everything printed on the sheet goes through P(u,v) (u -1..1 left-right, v 0..1 top-bottom), so it follows wind, slump and crumple.
(()=>{
const {PAL,INK,shape,ell,rr,line,limb,hand,shoe,eyes,mouth,tear,text,wob,cl,lerp,rnd}=T;
const HW=168,PH=600,HIP=-142,AGED='#e3c583',CREASE='#c9a566',BLUE='#2146b8',SHOE='#7b4a28',TAU=Math.PI*2;
const fr=x=>x-Math.floor(x),tri=z=>Math.abs(fr(z)-.5)*4-1;
// ---------- small parts ----------
// pen-written digits, unit box 1 x 1.5
const DIG={8:c=>{c.moveTo(.5,.7);c.bezierCurveTo(0,.62,.06,.02,.5,.02);c.bezierCurveTo(.94,.02,1,.62,.5,.7);c.bezierCurveTo(-.1,.82,-.02,1.5,.5,1.5);c.bezierCurveTo(1.02,1.5,1.1,.82,.5,.7)},6:c=>{c.moveTo(.82,.06);c.bezierCurveTo(.3,.2,.06,.7,.06,1.05);c.bezierCurveTo(.06,1.65,.94,1.65,.94,1.08);c.bezierCurveTo(.94,.6,.2,.62,.08,1.05)},0:k=>{k.moveTo(.62,.06);k.bezierCurveTo(-.05,-.1,-.12,1.5,.42,1.48);k.bezierCurveTo(1.05,1.46,1.02,.02,.5,.1)},
 1:k=>{k.moveTo(.18,.4);k.lineTo(.56,.02);k.lineTo(.5,1.5)},
 2:k=>{k.moveTo(.08,.36);k.bezierCurveTo(.2,-.18,.95,-.06,.86,.45);k.bezierCurveTo(.8,.85,.3,1.1,.04,1.46);k.lineTo(.96,1.4)},
 3:k=>{k.moveTo(.1,.14);k.bezierCurveTo(.55,-.18,1.1,.3,.42,.68);k.bezierCurveTo(1.2,.72,.95,1.62,.06,1.36)},
 5:k=>{k.moveTo(.88,.04);k.lineTo(.2,.08);k.lineTo(.14,.64);k.bezierCurveTo(.75,.42,1.16,.9,.8,1.28);k.bezierCurveTo(.6,1.52,.25,1.5,.04,1.34)}};
function pen(c,s,x,y,h,col=BLUE,w=6.5){const u=h/1.5,st=u*1.16;c.save();c.translate(x-st*s.length/2,y-h/2);[...s].forEach((d,i)=>{c.save();c.translate(i*st,(i%2?-1:1)*h*.03);c.scale(u,u);c.beginPath();DIG[d]?.(c);c.restore();c.lineWidth=w;c.strokeStyle=col;c.lineCap=c.lineJoin='round';c.stroke()});c.restore()}
// thumbs-up glove (k 0..1 = how far the thumb is out)
function thumbUp(c,x,y,{s=1,flip=1,rot=0,k=1}={}){c.save();c.translate(x,y);c.scale(s*flip,s);c.rotate(rot);const o={lw:8};
 shape(c,rr(-24,-26-34*k,25,52,12),PAL.white,o);shape(c,rr(-32,-24,62,56,24),PAL.white,o);
 for(const yy of[-6,8,21])line(c,[[8,yy],[27,yy]],6);c.restore()}
function heart(c,x,y,h,rot=0,col=PAL.red){c.save();c.translate(x,y);c.rotate(rot);shape(c,k=>{k.moveTo(0,h*.8);k.bezierCurveTo(-h*1.5,-h*.2,-h*.6,-h*1.2,0,-h*.35);k.bezierCurveTo(h*.6,-h*1.2,h*1.5,-h*.2,0,h*.8);k.closePath()},col,{lw:7});c.restore()}
function tissue(c,x,y,t,wind=0,s=1){c.save();c.translate(x,y);c.scale(s,s);c.rotate(-wind*.5+wob(t,.6)*.05);const f=i=>wob(t,1.1,i*.23)*5;
 shape(c,k=>{k.moveTo(-14,-14);k.quadraticCurveTo(-34,-44,-30+f(0),-60);k.quadraticCurveTo(-12,-50,0,-62+f(1));k.quadraticCurveTo(14,-48,32,-56+f(2));k.quadraticCurveTo(30,-34,14,-14);
  k.quadraticCurveTo(38,34,54+f(3),66);k.quadraticCurveTo(34,64,24,84+f(4));k.quadraticCurveTo(4,68,-10,88+f(5));k.quadraticCurveTo(-24,68,-50+f(6),70);k.quadraticCurveTo(-34,34,-14,-14);k.closePath()},'#e9f6ff',{lw:8,shade:{color:'#bfe0f5',dx:-10,dy:-8}});
 line(c,[[-6,22],[-12,42],[-16,58]],5,'#8fbfdc');line(c,[[8,22],[14,40],[18,60]],5,'#8fbfdc');c.restore()}

// ---------- the sheet ----------
const MOOD={happy:{bend:4,droop:0,h:1},sad:{bend:16,droop:42,h:.955},cry:{bend:26,droop:20,h:.985},shock:{bend:0,droop:0,h:1.035,stiff:1},angry:{bend:-6,droop:-10,h:.99},smug:{bend:-14,droop:0,h:1},gossip:{bend:18,droop:0,h:.99},love:{bend:24,droop:8,h:1}};
function sheet(p){const t=p.t,m=MOOD[p.mood]||MOOD.happy,k=cl(p.crumple||0),wd=cl(p.wind||0,-1,1),aw=Math.abs(wd),st=m.stiff||0;
 const sob=p.mood==='cry'?Math.pow(Math.abs(wob(t,.9)),3)*.022:0,H=PH*(1-.38*k)*m.h*(1+.008*wob(t,.42)-sob),jx=st?wob(t,11)*3:p.mood==='angry'?wob(t,8)*2:0;
 const hip=HIP+k*26,bend=m.bend+wob(t,p.mood==='cry'?.35:.28)*(st?0:6);
 const P=(u,v,ns=1)=>{const d=1-v,k2=k*ns;let x=u*HW*(1-.04*k)+jx*d,y=hip-H*d+u*5*(1-st);
  x+=u*(1-st*.85)*(4*Math.sin(v*8+1)+2.4*Math.sin(v*23+u*2));y+=(v-.5)*2*(1-st*.85)*(4.5*Math.sin(u*4+.6)+2*Math.sin(u*12));
  x+=bend*Math.pow(Math.max(d,0),1.6);y+=m.droop*Math.pow(Math.abs(u),2.4)*d*d;
  if(wd){x+=wd*(92*Math.pow(Math.max(d,0),1.5)+30*(.25+d)*Math.sin(TAU*(t*1.7+v*.95)))+u*aw*9*Math.sin(TAU*(t*2.3+v*1.4));y+=aw*(18*d*d+17*(.45+.55*d)*Math.sin(TAU*(t*1.7+u*.4*Math.sign(wd)+v*.3)))}
  if(k){x+=k2*(13*Math.sin(v*15+1)+u*17*tri(v*5.3+(u>0?.35:0)));y+=k2*(11*tri(u*1.9+v*1.3+.2)-Math.abs(u)*8)}
  return[x,y]};
 // local affine at (u,v): draw fn in flat px, it is bent with the paper
 const e=.13,der=(u,v)=>{const a=P(u-e,v,.3),b=P(u+e,v,.3),g=P(u,v-e,.3),h=P(u,v+e,.3);return[(b[0]-a[0])/(2*e*HW),(b[1]-a[1])/(2*e*HW),(h[0]-g[0])/(2*e*PH),(h[1]-g[1])/(2*e*PH)]};
 const at=(c,u,v,fn)=>{c.save();c.transform(...der(u,v),...P(u,v,.5));fn(c);c.restore()};
 return{P,at,der,k,wd,H,hip}}
// outline points of the worn sheet: chewed top-left corner, folded top-right corner, nicks and rips
const EDGE=(()=>{const a=[],bite=[[0,86],[30,68],[45,35],[77,27],[93,0]],W=HW*2;
 for(let i=0;i<4;i++){const[x0,y0]=bite[i],[x1,y1]=bite[i+1],mx=(x0+x1)/2,my=(y0+y1)/2,dx=x1-x0,dy=y1-y0;for(let j=0;j<7;j++){const q=j/7,b=Math.sin(q*Math.PI)*.42;a.push([(x0+dx*q-dy*b)/W*2-1,(y0+dy*q+dx*b)/PH])}}
 for(let i=0;i<=10;i++)a.push([lerp(-.44,.6,i/10),0]);
 for(let i=0;i<=24;i++){const v=lerp(.125,1,i/24);a.push([1,v]);if(i===17)a.push([.93,v+.012])}
 for(let i=1;i<=22;i++){const u=lerp(1,-1,i/22);a.push([u,1]);if(i===11)a.push([u-.025,.957],[u-.06,.99])}
 for(let i=1;i<=22;i++){const v=lerp(1,.155,i/22);a.push([-1,v]);if(i===10)a.push([-.84,v-.012])}
 return a})();
const ROWS=[{v:.708,bar:36,old:['600','700','750'],now:'800'},{v:.797,bar:60,old:['550','600'],now:'650'},{v:.886,bar:72,old:['150','180'],now:'200'}];
function paper(c,S,p){const{P,at,k}=S,pts=EDGE.map(q=>P(...q)),path=x=>{pts.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath()};
 shape(c,path,PAL.paper,{shade:{color:PAL.paperDk,dx:-15,dy:-13}});
 c.save();c.beginPath();path(c);c.clip();
 // aged blotches along the borders
 c.fillStyle=AGED;for(const[u,v,r]of[[-1,.33,30],[-.98,.98,46],[1.02,.42,26],[.15,1.02,40],[-.2,-.01,34],[-.92,.16,40]]){at(c,u,v,x=>{x.beginPath();x.ellipse(0,0,r,r*.8,.4,0,7);x.fill()})}
 // coffee ring and oil spots
 at(c,-.66,.87,x=>{x.globalAlpha=.42;x.strokeStyle=PAL.coffee;x.lineWidth=12;x.beginPath();x.arc(0,0,64,.5,6.1);x.stroke();x.globalAlpha=.3;x.lineWidth=5;x.beginPath();x.arc(4,3,53,2,5.2);x.stroke();x.fillStyle=PAL.coffee;x.globalAlpha=.45;for(const[a,b,r]of[[74,-44,7],[88,-30,4],[-20,-82,5]]){x.beginPath();x.arc(a,b,r,0,7);x.fill()}});
 for(const[u,v,r]of[[.84,.62,15],[.7,.655,7],[.38,.968,13],[-.8,.245,9]])at(c,u,v,x=>{x.globalAlpha=.5;x.fillStyle='#d3a24a';x.beginPath();x.ellipse(0,0,r,r*.86,.5,0,7);x.fill();x.globalAlpha=.55;x.fillStyle='#fbeec5';x.beginPath();x.arc(-r*.3,-r*.3,r*.28,0,7);x.fill()});
 // old fold line between face and prices
 c.beginPath();for(let i=0;i<=12;i++)c.lineTo(...P(lerp(-1,1,i/12),.648));c.lineWidth=4;c.strokeStyle=CREASE;c.stroke();
 // crumple: facets and creases
 if(k>.02){const V=[[-1,.2],[-.4,.12],[.3,.16],[1,.24],[-.7,.42],[.1,.5],[.75,.46],[-1,.64],[-.25,.68],[.45,.7],[1,.66],[-.6,.9],[.2,.92],[.8,.88]],q=i=>P(...V[i]);
  c.globalAlpha=k*.55;[[0,1,4],[2,3,6],[4,7,8],[5,6,9],[8,11,12],[9,10,13]].forEach((f,i)=>{c.beginPath();f.forEach(n=>c.lineTo(...q(n)));c.closePath();c.fillStyle=i%2?'#fff0c4':PAL.paperDk;c.fill()});
  c.globalAlpha=k;for(const f of[[0,1,2,3],[1,4,7],[3,6,9],[7,8,9,10],[8,11],[9,13],[8,12],[4,8],[6,10]])line(c,f.map(q).length===3?[q(f[0]),q(f[1]),q(f[1])].concat([q(f[2])]):f.map(q),5,'#a97f45');c.globalAlpha=1}
 c.restore();
 // header
 at(c,.035,.089,x=>{if(p.flip)x.scale(-1,1);text(x,'le menu',0,0,54,{col:PAL.redDk,weight:'italic 600',font:'Newsreader',rtl:false})});
 // price rows
 for(const r of ROWS)at(c,0,r.v,x=>{if(p.flip)x.scale(-1,1);shape(x,rr(-148,-7,r.bar,14,7),'#a79a86',{lw:0});
  r.old.forEach((s,i)=>{const X=36-(r.old.length-1-i)*62;text(x,s,X,1,30,{col:'#7d6242',weight:700,font:'Figtree',rtl:false});line(x,[[X-28,7-i*3],[X+27,-6+i*2]],5.5,PAL.red)});
  pen(x,r.now,109,-1,31,BLUE,6)});
 // tape on the rip of the left edge
 at(c,-.83,.607,x=>{x.rotate(-.16);x.globalAlpha=.86;shape(x,k=>{k.moveTo(-36,-17);k.lineTo(38,-17);for(let i=1;i<5;i++)k.lineTo(38+(i%2?6:0),-17+i*8.5);k.lineTo(-36,17);for(let i=1;i<5;i++)k.lineTo(-36-(i%2?6:0),17-i*8.5);k.closePath()},'#fff8df',{lw:4,ink:'#b9975a'});x.globalAlpha=.6;line(x,[[-24,-7],[22,-7]],4,'#ffffff')});
 // folded corner
 const a=P(.6,0),b=P(1,.125),g=P(.63+.03*wob(p.t,.5),.118);shape(c,x=>{x.moveTo(...a);x.lineTo(...b);x.quadraticCurveTo((b[0]+g[0])/2,(b[1]+g[1])/2+4,...g);x.quadraticCurveTo((a[0]+g[0])/2-3,(a[1]+g[1])/2,...a);x.closePath()},'#fbedc6',{shade:{color:AGED,dx:-9,dy:-9},lw:9})}

// ---------- arms ----------
// default arms: u,v on the sheet (s) or free x,y; dir = finger direction
const HIPS=s=>({s:[s*.97,.9],kind:'fist',dir:s>0?Math.PI*.8:Math.PI*.2,bend:62});
function arms(p){const t=p.t,up=-Math.PI/2,L=HIPS(-1),R=HIPS(1);switch(p.mood){
 case'sad':return[{x:[-206+wob(t,.3)*4,-236],kind:'open',dir:1.72},{x:[206+wob(t,.3,.1)*4,-236],kind:'open',dir:1.42}];
 case'cry':return[p.handkerchief?{s:[-.8,.6+.012*wob(t,1.8)],kind:'fist',dir:-1.1,bend:58}:{s:[-.66,.72+.012*wob(t,1.8)],kind:'fist',dir:-.5,bend:60},{s:[.45,.178],kind:'flat',dir:Math.PI+.16+.05*wob(t,.45),bend:96,flip:1,size:1.08}];
 case'shock':return[{s:[-.87,.545],kind:'flat',dir:up+.22,bend:60},{s:[.87,.545],kind:'flat',dir:up-.22,bend:60}];
 case'angry':return[L,{x:[222+wob(t,5)*5,-548+wob(t,5,.2)*12],kind:'fist',dir:up+.15,bend:46}];
 case'smug':return[L,R];
 case'gossip':return[L,{s:[.82,.5],kind:'flat',dir:up+.12,bend:58}];
 case'love':return[{s:[-.6,.735+.008*wob(t,1.6)],kind:'flat',dir:-.35,bend:62},{s:[.86,.555],kind:'flat',dir:up-.24,bend:60}];
 default:return[L,{x:[224+wob(t,1.3)*10,-566],kind:'open',dir:up+.2+wob(t,1.3)*.26,bend:40}]}}
function arm(c,S,p,s,d){const own=p[s<0?'armL':'armR'],kind=p[s<0?'handL':'handR']||(s<0&&p.handkerchief?'fist':own?'open':d.kind),a=S.P(s*.985,.6),b=own||(d.s?S.P(...d.s):[d.x[0]+S.P(0,cl((d.x[1]-S.hip+S.H)/S.H))[0],d.x[1]+S.k*110*(d.x[1]<-400?1:.4)]),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;
 let bend=p[s<0?'bendL':'bendR'];if(bend==null){const o=cl((-dy/l*s+dx/l*.35)*1.6,-1,1);bend=o*(own||d.bend==null?cl((290-l)*.3,14,66):d.bend)}
 const ctl=[(a[0]+b[0])/2-dy/l*bend*2,(a[1]+b[1])/2+dx/l*bend*2],dir=p[s<0?'dirL':'dirR']??(own?Math.atan2(b[1]-ctl[1],b[0]-ctl[0]):d.dir);
 const flip=p[s<0?'flipL':'flipR']??(own?null:d.flip)??-s*(Math.cos(dir+Math.PI/2)<-.05?-1:1);
 limb(c,a,b,{bend});if(s<0&&p.handkerchief)tissue(c,b[0],b[1],p.t,S.wd);
 if(kind==='thumb')thumbUp(c,b[0],b[1],{flip:-s});else hand(c,b[0],b[1],{kind,dir,flip,s:own?1:d.size||1})}

// ---------- face ----------
function face(c,S,p){const{P,der,k}=S,t=p.t,md=p.mood,[ux,uy,vx,vy]=der(0,.36),[x,y]=P(0,.348),rot=(Math.atan2(uy,ux)+Math.atan2(-vx,vy))/2;
 const sh=md==='shock',R=sh?60:64,G=sh?76:71,off={cry:[.1,-.45],sad:[-.1,.5]}[md]||[0,0],q=1-cl(Math.hypot(...p.look)),look=[p.look[0]+off[0]*q,p.look[1]+off[1]*q];
 const auto=p.autoBlink!==false&&!['shock','cry','love'].includes(md)?cl(1-Math.abs(fr(t/3.4)*3.4-3.2)/.09):0,blink=Math.min(.8,Math.max(p.blink,auto)),sob=md==='cry'?wob(t,7)*1.6:0;
 c.save();c.translate(x,y);c.rotate(rot);c.scale(1-.1*k,1-.16*k);if(sh)c.translate(0,13);
 // cheeks, tired bags
 c.save();c.globalAlpha*=md==='angry'?.75:.5;c.fillStyle=md==='angry'?PAL.red:PAL.pink;for(const s of[-1,1]){c.beginPath();c.ellipse(s*(G+42),84,27,17,0,0,7);c.fill()}c.restore();
 for(const s of[-1,1])line(c,[[s*(G-30),76],[s*G,90],[s*(G+30),74]],5,'#b98d50');
 c._skin=PAL.paper;// friendly round eyes and soft brows when happy; the raised hand hides one brow when crying
 const own=md==='happy'||(md==='cry'&&!p.armR);eyes(c,0,0,R,G,{mood:md==='happy'?'plain':md,look,blink,t,brows:!own});
 if(own)for(const s of md==='cry'?[-1]:[-1,1]){c.save();c.translate(s*G,-R*(md==='cry'?1.5:1.55));c.rotate(s*(md==='cry'?.55:.14));line(c,[[-R*.7,R*.08],[0,-R*(md==='cry'?.24:.34)],[R*.7,R*.08]],14);c.restore()}
 const my=122-(sh?6:0)-22*k;
 if(md==='cry'){const w=43;c.save();c.translate(sob,my);c.rotate(wob(t,5.3)*.035);mouth(c,0,0,w,{mood:'cry',talk:Math.max(p.talk,.34+.1*wob(t,.9))});c.restore();
  if(p.talk<.5)line(c,[[-18+sob*2,my+48],[sob,my+56+wob(t,6)*3],[18+sob*2,my+48]],6);
  // water standing in the eyes
  for(const s of[-1,1]){c.save();c.translate(s*G,0);c.beginPath();c.ellipse(0,0,R*.9-4,R-4,0,0,7);c.clip();c.beginPath();c.rect(-R,-R,R*2,R*1.76);c.clip();c.beginPath();c.moveTo(-R,R);for(let i=0;i<=8;i++)c.lineTo(-R+i*R/4,R*.4+wob(t,1.2,i*.17+s*.2)*4);c.lineTo(R,R);c.closePath();c.globalAlpha*=.72;c.fillStyle=PAL.tear;c.fill();c.globalAlpha=1;c.lineWidth=5;c.strokeStyle='#fff';c.stroke();c.restore()}
 }else mouth(c,0,my,sh?46:md==='love'?44:md==='happy'?52:48,{mood:md,talk:p.talk});
 if(md==='cry')streams(c,t,R,G,p.tears??1);
 c.restore()}
function streams(c,t,R,G,n){if(n<=0)return;for(const s of[-1,1]){const x0=s*(G+8),L=150*cl(n),y0=R*.74,w=i=>wob(t,1.7,i*.21+s*.1)*3.5*Math.min(1,i/3);
  // waterfall down the cheek and off the side of the sheet (keeps the prices readable)
  const N=9,q0=i=>Math.pow(i/N,2.1),cx=i=>x0+s*q0(i)*78,y=i=>y0+L*i/N,p=k=>{k.moveTo(cx(0)-20,y0);for(let i=1;i<=N;i++)k.lineTo(cx(i)-17+w(i),y(i));k.quadraticCurveTo(cx(N)-6,y0+L+30+w(3),cx(N)+17+w(N),y0+L);for(let i=N-1;i>0;i--)k.lineTo(cx(i)+17+w(i),y(i));k.lineTo(cx(0)+20,y0)};
  shape(c,p,PAL.tear,{lw:0});shape(c,p,null,{lw:7});c.save();c.beginPath();p(c);c.clip();for(let i=0;i<4;i++){const q=fr(t*1.25+i/4+(s>0?.12:0)),o=(i%2)*11-6,j=q*N;line(c,[[cx(Math.max(0,j-1.2))+o,y(j-1.2)],[cx(j)+o,y(j)]],7,'#dcf3ff')}c.restore();
  // drops falling from the stream, and drops sprayed sideways (they pop in and out by size, never see-through)
  for(let i=0;i<2;i++){const q=fr(t*.95+i/2+(s>0?.27:0));tear(c,cx(N)+s*(10+q*34),y0+L+22+q*q*250,.85*cl((1-q)*5)*cl(n)+.001)}
  for(let i=0;i<3;i++){const q=fr(t*.9+i/3+(s>0?.16:0)),X=s*(G+R*.8+q*(96+18*i)),Y=-R*.25-q*(150+i*20)+q*q*330;c.save();c.translate(X,Y);c.rotate(-s*(1-q*1.5)*1.1);tear(c,0,0,(.62+.12*i)*cl(q*7)*cl((1-q)*5)*cl(n)+.001);c.restore()}}}

// ---------- mood extras around the head ----------
function extras(c,S,p){const t=p.t,{P}=S;
 if(p.mood==='shock')for(const s of[-1,1])for(let i=0;i<3;i++){const b=P(s*(1-.1*i),.07+.12*(2-i)),q=fr(t*1.1+i*.31+(s>0?.15:0)),r=30+q*34;c.save();const a=[-.35,-.75,-1.2][i];c.translate(b[0]+s*Math.cos(a)*r+(s*8),b[1]+Math.sin(a)*r);c.rotate(s*(Math.PI/2+a)+Math.PI*0);tear(c,0,0,.001+cl(q*6)*cl((1-q)*4));c.restore()}
 if(p.mood==='angry')for(const s of[-1,1])for(let i=0;i<2;i++){const q=fr(t*.9+i/2),b=P(s*1.02,.2);c.save();c.translate(b[0]+s*(20+q*52),b[1]-q*46);const r=.001+(.4+q*.6)*cl(q*6)*cl((1-q)*4);c.scale(r,r);shape(c,k=>{ell(-16,4,20,18)(k);ell(14,2,24,22)(k);ell(0,-14,20,18)(k)},'#fff',{lw:14});shape(c,k=>{ell(-16,4,20,18)(k);ell(14,2,24,22)(k);ell(0,-14,20,18)(k)},'#fff',{lw:0});c.restore()}
 if(p.mood==='love')for(let i=0;i<4;i++){const q=fr(t*.42+i/4),s=i%2?1:-1,b=P(s*.95,.3);c.save();heart(c,b[0]+s*(26+q*24)+wob(t,.8,i*.3)*9,b[1]-q*250+30,(15+8*q+4*(i%3))*cl(q*6)*cl((1-q)*5)+.001,wob(t,.6,i*.2)*.25,i%3?PAL.red:PAL.pink);c.restore()}}

T.chars.menu={w:460,h:760,draw(c,p){const S=sheet(p),t=p.t,A=arms(p),kn=S.k*16;
 // legs and old shoes
 for(const s of[-1,1]){const h=S.P(s*.36,.98),f=p.mood==='sad'?-1:1,fx=s*62;limb(c,[h[0],h[1]-6],[fx,-30],{bend:s*(p.mood==='sad'?6:-6-kn),w:18});
  shape(c,rr(fx-16,-62,32,26,7),'#d9c9a8',{lw:7});shoe(c,fx-s*f*2,0,{flip:s*f,col:SHOE,s:1.14});c.save();c.translate(fx-s*f*2,0);c.scale(s*f*1.14,1.14);shape(c,ell(33,-20,9,6,.2),'#c08a55',{lw:4});line(c,[[2,-34],[12,-25]],5,PAL.cream);line(c,[[-7,-34],[3,-25]],5,PAL.cream);c.restore()}
 if(p.mood!=='shock')extras(c,S,p);
 paper(c,S,p);face(c,S,p);if(p.mood==='shock')extras(c,S,p);
 arm(c,S,p,-1,A[0]);arm(c,S,p,1,A[1])}};

// ---------- final gag: folded wad under the table leg ----------
// Leg contact: put the bottom of the leg at x = 0, y = -92 (y = -81 when press = 1); leg up to about 90 wide. Extras: thumb (true or 0..1), press 0..1.
T.chars.menuFolded={w:300,h:120,draw(c,p){const t=p.t,pr=cl(p.press||0)*8+wob(t,.35)*.8,th=p.thumb===true?1:cl(+p.thumb||0),W=128;
 const top=x=>-104+(12+pr)*Math.exp(-Math.pow(x/60,4))+Math.max(0,pr)*.4; // flat dent in the middle, where the leg stands
 // hands behind the wad
 const L=p.armL||[-158,-34+wob(t,.5)*1.5],R=p.armR||[lerp(158,164,th),lerp(-34,-62,th)+wob(t,.5,.3)*1.5];
 for(const[s,q]of[[-1,L],[1,R]])limb(c,[s*(W-14),-42],q,{bend:s*-4,w:13});
 const body=k=>{k.moveTo(-W-4,-12);k.quadraticCurveTo(-W-16,-30,-W-3,-44);k.quadraticCurveTo(-W-14,-62,-W+2,-76);k.quadraticCurveTo(-W-6,-96,-W+16,top(-W));for(let x=-W+24;x<=W-24;x+=8)k.lineTo(x,top(x));k.lineTo(W-12,top(W));k.quadraticCurveTo(W+8,-94,W-1,-76);k.quadraticCurveTo(W+15,-60,W+3,-44);k.quadraticCurveTo(W+17,-28,W+4,-12);k.quadraticCurveTo(W,-2,W-14,-2);k.lineTo(-W+14,-2);k.quadraticCurveTo(-W,-2,-W-4,-12);k.closePath()};
 shape(c,body,PAL.paper,{lw:10,shade:{color:PAL.paperDk,dx:-8,dy:-12}});
 c.save();c.beginPath();body(c);c.clip();
 c.globalAlpha=.42;c.strokeStyle=PAL.coffee;c.lineWidth=8;c.beginPath();c.arc(-118,-20,36,0,7);c.stroke();c.globalAlpha=1;
 // folded layers seen from the side
 for(const[y,a,b]of[[-76,-W,-74],[-44,-W-6,-80],[-20,-W-6,-60],[-76,74,W],[-44,80,W+6],[-20,64,W+6]])line(c,[[a,y],[(a+b)/2,y+4],[b,y+1]],5,'#a97f45');
 c.restore();
 const put=(x,y,fn)=>{c.save();c.translate(x,y);if(p.flip)c.scale(-1,1);fn();c.restore()};put(102,-60,()=>pen(c,'800',0,0,20,BLUE,4.5));put(-93,-60,()=>{c.rotate(-.05);text(c,'le menu',0,0,19,{col:PAL.redDk,weight:'italic 700',font:'Newsreader',rtl:false})});
 // face
 const q=1-cl(Math.hypot(...p.look)),look=[p.look[0],p.look[1]-.72*q],md=p.mood==='happy'?'smug':p.mood;c._skin=PAL.paper;
 const y=-50+pr*.3;for(const s of[-1,1]){c.save();c.globalAlpha*=.5;c.fillStyle=PAL.pink;c.beginPath();c.ellipse(s*60,y+24,11,7,0,0,7);c.fill();c.restore()}
 const hp=p.mood==='happy',fs=hp?.52:.45;c.save();c.translate(0,y+(hp?-1:5));c.scale(fs,fs);
 eyes(c,0,0,52,58,{mood:p.mood==='happy'?'sad':p.mood,look,blink:Math.min(.8,p.blink),t,brows:p.mood!=='happy'});
 if(p.mood==='happy')for(const s of[-1,1])line(c,[[s*30,-60],[s*62,-70],[s*96,-54]],14);
 mouth(c,2,62,28,{mood:md,talk:p.talk*.42});c.restore();
 hand(c,L[0],L[1],{kind:p.handL||'open',dir:Math.PI+.25,s:.56,flip:-1});
 if(th>0)thumbUp(c,R[0],R[1],{s:.62+.14*th,flip:-1,k:th,rot:-.08+wob(t,1)*.03});else hand(c,R[0],R[1],{kind:p.handR||'open',dir:-.25,s:.56,flip:1})}};
})();
