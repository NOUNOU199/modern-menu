// The cartoon Modern Menu app: T.dish, T.phone, T.qr, T.app.{photos,order,kitchen,price,sales}. Needs lib.js only.
// T.dish / T.phone / T.qr: x,y is always the CENTRE. Screens draw in 0..400 x 0..860 and depend only on u (seconds).
(()=>{
const {INK,PAL,lerp,cl,ease,wob,rnd,shape,rr,ell,line,limb,hand,text}=T,TAU=Math.PI*2,L=7,CARD='#fffaf0',ORANGE='#f2542d',NIGHT='#0f342c';
// ---------- helpers ----------
const back=(k,s=1.9)=>{k=cl(k);return 1+(s+1)*Math.pow(k-1,3)+s*Math.pow(k-1,2)};
const pop=(u,t0,d=.32)=>u<=t0?0:back((u-t0)/d,2.2);                       // 0 -> overshoot -> 1
const thump=(u,t0,d=.4,n=2)=>{const k=(u-t0)/d;return k<0||k>1?0:Math.sin(k*Math.PI*n)*(1-k)}; // damped bounce around 0
const seg=(u,a,b)=>ease((u-a)/(b-a));
const at=(c,x,y,s,fn,rot=0,sy=s)=>{if(Math.abs(s)<.012||Math.abs(sy)<.012)return;c.save();c.translate(x,y);if(rot)c.rotate(rot);c.scale(s,sy);fn(c);c.restore()};
const F='Readex, ReadexLatin';
const width=(c,s,size,w=700)=>{c.save();c.font=`${w} ${size}px ${F}`;const r=c.measureText(s).width;c.restore();return r};
const fit=(c,s,size,max,w=700)=>Math.min(size,size*max/width(c,s,size,w));
const la=(c,s,x,y,size,o={})=>text(c,s,x,y,o.max?fit(c,s,size,o.max):size,{rtl:false,col:INK,...o});
const ar=(c,s,x,y,size,o={})=>text(c,s,x,y,o.max?fit(c,s,size,o.max):size,{rtl:true,col:INK,...o});
// "800 DA" centred on x (align -1 = starts at x, 1 = ends at x)
function money(c,n,x,y,size,{col=PAL.red,da=.62,align=0,stroke=0,ink=INK}={}){const g=size*.2,ds=Math.max(26,size*da),a=n?width(c,n,size):0,b=width(c,'DA',ds),w=a+g+b,x0=x-w/2-align*w/2,o={col,align:'left',stroke,ink};
 if(n)la(c,n,x0,y,size,o);la(c,'DA',x0+a+g,y+(size-ds)*.24,ds,o);return w}
function tick(c,x,y,r,k=1,col=PAL.mint){if(k<=0)return;at(c,x,y,k,c=>{shape(c,ell(0,0,r,r),col,{lw:Math.max(5,r*.16),shade:{color:'#1f8a61',dx:-r*.14,dy:-r*.14}});const p=[[-r*.46,r*.04],[-r*.12,r*.4],[r*.5,-r*.38]];
 c.save();c.beginPath();c.moveTo(...p[0]);c.lineTo(...p[1]);c.lineTo(...p[2]);c.lineCap=c.lineJoin='round';c.lineWidth=r*.3;c.strokeStyle='#fff';c.stroke();c.restore()})}
function spark(c,x,y,r,k=1,col='#fff7d6',rot=0){at(c,x,y,k,c=>shape(c,q=>{for(let i=0;i<8;i++){const a=i*TAU/8,R=i%2?r*.34:r;q[i?'lineTo':'moveTo'](Math.cos(a)*R,Math.sin(a)*R)}q.closePath()},col,{lw:5}),rot)}
function steam(c,x,y,t,s=1){for(let i=-1;i<=1;i++){const k=(t*.6+(i+1)*.37)%1,px=x+i*34*s,py=y-k*26*s,h=34*s,a=cl(Math.min(k*4,(1-k)*2.4)),w=wob(t,.8,i*.3)*5*s,pts=q=>{q.moveTo(px,py);q.bezierCurveTo(px-14*s+w,py-h*.35,px+14*s+w,py-h*.65,px,py-h)};
  c.save();c.globalAlpha*=a;c.lineCap='round';for(const[lw,col]of[[15,'#a98873'],[8,'#fff']]){c.beginPath();pts(c);c.lineWidth=lw*s;c.strokeStyle=col;c.stroke()}c.restore()}}
function confetti(c,u,t0,x,y,n=44,pw=520){const t=u-t0;if(t<=0)return;const C=[PAL.red,PAL.gold,PAL.fry,'#fff',PAL.pink,PAL.sky,PAL.green];for(let i=0;i<n;i++){const a=-Math.PI/2+(rnd(i+1)-.5)*2.5,v=pw*(.45+rnd(i*3+2)*.95),d=1-Math.exp(-t*2.6),px=x+Math.cos(a)*v*d/1.5+wob(t,.7,rnd(i))*10,py=y+Math.sin(a)*v*d+t*t*150,r=9+rnd(i*7)*7;
  c.save();c.translate(px,py);c.rotate(rnd(i*5)*6+t*(4+rnd(i)*5));c.scale(1,Math.cos(t*7+i));if(i%3)shape(c,rr(-r,-r*.55,r*2,r*1.1,3),C[i%7],{lw:3.5});else shape(c,ell(0,0,r*.7,r*.7),C[i%7],{lw:3.5});c.restore()}}
// a gloved finger whose TIP is at x,y; k = press 0..1. Short red sleeve, so it never hides the menu
function finger(c,x,y,k=0,{s=1.25,rot=lerp(-.32,.22,cl((x-270)/90))}={}){const S=s*lerp(1.06,.94,k),X=x+(1-k)*10,Y=y+(1-k)*16,lx=-6*S,ly=-64*S,ox=X-(Math.cos(rot)*lx-Math.sin(rot)*ly),oy=Y-(Math.sin(rot)*lx+Math.cos(rot)*ly),wx=ox-Math.sin(rot)*30*S,wy=oy+Math.cos(rot)*30*S;
 at(c,wx,wy,S,c=>{shape(c,rr(-21,0,42,40,12),PAL.red,{lw:8,shade:{color:PAL.redDk,dx:-8,dy:-6}});shape(c,rr(-27,-8,54,22,11),'#fff',{lw:8})},rot);hand(c,ox,oy,{kind:'point',dir:-Math.PI/2+rot,s:S})}
// moves along keys [t,x,y] and presses at each time in taps
function tapper(c,u,keys,taps){if(u<keys[0][0]||u>keys[keys.length-1][0])return;let i=0;while(i<keys.length-2&&u>keys[i+1][0])i++;const a=keys[i],b=keys[i+1],k=seg(u,a[0],b[0]),x=lerp(a[1],b[1],k),y=lerp(a[2],b[2],k);let p=0;
 for(const t of taps){const d=u-t;p=Math.max(p,d<0?cl(1+d/.1):cl(1-(d-.08)/.12));if(d>=0&&d<.34){const q=d/.34,h=pos(keys,t);c.save();c.globalAlpha*=1-q;for(let j=0;j<8;j++){const e=j*TAU/8+.2,r0=24+q*30,r1=r0+20*(1-q*.4);line(c,[[h[0]+Math.cos(e)*r0,h[1]+Math.sin(e)*r0],[h[0]+Math.cos(e)*r1,h[1]+Math.sin(e)*r1]],7,INK)}c.restore()}}
 finger(c,x,y,p)}
const pos=(keys,t)=>{let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;const a=keys[i],b=keys[i+1],k=seg(t,a[0],b[0]);return[lerp(a[1],b[1],k),lerp(a[2],b[2],k)]};
const press=(u,t)=>1-.09*cl(1-Math.abs(u-t-.03)/.1)+.06*thump(u,t+.1,.35);

// ---------- food ----------
function plate(c,rx=100,ry=62,y=12){shape(c,ell(0,y+9,rx,ry),'#cfd8dc',{lw:9});shape(c,ell(0,y,rx,ry),'#fff',{lw:9});shape(c,ell(0,y,rx*.76,ry*.72),'#eef3f4',{lw:0});c.save();c.beginPath();c.ellipse(0,y,rx*.76,ry*.72,0,0,TAU);c.lineWidth=4;c.strokeStyle='#c3ced3';c.stroke();c.restore()}
const leaf=(c,x,y,r,a,col='#3fae5a')=>at(c,x,y,1,c=>{shape(c,q=>{q.moveTo(-r,0);q.quadraticCurveTo(0,-r*.95,r,0);q.quadraticCurveTo(0,r*.95,-r,0);q.closePath()},col,{lw:5});line(c,[[-r*.5,0],[r*.5,0]],3,'#22703a')},a);
function sausage(c,x,y,a,l=62){at(c,x,y,1,c=>{const p=[[-l,6],[0,-15],[l,6]],dn=d=>p.map(q=>[q[0]*(1-Math.abs(d)*.006),q[1]+d]);
  for(const s of[-1,1])line(c,[[s*l,6],[s*(l+18),9]],11);line(c,p,34);line(c,p,21,'#a52d20');line(c,dn(-2.5),16,'#dc4a30');
  for(const q of[-34,-8,18])line(c,[[q,-9+Math.abs(q)*.1],[q+9,4+Math.abs(q)*.1]],5,'#7a1d17');line(c,[[-l*.7,-5],[-l*.35,-10.5],[0,-12.5]],4.5,'#ffb29b')},a)}
const D={
 merguez(c){plate(c,102,66,10);leaf(c,-82,4,15,.9);[[-2,-24,-.12],[6,2,-.1],[-4,28,-.08],[4,54,-.05]].forEach(q=>sausage(c,q[0],q[1]-4,q[2],[44,54,54,44][Math.round((q[1]+24)/26)]));leaf(c,74,-18,15,-.8);shape(c,ell(80,30,11,8.5),'#ffd84d',{lw:5})},
 frites(c){const f=[[-58,-24,-.36,96],[-34,-40,-.2,112],[-10,-46,-.07,118],[16,-44,.08,116],[40,-36,.22,110],[62,-20,.4,92],[-46,-8,-.24,92],[-20,-20,-.1,100],[6,-24,.03,104],[30,-18,.14,98],[50,-4,.28,88]];
  f.forEach((q,i)=>at(c,q[0],q[1]+30,1,c=>{shape(c,rr(-12,-q[3]*.62,24,q[3],6),i<6?'#f7b32b':PAL.fry,{lw:7});line(c,[[-4,-q[3]*.62+12],[-4,-q[3]*.62+42]],5,'#fff0a8')},q[2]));
  const box=q=>{q.moveTo(-76,14);q.quadraticCurveTo(0,46,76,14);q.lineTo(56,82);q.quadraticCurveTo(0,96,-56,82);q.closePath()};shape(c,box,PAL.red,{lw:9,shade:{color:PAL.redDk,dx:-14,dy:-6}});c.save();c.beginPath();box(c);c.clip();for(const x of[-46,0,46])line(c,[[x*1.08,10],[x*.78,100]],15,'#fff3d9');c.restore();shape(c,box,null,{lw:9})},
 brochettes(c){plate(c,102,62,14);leaf(c,-70,34,16,.4);leaf(c,72,-8,16,-.5);const cube=(x,col,dk,w=30,h=38)=>shape(c,rr(x-w/2,-h/2,w,h,9),col,{lw:7,shade:{color:dk,dx:-5,dy:-6}});
  for(const[y,a]of[[-18,-.16],[24,-.1]])at(c,0,y,1,c=>{line(c,[[-104,0],[102,0]],12);line(c,[[-102,0],[100,0]],5,'#e2b46a');cube(-58,'#8c4a26','#64311a',34);cube(-30,'#e23b30','#a92127',22,34);cube(-3,'#9b532b','#6d371d',34);cube(25,'#49b35c','#2c7d3f',22,34);cube(53,'#8c4a26','#64311a',34);for(const x of[-64,-9,47])line(c,[[x,-9],[x+9,-10]],5,'#d99767')},a)},
 burger(c){shape(c,rr(-82,42,164,38,18),'#e79a3f',{lw:9,shade:{color:'#c0742a',dx:-6,dy:-12}});shape(c,rr(-90,16,180,32,16),'#74371f',{lw:9,shade:{color:'#54240f',dx:-6,dy:-9}});
  shape(c,q=>{q.moveTo(-88,6);q.lineTo(88,6);q.lineTo(58,18);q.lineTo(38,38);q.lineTo(14,18);q.lineTo(-30,18);q.lineTo(-46,30);q.lineTo(-62,18);q.closePath()},'#ffd23f',{lw:7});
  shape(c,q=>{q.moveTo(-94,-4);for(let i=0;i<7;i++){const x=-94+i*27;q.quadraticCurveTo(x+6,18,x+13.5,8);q.quadraticCurveTo(x+20,-4,x+27,2)}q.lineTo(92,-16);q.lineTo(-92,-16);q.closePath()},'#62bf4b',{lw:7});
  shape(c,rr(-80,-24,160,16,8),PAL.red,{lw:7});const bun=q=>{q.moveTo(-88,-20);q.bezierCurveTo(-90,-106,90,-106,88,-20);q.quadraticCurveTo(0,-10,-88,-20);q.closePath()};shape(c,bun,'#f0a94a',{lw:9,shade:{color:'#cf7f2f',dx:-14,dy:-12}});
  line(c,[[-62,-46],[-50,-66],[-26,-74]],9,'#ffe0a3');for(const[x,y,a]of[[-6,-62,.3],[24,-68,-.4],[50,-48,.5],[14,-42,-.2],[-28,-44,.4]])shape(c,ell(x,y,7,4.5,a),'#fff3d0',{lw:3})},
 salade(c){for(const[x,y,r,a]of[[-66,-14,34,-.7],[-34,-34,38,-1.2],[4,-40,40,-1.6],[42,-32,38,-2],[70,-12,34,-2.5]])leaf(c,x,y,r,a,r%4?'#5cc257':'#3fa648');
  shape(c,ell(-34,-12,24,22),PAL.red,{lw:7});shape(c,ell(-40,-20,6,5),'#ffb0a0',{lw:0});shape(c,ell(22,-18,25,19),'#c9f0a4',{lw:7});for(const a of[0,2.1,4.2])shape(c,ell(22+Math.cos(a)*9,-18+Math.sin(a)*7,3.5,3),'#6fae4a',{lw:0});shape(c,ell(58,0,16,14),'#3a2a4a',{lw:7});shape(c,ell(-6,4,16,13),'#3a2a4a',{lw:7});
  const b=q=>{q.moveTo(-98,8);q.quadraticCurveTo(0,30,98,8);q.quadraticCurveTo(86,82,34,84);q.lineTo(-34,84);q.quadraticCurveTo(-86,82,-98,8);q.closePath()};shape(c,b,'#fff',{lw:9,shade:{color:'#cfd8dc',dx:-16,dy:-10}});c.save();c.beginPath();b(c);c.clip();line(c,[[-98,38],[0,60],[98,38]],12,PAL.mint);c.restore();shape(c,b,null,{lw:9})},
 jus(c,t){line(c,[[14,-20],[40,-98],[66,-104]],19);line(c,[[14,-20],[40,-98],[66,-104]],9,PAL.red);const g=q=>{q.moveTo(-52,-64);q.lineTo(52,-64);q.lineTo(38,78);q.quadraticCurveTo(0,92,-38,78);q.closePath()};shape(c,g,'#e8f8ff',{lw:0});c.save();c.beginPath();g(c);c.clip();const w=wob(t,.6)*3;shape(c,q=>{q.moveTo(-70,-38+w);q.quadraticCurveTo(-26,-50-w,0,-38);q.quadraticCurveTo(28,-26+w,70,-38-w);q.lineTo(70,110);q.lineTo(-70,110);q.closePath()},'#ff9d1f',{lw:0});
  c.fillStyle='#f27f0c';c.beginPath();c.moveTo(60,-60);c.lineTo(24,-60);c.lineTo(14,110);c.lineTo(60,110);c.fill();for(const[x,y,r]of[[-14,6,7],[6,34,5],[-22,46,5]])shape(c,ell(x,y+wob(t,.5,x)*5,r,r),'#ffc873',{lw:0});c.restore();line(c,[[-34,-22],[-28,40]],10,'#fff');shape(c,g,null,{lw:9});
  at(c,-46,-62,1,c=>{shape(c,ell(0,0,33,33),'#ff9d1f',{lw:8});shape(c,ell(0,0,23,23),'#ffe08a',{lw:0});for(let i=0;i<6;i++){const a=i*TAU/6+.2;line(c,[[0,0],[Math.cos(a)*22,Math.sin(a)*22]],4,'#ff9d1f')}},.2)},
 pizza(c){shape(c,ell(0,16,102,70),'#b9672a',{lw:9});shape(c,ell(0,6,102,70),'#e8a24a',{lw:9,shade:{color:'#cc7f30',dx:-10,dy:-8}});shape(c,ell(0,4,82,54),'#d8412b',{lw:5});shape(c,ell(0,3,76,49),'#ffd257',{lw:0});for(let i=0;i<3;i++){const a=i*Math.PI/3+.25;line(c,[[Math.cos(a)*82,4+Math.sin(a)*54],[-Math.cos(a)*82,4-Math.sin(a)*54]],4,'#c9812a')}
  for(const[x,y]of[[-40,-12],[2,-28],[42,-8],[20,26],[-26,26]]){shape(c,ell(x,y,17,13),'#cf3b2a',{lw:6});shape(c,ell(x-4,y-4,5,3),'#ff9d86',{lw:0})}for(const[x,y]of[[-8,2],[-58,10],[54,20],[24,-34]])shape(c,ell(x,y,8,6.5),'#3a2a4a',{lw:4});leaf(c,-18,-20,11,.5);leaf(c,40,12,11,-.5)}};
const HOT={merguez:-34,brochettes:-34,burger:-92,pizza:-54,frites:-86};
T.dish=(c,name,x,y,s=1,{t=0,steam:st=true}={})=>{const f=D[name];if(!f)return;c.save();c.translate(x,y);c.scale(s,s);f(c,t);if(st&&HOT[name]!=null&&s>=.5)steam(c,0,HOT[name],t,1);c.restore()};

// ---------- QR, ticket, small things ----------
T.qr=(c,x,y,size)=>{const n=17,m=size/(n+2),x0=x-size/2+m,y0=y-size/2+m;c.save();shape(c,rr(x-size/2,y-size/2,size,size,m*1.4),'#fff',{lw:Math.max(4,size*.03)});c.fillStyle=INK;
 const f=(a,b)=>(a<8&&b<8)||(a>n-9&&b<8)||(a<8&&b>n-9);for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(!f(i,j)&&rnd(i*7.31+j*3.77+i*j*.913)>.46){c.beginPath();c.roundRect(x0+i*m,y0+j*m,m*1.03,m*1.03,m*.25);c.fill()}
 for(const[a,b]of[[0,0],[n-7,0],[0,n-7]]){const X=x0+a*m,Y=y0+b*m;c.fillStyle=INK;c.beginPath();c.roundRect(X,Y,m*7,m*7,m*1.6);c.fill();c.fillStyle='#fff';c.beginPath();c.roundRect(X+m,Y+m,m*5,m*5,m);c.fill();c.fillStyle=PAL.red;c.beginPath();c.roundRect(X+m*2,Y+m*2,m*3,m*3,m*.8);c.fill()}c.restore()};
const zig=(x,y,w,h,n=9,d=12)=>q=>{q.moveTo(x,y);q.lineTo(x+w,y);q.lineTo(x+w,y+h);for(let i=1;i<=n*2;i++)q.lineTo(x+w-w*i/(n*2),y+h+(i%2?d:0));q.closePath()};
function ticket(c){shape(c,rr(-112,-176,224,352,32),'#2f3440',{lw:10});shape(c,rr(-94,-152,188,300,16),'#fff',{lw:0});la(c,'Table 04',0,-116,38,{max:170});T.qr(c,0,8,166);shape(c,rr(-70,108,140,26,13),PAL.green,{lw:0});T.hand(c,6,186,{kind:'fist',dir:0,s:1.15})}
function pot(c,t,s=1){c.save();c.scale(s,s);const lid=Math.abs(wob(t,1.5))*9;steam(c,0,-66-lid,t,1.25);for(const k of[-1,1])shape(c,rr(k*78-18,-16,36,24,11),'#e0a13a',{lw:8});shape(c,rr(-76,-32,152,104,[8,8,40,40]),'#d9692f',{lw:9,shade:{color:'#a9471d',dx:-18,dy:-10}});line(c,[[-54,-8],[-52,28]],11,'#ffb27d');
 at(c,0,-34-lid,1,c=>{shape(c,q=>{q.moveTo(-84,2);q.quadraticCurveTo(0,-56,84,2);q.closePath()},PAL.red,{lw:9,shade:{color:PAL.redDk,dx:-12,dy:-6}});shape(c,ell(0,-36,14,12),PAL.gold,{lw:8})},wob(t,1.5,.2)*.05);c.restore()}
function coin(c,x,y,r,rot=0){at(c,x,y,1,c=>{shape(c,ell(0,r*.2,r,r*.68),'#c98a1e',{lw:6});shape(c,ell(0,0,r,r*.68),'#ffd04a',{lw:6});shape(c,ell(0,0,r*.66,r*.42),'#f3ae2b',{lw:0});line(c,[[-r*.55,-r*.3],[-r*.3,-r*.46],[0,-r*.5]],5,'#fff3b8')},rot)}
function crown(c,x,y,s,rot=0){at(c,x,y,s,c=>{shape(c,q=>{q.moveTo(-46,22);q.lineTo(-54,-26);q.lineTo(-24,-4);q.lineTo(0,-40);q.lineTo(24,-4);q.lineTo(54,-26);q.lineTo(46,22);q.closePath()},'#ffd04a',{lw:8,shade:{color:'#e39f22',dx:-10,dy:-4}});for(const[a,b]of[[-54,-28],[0,-42],[54,-28]])shape(c,ell(a,b,8,8),PAL.red,{lw:5});line(c,[[-34,10],[34,10]],6,'#fff3b8')},rot)}
function button(c,s,x,y,w,h,col,dk,size,k=1){at(c,x,y,k,c=>{shape(c,rr(-w/2,-h/2+10,w,h,h*.36),dk,{lw:8});shape(c,rr(-w/2,-h/2,w,h,h*.36),col,{lw:8});line(c,[[-w/2+34,-h/2+17],[w*.12,-h/2+17]],7,'rgba(255,255,255,.55)');la(c,s,0,4,size,{col:'#fff',max:w-34,stroke:6})})}
const bg=(c,col=PAL.cream)=>{c.fillStyle=col;c.fillRect(-10,-10,420,880)};
function dots(c){c.save();c.fillStyle='#f8e3b6';for(let i=0;i<9;i++)for(let j=0;j<18;j++){c.beginPath();c.arc(i*52+(j%2?26:0)-8,j*52+4,6,0,7);c.fill()}c.restore()}
function head(c,s,h=108,size=52,o={}){shape(c,rr(-20,-40,440,h+40,0),PAL.green,{lw:L+1,shade:{color:'#0f342c',dx:0,dy:-12}});if(s)la(c,s,200,h/2+4,size,{col:PAL.gold,max:340,...o})}

// ---------- phone ----------
T.phone=(c,{x,y,h,tilt=0,screen,glow=0}={})=>{const k=h/924,W=446,H=924,lw=Math.max(8,11/k);c.save();c.translate(x,y);
 if(glow>0){c.save();c.globalAlpha*=cl(glow);const g=c.createRadialGradient(0,0,h*.22,0,0,h*.78);g.addColorStop(0,'rgba(255,236,160,.95)');g.addColorStop(.55,'rgba(255,220,120,.45)');g.addColorStop(1,'rgba(255,220,120,0)');c.fillStyle=g;c.fillRect(-h,-h,h*2,h*2);c.restore()}
 c.rotate(tilt);c.scale(k,k);
 for(const[bx,by,bh]of[[W/2+4,-190,96],[-W/2-14,-230,60],[-W/2-14,-150,60]])shape(c,rr(bx,by,18,bh,7),'#3d5666',{lw:lw*.8});
 shape(c,rr(-W/2+7,-H/2+14,W,H,68),'#111b22',{lw});shape(c,rr(-W/2,-H/2,W,H,68),'#2c3f4c',{lw,shade:{color:'#1c2a34',dx:-9,dy:-9}});
 line(c,[[-W/2+13,-H/2+150],[-W/2+13,-H/2+74]],7,'#7d9bab');line(c,[[-W/2+13,-H/2+178],[-W/2+13,-H/2+186]],7,'#7d9bab');
 c.save();c.beginPath();c.roundRect(-200,-430,400,860,44);c.clip();c.translate(-200,-430);bg(c);screen?.(c);
 c.globalAlpha*=.07;c.fillStyle='#fff';c.beginPath();c.moveTo(250,-10);c.lineTo(330,-10);c.lineTo(90,870);c.lineTo(10,870);c.fill();c.beginPath();c.moveTo(352,-10);c.lineTo(376,-10);c.lineTo(136,870);c.lineTo(112,870);c.fill();c.restore();
 shape(c,rr(-200,-430,400,860,44),null,{lw:lw*.8});
 shape(c,ell(0,-444,8,8),'#0b1318',{lw:4});shape(c,ell(-2,-446,3,3),'#8fe0ff',{lw:0});c.restore()};

// ---------- screens ----------
const app=T.app={};
const MENU=[['merguez','مرقاز','Merguez','800','#ffd27a'],['frites','فريت','Frites','200','#ff9d86'],['brochettes','بروشات','Brochettes','900','#a9e0c0'],['burger','برغر','Burger','650','#9fdcec']];
app.photos=(c,u)=>{const k=ease((u-1.64)/.3)-ease((u-2.64)/.3),fr=k>.5,sc=36*seg(u,.8,1.15)*(1-seg(u,1.25,1.55)),X=i=>{const a=i%2?107:293,b=i%2?293:107;return lerp(a,b,k)},Y=i=>202+(i>>1)*262-sc;
 bg(c);dots(c);
 const T0=[.1,.25,.4,.55,.7,.8];
 for(let i=5;i>=0;i--){const m=MENU[i]||[['jus'],['pizza']][i-4],hit=i===0?3.6:i===1?4.15:-9,s=pop(u,T0[i],.36)*(i<2?press(u,hit)+.1*thump(u,hit+.08,.4,1):1)*(1-.1*Math.sin(k*Math.PI)),hot=u>hit&&u<hit+.45&&i<2;
  at(c,X(i),Y(i)+123,s,c=>{shape(c,rr(-86,-123+8,172,246,28),'#d9b877',{lw:L});shape(c,rr(-86,-123,172,246,28),hot?'#fff0b8':CARD,{lw:L});
   c.save();c.beginPath();c.roundRect(-86,-123,172,142,[28,28,0,0]);c.clip();c.fillStyle=m[4]||'#ffe3a0';c.fillRect(-90,-130,180,150);c.fillStyle='rgba(255,255,255,.45)';c.beginPath();c.arc(0,-46,66,0,7);c.fill();c.restore();line(c,[[-86,19],[86,19]],L);shape(c,rr(-86,-123,172,246,28),null,{lw:L});
   T.dish(c,m[0],0,m[0]==='jus'?-40:-46+(i===1||i===3?1:0),i===1?.68:i===3?.72:.76,{t:u+i*.3,steam:i===0||i===2});
   if(m[1]){(fr?la:ar)(c,fr?m[2]:m[1],0,49,fr?35:42,{max:152});money(c,m[3],0,95,40)}},Math.sin(k*Math.PI)*(i%2?.06:-.06)+(u<T0[i]+.36?(1-cl((u-T0[i])/.36))*.25*(i%2?1:-1):0))}
 // header + language switch
 head(c,'',100);at(c,lerp(286,114,k),54,1,c=>(fr?la:ar)(c,fr?'Menu':'القائمة',0,0,54,{col:PAL.gold}),0,Math.max(.05,Math.abs(2*k-1)));
 at(c,lerp(58,342,k),50,1,c=>{shape(c,ell(0,0,32,32),PAL.gold,{lw:L});for(const q of[-6,0,6])line(c,[[-9+q*.8,-15],[-9+q*.8,-6]],3.5);line(c,[[-9,-4],[-9,17]],6);line(c,[[11,17],[11,-15]],6);line(c,[[13,-14],[18,-4],[12,3]],5)});
 const pk=press(u,k>.5||u>2.3?2.6:1.6);at(c,200,148,pop(u,.02,.3)*pk,c=>{shape(c,rr(-182,-30,364,66,33),'#d9b877',{lw:L});shape(c,rr(-182,-34,364,64,32),'#fff',{lw:L});shape(c,rr(lerp(2,-178,k),-30,176,56,28),PAL.gold,{lw:5});la(c,'Français',-90,-1,32,{col:k>.5?INK:'#9a7a63'});ar(c,'العربية',92,-2,34,{col:k>.5?'#9a7a63':INK})});
 // order bar
 const n=(u>3.5)+(u>3.95),b=1+.12*(thump(u,3.5,.4,1)+thump(u,3.95,.35,1)),cx=lerp(66,334,k);
 c.save();c.globalAlpha*=.9;c.fillStyle=PAL.cream;c.fillRect(-10,790,420,90);c.restore();
 at(c,200,794+(1-back((u-.12)/.4))*150,1,c=>{shape(c,rr(-186,-46,372,102,34),'#0f342c',{lw:L+1});shape(c,rr(-186,-50,372,98,34),PAL.green,{lw:L+1});line(c,[[-146,-36],[60,-36]],6,'rgba(255,255,255,.3)');(fr?la:ar)(c,fr?'Ma commande':'طلبي',lerp(66,-40,k),-2,fr?36:54,{col:PAL.gold,max:240});
  at(c,cx-200,-2,b,c=>{shape(c,ell(0,0,38,38),n?PAL.red:'#fff3d9',{lw:L});la(c,String(n),0,2,48,{col:n?'#fff':INK})})});
 tapper(c,u,[[1.22,440,900],[1.5,112,166],[1.76,112,166],[2.05,215,350],[2.48,284,166],[2.76,284,166],[2.95,330,560],[3.12,300,300],[3.34,300,300],[3.56,120,300],[3.8,120,300],[4.15,250,640]],[1.6,2.6,3.22,3.68]);
 for(const[t0,x]of[[3.24,293],[3.7,107]]){const q=cl((u-t0)/.27);if(q>0&&q<1){const e=q*q;at(c,lerp(x,66,e)+Math.sin(q*Math.PI)*-30,lerp(250,792,e)-Math.sin(q*Math.PI)*60,lerp(1.15,.75,q),c=>{shape(c,ell(0,0,46,46),PAL.red,{lw:8});la(c,'+1',-2,2,50,{col:'#fff'})},q*.5-.2)}}};

const ORDER=[['merguez','1 × Merguez','800'],['frites','1 × Frites','200']];
function scan(c,u){bg(c,'#c9803f');for(let i=0;i<9;i++){line(c,[[-10,60+i*104],[410,60+i*104]],7,'#94552a');line(c,[[40+rnd(i)*200,100+i*104],[110+rnd(i)*220,100+i*104]],5,'#b06d33')}
 const k=back((u-.25)/.75,1.2),ok=u>=1.6,y=462;at(c,lerp(520,200,k)+wob(u,.8)*(ok?0:3),lerp(900,y,k),1.12*(1+.1*thump(u,1.6,.4,1)),ticket,lerp(1.1,ok?0:.04+wob(u,.7)*.03,k));
 c.save();c.fillStyle='rgba(20,10,8,.42)';c.beginPath();c.rect(-10,-10,420,880);c.roundRect(48,244,304,436,34);c.fill('evenodd');c.restore();
 const g=ok?-8*Math.max(0,thump(u,1.6,.35,1))+6:wob(u,1.3)*6,col=ok?'#3fe08f':'#ffc93c',B=[[40-g,236-g,1,1],[360+g,236-g,-1,1],[40-g,688+g,1,-1],[360+g,688+g,-1,-1]];for(const[lw,cc]of[[27,INK],[14,col]])for(const[x,q,a,b]of B){c.save();c.beginPath();c.moveTo(x,q+b*82);c.lineTo(x,q+b*30);c.quadraticCurveTo(x,q,x+a*30,q);c.lineTo(x+a*82,q);c.lineWidth=lw;c.strokeStyle=cc;c.lineCap='round';c.stroke();c.restore()}
 if(u>.85&&!ok){const q=.5-.5*Math.cos((u-.85)*TAU*1.35),yy=lerp(290,632,q);c.save();c.globalAlpha*=.3;c.fillStyle=PAL.red;c.fillRect(56,yy-26,288,26);c.restore();line(c,[[58,yy],[342,yy]],14);line(c,[[58,yy],[342,yy]],7,'#ff5a48')}
 if(ok){c.save();c.globalAlpha*=.35*(1-cl((u-1.6)/.4))+.12;c.fillStyle='#3fe08f';c.beginPath();c.roundRect(48,244,304,436,34);c.fill();c.restore();tick(c,200,466,92,pop(u,1.6,.3));for(let i=0;i<8;i++){const a=i*TAU/8+.3,q=cl((u-1.62)/.35);if(q<1)spark(c,200+Math.cos(a)*(100+90*q),466+Math.sin(a)*(100+90*q),24,(1-q)*1.1,PAL.fry,q)}}
 head(c,'Scanner',112,56)}
function verify(c,u,o=0){bg(c);dots(c);for(let i=0;i<2;i++){const t0=2.35+i*.17,y=320+i*130;at(c,200+(1-back((u-t0)/.3,1.4))*420,y,1,c=>{shape(c,rr(-186,-40,372,94,24),'#d9b877',{lw:L});shape(c,rr(-186,-46,372,94,24),CARD,{lw:L});T.dish(c,ORDER[i][0],-146,i===1?6:2,.37,{t:u,steam:false});la(c,ORDER[i][1],-98,3,32,{align:'left',max:200});la(c,ORDER[i][2],175,3,32,{align:'right',col:PAL.red});tick(c,-118,29,18,pop(u,t0+.24,.26))})}
 at(c,200,614,pop(u,2.9,.3),c=>{c.save();c.setLineDash([2,16]);c.beginPath();c.moveTo(-180,-36);c.lineTo(180,-36);c.lineWidth=6;c.lineCap='round';c.strokeStyle='#b99a6a';c.stroke();c.restore();la(c,'Total',-158,12,40,{align:'left'});money(c,'1 000',160,12,48,{align:1})});
 shape(c,rr(-20,-40,440,176,0),PAL.green,{lw:L+1,shade:{color:'#0f342c',dx:0,dy:-12}});la(c,'Vérifier',200,42,46,{col:PAL.gold});la(c,'la commande',200,92,46,{col:PAL.gold});
 at(c,200,192,pop(u,2.2,.3),c=>{shape(c,rr(-112,-32,224,66,30),PAL.gold,{lw:L});la(c,'Table 04',0,2,44)});
 const bt=u>3.05?1+.03*wob(u,2):1;button(c,'Lancer la commande',200,754,372,112,ORANGE,'#a92f14',40,pop(u,2.75,.34)*press(u,3.5)*bt)}
function plane(c){shape(c,q=>{q.moveTo(92,-50);q.lineTo(-84,-6);q.lineTo(-30,18);q.closePath()},'#fff',{lw:9});shape(c,q=>{q.moveTo(92,-50);q.lineTo(-30,18);q.lineTo(-22,62);q.lineTo(-2,32);q.closePath()},'#d8c9a8',{lw:9});shape(c,q=>{q.moveTo(92,-50);q.lineTo(-6,30);q.lineTo(42,56);q.closePath()},'#fff',{lw:9});line(c,[[18,22],[44,32]],6,PAL.red);line(c,[[34,6],[54,14]],6,'#b9a888');line(c,[[-48,-5],[-8,-15]],6,'#b9a888')}
function sent(c,u){bg(c,'#35b885');c.save();c.translate(200,352);c.rotate(u*.25);c.fillStyle='#4fcb99';for(let i=0;i<12;i++){c.beginPath();c.moveTo(0,0);c.arc(0,0,800,i*TAU/12,i*TAU/12+TAU/24);c.fill()}c.restore();
 at(c,200,352,pop(u,3.75,.38)*(1+.05*thump(u,4.25,.4,2)),c=>{shape(c,ell(0,9,146,146),'#d9b877',{lw:9});shape(c,ell(0,0,146,146),PAL.cream,{lw:9});c.translate(0,26);pot(c,u,1.12)});
 at(c,200,636,pop(u,3.86,.36),c=>{shape(c,rr(-186,-56,372,120,36),'#0f342c',{lw:9});shape(c,rr(-186,-62,372,118,36),PAL.green,{lw:9});la(c,'Envoyée',-48,-2,62,{col:PAL.gold,max:232})});tick(c,336,633,40,pop(u,4.0,.3)*(1+.05*wob(u,1.4)));
 confetti(c,u,3.78,200,560,46,560);
 if(u>3.98&&u<4.95){const a=pop(u,3.98,.22),w=seg(u,4.1,4.25),k=cl((u-4.25)/.4),e=Math.pow(k,1.45),p=q=>[lerp(200-w*34,520,q)+Math.sin(q*Math.PI)*-30,lerp(340+w*36,-190,q)-Math.sin(q*Math.PI)*-40],q=p(e);
  if(k>0){c.save();c.globalAlpha*=cl((4.95-u)/.25);c.setLineDash([22,20]);c.lineCap='round';for(const[lw,col]of[[17,INK],[8,'#fff']]){c.beginPath();for(let i=0;i<=16;i++){const z=p(Math.max(0,e-.5)+(e-Math.max(0,e-.5))*i/16);c[i?'lineTo':'moveTo'](z[0]-60,z[1]+40)}c.lineWidth=lw;c.strokeStyle=col;c.stroke()}c.restore()}
  if(k<1)at(c,q[0],q[1],a*1.25*(1-w*.12+k*.1),plane,lerp(.1,-.42,w)-k*.12,a*1.25*(1+w*.06-k*.12))}}
app.order=(c,u)=>{if(u<2.32){scan(c,u)}if(u>=2.1&&u<3.82){const k=back((u-2.1)/.24,.8);c.save();c.translate((1-k)*410,0);if(k<.99)shape(c,rr(-8,-20,8,900,0),INK,{lw:0});verify(c,u);c.restore();tapper(c,u,[[3.02,430,900],[3.4,215,756],[3.66,215,756],[3.95,430,960]],[3.5])}
 if(u>=3.6){const r=ease((u-3.6)/.2)*960;c.save();c.beginPath();c.arc(200,754,r,0,7);c.clip();sent(c,u);c.restore();if(r<940)shape(c,ell(200,754,r,r),null,{lw:12})}};

app.kitchen=(c,u)=>{bg(c,'#ffe2b0');c.fillStyle='#ffd694';for(let i=0;i<5;i++)for(let j=0;j<10;j++)if((i+j)%2)c.fillRect(i*84-10,j*92,84,92);
 shape(c,rr(-20,140,440,26,0),'#a9bcc5',{lw:L});line(c,[[-10,148],[410,148]],5,'#e9f4f8');
 const t0=.15,k=cl((u-t0)/.22),y=lerp(-760,0,k*k),sw=u>t0+.2?Math.sin((u-t0-.2)*13)*Math.exp(-(u-t0-.2)*3.6)*.055:-.04,sq=.05*thump(u,t0+.22,.4,2);
 if(u>t0){c.save();c.translate(200,152+y);c.rotate(sw);c.scale(1+sq,1-sq);shape(c,zig(-180,16,360,626,12,14),'#e4cf9e',{lw:0});shape(c,zig(-180,8,360,626,12,14),'#fff',{lw:9,shade:{color:'#efe3ca',dx:-12,dy:0}});
  shape(c,rr(-172,20,344,126,16),PAL.gold,{lw:0});la(c,'Table 04',-4,98,66,{max:310});line(c,[[-180,148],[180,148]],L);
  for(const x of[-132,-44]){shape(c,rr(x-22,-26,44,56,12),'#7e8f98',{lw:8,shade:{color:'#5f707a',dx:-8,dy:-6}});line(c,[[x-8,-10],[x+6,-10]],6,'#dfe9ed')}
  ORDER.forEach((o,i)=>{const yy=260+i*190,t1=1.2+i*.24,s=pop(u,.2+i*.05,.24);if(i)line(c,[[-150,yy-95],[150,yy-95]],5,'#e2d3b5');at(c,-102,yy+(i===1?4:0),s*(1+.12*thump(u,t1,.35,1)),c=>T.dish(c,o[0],0,0,i===2?.64:.68,{t:u,steam:i===0}));at(c,-26,yy,s,c=>{const[n,,nm]=o[1].split(' ');la(c,n+' ×',0,-24,48,{align:'left',col:PAL.red});la(c,nm,0,26,42,{align:'left',max:136})});
   shape(c,rr(118,yy-25,48,48,14),'#fff6e2',{lw:6,ink:'#b99a6a'});tick(c,144,yy,30,pop(u,t1,.28))});c.restore()}
 head(c,'Cuisine',116,58,{});at(c,52,60,1,c=>{shape(c,q=>{q.moveTo(-26,18);q.quadraticCurveTo(-18,8,-18,-8);q.quadraticCurveTo(-16,-28,0,-28);q.quadraticCurveTo(16,-28,18,-8);q.quadraticCurveTo(18,8,26,18);q.closePath()},PAL.gold,{lw:L});shape(c,ell(0,24,8,7),PAL.red,{lw:5})},u>.3?Math.sin(u*34)*.32*cl(1.5-u):0);
 at(c,286,163,.92*pop(u,.42,.34)*(1+.05*wob(u,2.2)),c=>{shape(c,rr(-98,-30,196,70,30),PAL.redDk,{lw:8});shape(c,rr(-98,-36,196,68,30),PAL.red,{lw:8});la(c,'Nouvelle',0,-1,41,{col:'#fff',max:170})},.07);
 if(u>.36&&u<.75){const q=(u-.36)/.39;c.save();c.globalAlpha*=1-q;for(let i=0;i<10;i++){const a=i*TAU/10+.3;line(c,[[200+Math.cos(a)*(150+q*70),440+Math.sin(a)*(260+q*90)],[200+Math.cos(a)*(180+q*90),440+Math.sin(a)*(300+q*100)]],10,ORANGE)}c.restore()}};

function mini(c,x,y,u,t0,i){const k=cl((u-t0)/.3),sx=Math.abs(Math.cos(k*Math.PI)),nw=k>=.5,b=1+.14*thump(u,t0+.28,.4,1);at(c,x,y-14*Math.sin(k*Math.PI),b*Math.max(.06,sx),c=>{shape(c,rr(-54,-94+5,108,190,24),'#111b22',{lw:7});shape(c,rr(-54,-94,108,190,24),'#2c3f4c',{lw:7});shape(c,rr(-43,-81,86,164,13),nw?'#d8f7e4':PAL.cream,{lw:5});T.dish(c,'merguez',0,-38,.38,{steam:false});la(c,nw?'900':'800',0,25,42,{col:nw?'#1f8a61':PAL.red});la(c,'DA',0,60,26)},(i-1)*.05,b)}
app.price=(c,u)=>{bg(c);dots(c);const KEY=1.25,done=u>=2.45,t=[[1.4,'80'],[1.47,'8'],[1.54,''],[1.66,'9'],[1.83,'90'],[1.99,'900']];let v='800';for(const[a,b]of t)if(u>=a)v=b;const edit=u>=KEY&&!done;
 c.save();c.translate(200,206);c.rotate(done?u*.5:0);c.fillStyle=done?'#ffe08a':'#ffe9b8';for(let i=0;i<14;i++){const a=i*TAU/14;c.beginPath();c.moveTo(0,0);c.arc(0,0,176,a,a+TAU/28);c.fill()}c.restore();
 at(c,200,198,pop(u,0,.35)*(1+.1*thump(u,2.45,.5,2))*(1+.015*wob(u,.7)),c=>T.dish(c,'merguez',0,0,1.14,{t:u}));at(c,200,326,pop(u,.12,.3),c=>la(c,'Merguez',0,0,50));
 // price box
 at(c,200,424,pop(u,.22,.34)*press(u,KEY)*(1+.16*thump(u,2.45,.45,1)),c=>{shape(c,rr(-158,-50,316,112,30),'#d9b877',{lw:L});shape(c,rr(-158,-58,316,114,30),done?PAL.fry:edit?'#fffbe0':'#fff',{lw:edit?10:8,ink:edit?ORANGE:INK});
  const w=money(c,v,0,2,84,{col:done?'#fff':PAL.red,da:.5,stroke:done?12:0});if(edit&&(u*4%1<.6||u>1.4)){const x=-w/2+(v?width(c,v,84)+7:2);line(c,[[x,-34],[x,34]],7,INK)}
  if(!edit&&!done)at(c,150,-50,1+.05*wob(u,1.2),c=>{shape(c,ell(0,0,27,27),PAL.gold,{lw:7});line(c,[[-9,9],[9,-9]],15);line(c,[[-8,8],[8,-8]],6,PAL.red)});
  if(done){const q=(u-2.5)/.55;if(q>0&&q<1){c.save();c.beginPath();c.roundRect(-155,-55,310,108,28);c.clip();c.globalAlpha*=.75;c.fillStyle='#fff';const x=lerp(-230,230,q);c.beginPath();c.moveTo(x,-70);c.lineTo(x+46,-70);c.lineTo(x-14,70);c.lineTo(x-60,70);c.fill();c.restore()}}});
 if(done)for(const[x,y,p]of[[30,366,.0],[370,372,.12],[34,486,.2],[368,480,.06]])spark(c,x,y,23,pop(u,2.5+p,.3)*(.8+.25*wob(u,1.3,p*3)),PAL.fry,u*.6);
 // bottom: customers' phones, then keypad, then the phones again
 const kp=seg(u,1.25,1.42)-seg(u,2.3,2.46),ph=1-seg(u,1.2,1.34)+back((u-2.5)/.3)*(u>2.5?1:0);
 if(ph>.02)for(let i=0;i<3;i++)mini(c,70+i*130,748+(1-ph)*230+(i===1?0:4),u,2.86,i);
 if(kp>.01)for(let i=0;i<10;i++){const n=(i+6)%10,x=44+(i%5)*78,y=690+(i>4?92:0)+(1-kp)*260,dn=(n===9&&Math.abs(u-1.68)<.07)||(n===0&&(Math.abs(u-1.84)<.05||Math.abs(u-2.0)<.05));shape(c,rr(x-34,y-34,68,80,18),'#d9b877',{lw:6});shape(c,rr(x-34,y-40+(dn?8:0),68,78,18),dn?PAL.gold:'#fff',{lw:6});la(c,String(n),x,y+1+(dn?8:0),44)}
 // save button turns into a big check
 const m=seg(u,2.3,2.45);if(m<1)button(c,'Enregistrer',200,564,lerp(330,120,m),92,PAL.mint,'#1a7a55',46,pop(u,.32,.34)*press(u,2.2));
 if(u>2.4){tick(c,200,572,62,pop(u,2.42,.34)*(1+.04*wob(u,1.3)));for(let i=0;i<10;i++){const a=i*TAU/10,q=cl((u-2.45)/.4);if(q<1)line(c,[[200+Math.cos(a)*(72+50*q),572+Math.sin(a)*(72+50*q)],[200+Math.cos(a)*(92+66*q),572+Math.sin(a)*(92+66*q)]],9*(1-q)+1,PAL.mint)}}
 // the news travels from the check to every phone
 for(let i=0;i<3;i++){const q=(u-2.62)/.26;if(q>0&&q<1)spark(c,lerp(200,70+i*130,q),lerp(590,730,q*q),20,1,PAL.fry,q*4)}
 if(u>3.12)for(let i=0;i<3;i++)tick(c,112+i*130,666+(i===1?0:4),23,pop(u,3.12+i*.05,.28));
 head(c,'Mon menu',104,52);
 tapper(c,u,[[.7,440,900],[1.14,225,440],[1.36,225,440],[1.62,282,704],[1.71,282,704],[1.8,356,704],[2.03,356,704],[2.15,215,584],[2.3,215,584],[2.6,460,940]],[1.25,1.67,1.84,2.0,2.2])};

const PILE=[];for(const[n,y]of[[9,838],[7,808],[5,778],[3,750],[1,724]])for(let i=0;i<n;i++)PILE.push([200+(i-(n-1)/2)*50+(rnd(i*3+n)-.5)*12,y+(rnd(i+n*7)-.5)*8,(rnd(i*5+n)-.5)*.5]);
app.sales=(c,u)=>{const g=c.createLinearGradient(0,0,0,860);g.addColorStop(0,'#0b2a2b');g.addColorStop(1,'#1d5c49');c.fillStyle=g;c.fillRect(-10,-10,420,880);
 for(let i=0;i<26;i++){const x=rnd(i+3)*400,y=20+rnd(i*7+1)*470,r=2.4+rnd(i*5)*3;if(y>110&&y<290)continue;c.save();c.globalAlpha*=.55+.45*wob(u,.6,rnd(i));c.fillStyle='#fff3c9';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.restore()}
 at(c,334,68,pop(u,0,.4),c=>shape(c,q=>{q.arc(0,0,40,-.9,Math.PI+.35,false);q.quadraticCurveTo(-4,14,25,-31);q.closePath()},'#ffe9a0',{lw:7,shade:{color:'#f0c75c',dx:-6,dy:-8}}),-.25+wob(u,.25)*.05);
 la(c,'Ventes',30,68,60,{col:PAL.gold,align:'left',stroke:9});
 const k=1-Math.pow(1-cl((u-.2)/1.2),2.2),n=u>=1.4?141500:Math.round(k*141500/100)*100,s=n>=1000?Math.floor(n/1000)+' '+String(n%1000).padStart(3,'0'):String(n),run=u>.2&&u<1.4;
 at(c,200,200,pop(u,.05,.34)*(1+.13*thump(u,1.4,.5,1))+(run?.015*wob(u,9):0),c=>{shape(c,rr(-188,-62,376,134,36),'#08201d',{lw:9});shape(c,rr(-188,-70,376,132,36),'#fff6df',{lw:9});const z=Math.min(70,70*340/(width(c,'141 500',70)+14+width(c,'DA',42)));money(c,s,0,-1,z,{col:PAL.red,da:.6})});
 if(u>1.4)for(const[x,y,p]of[[22,136,0],[378,142,.1],[30,262,.16],[372,268,.05]])spark(c,x,y,24,pop(u,1.42+p,.3)*(.8+.25*wob(u,1.1,p*4)),PAL.fry,u*.5);
 // podium
 const P=[[200,330,'1','Merguez','merguez','#ffc93c','#e09a1c',2.28,.78],[68,236,'2','Frites','frites','#ff8f6b','#d5603c',2.42,.6],[332,176,'3','Burger','burger','#7fd0e8','#4ba3c2',2.54,.6]],sink=seg(u,2.1,2.4);
 const heap=(a,b,dy)=>PILE.slice(a,b).forEach((q,i)=>{const t0=.2+(i+a)*.042,z=(u-t0)/.24;if(z<=0)return;const y=z<1?lerp(300,q[1],z*z):q[1]-Math.abs(Math.sin((u-t0-.24)*16))*20*Math.exp(-(u-t0-.24)*9);coin(c,q[0]+(z<1?(1-z)*(rnd(i+a)-.5)*160:0),y+dy,31,q[2]+(z<1?(1-z)*3:0))});
 if(sink<1)heap(0,25,sink*190);
 for(const p of P){const h=p[1]*back((u-p[7])/.34,1.7);if(u<=p[7])continue;const top=850-h,w=p[0]===200?146:118;shape(c,rr(p[0]-w/2,top,w,h+60,[18,18,0,0]),p[5],{lw:9,shade:{color:p[6],dx:-14,dy:-4}});la(c,p[2],p[0],top+66,84,{col:'#fff',stroke:12});la(c,p[3],p[0],top+134,36,{max:w-16});
  const hop=1+.08*thump(u,p[7]+.3,.4,2);at(c,p[0],top-(p[0]===200?52:54)-6*Math.max(0,wob(u,1.1,p[0]))*(u>3?1:0),pop(u,p[7]+.08,.3)*hop,c=>T.dish(c,p[4],0,0,p[8],{t:u,steam:p[0]===200&&u>9}))}
 if(u>2.4){const q=cl((u-2.55)/.2),pop1=u>2.55;if(pop1)crown(c,200,lerp(296,398,q*q)-Math.abs(thump(u,2.75,.45,2))*24,1.05,lerp(-.5,-.06,q)+wob(u,.8)*.04);if(u>2.75)for(const[x,y,p]of[[112,396,0],[292,404,.08],[124,478,.14],[284,484,.05]])spark(c,x,y,20,pop(u,2.76+p,.28)*(.8+.25*wob(u,1.2,p*5)),'#fff7d6',u*.7)}
 confetti(c,u,2.75,200,440,30,360)};
})();
