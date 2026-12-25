// The staff: T.chars.serveur (a silver serving tray) and T.chars.marmite (the kitchen, a copper pot). armL / armR = viewer's left / right side.
// serveur: run, dir 1|-1, hz, papers (true | 'L' | 'R'), phone the same: right hand by default, the leading hand while running, sweat, tongue (default on when sad), napkin (default true)
// marmite: spoon (default true), boil 0..1, confused, cross (cross-eyed instead of swirls), calm, tickets 0..1 (how many papers, default 1 when confused)
(()=>{const {INK,LW,PAL,lerp,cl,ease,wob,rnd,shape,rr,ell,line,limb,hand,shoe,eyes,mouth,tear,text}=T,PI=Math.PI,H=PI/2,fr=v=>((v%1)+1)%1;
// where the hand sits at the end of an arm (same maths as the gossips): bend > 0 pushes the elbow outwards and down
function arm(c,a,side,pose,{s=1,w=17,hold,over}={}){const b=pose.at,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,bend=(pose.bend??26)*cl((-dy/l*side*.8+dx/l*.6)*3,-1,1);E=pose.elbow,mx=E?E[0]:(a[0]+b[0])/2-dy/l*bend*2,my=E?E[1]:(a[1]+b[1])/2+dx/l*bend*2;line(c,[a,[mx,my],b],w);
 const dir=pose.dir??Math.atan2(b[1]-my,b[0]-mx),q=dir+H;
 const flip=pose.flip??(Math.abs(Math.cos(q))>.35?-side*Math.sign(Math.cos(q)):-Math.sign(Math.sin(q))||1),hx=b[0]+Math.cos(dir)*12*s,hy=b[1]+Math.sin(dir)*12*s;
 const on=k=>{const u=1-k;return[u*u*a[0]+2*u*k*mx+k*k*b[0],u*u*a[1]+2*u*k*my+k*k*b[1]]};
 if(hold)hold(hx,hy,dir);hand(c,hx,hy,{kind:pose.kind||'open',dir,s:s*(pose.s||1),flip});if(over)over(on,hx,hy,dir)}
const pick=(p,k,d)=>{const at=p['arm'+k],o=at?{at,kind:'open'}:{...d};if(p['hand'+k])o.kind=p['hand'+k];if(p['dir'+k]!=null)o.dir=p['dir'+k];if(p['bend'+k]!=null)o.bend=p['bend'+k];return o};
const shut=(c,b,r,gap,y=0)=>{if(b>.8)for(const s of[-1,1])line(c,[[s*gap-r*.72,y+r*.12],[s*gap,y+r*.72],[s*gap+r*.72,y+r*.12]],10)};
function weep(c,p,x,y,gap,drop){for(const s of[-1,1])for(let i=0;i<2;i++){const k=fr(p.t*.9+i*.5+(s>0?.23:0));c.save();c.globalAlpha*=cl((1-k)*4);tear(c,x+s*(gap+14+k*10),y+k*k*drop,.55+.4*cl(k*4));c.restore()}}
function puff(c,x,y,r,a=1){if(r<2)return;const B=[[-.7,.15,.75],[.7,.15,.7],[0,-.4,.95]];c.save();c.globalAlpha*=a;shape(c,q=>{for(const[u,v,e]of B){q.moveTo(x+u*r+e*r,y+v*r);q.arc(x+u*r,y+v*r,e*r,0,7)}},null,{lw:9});for(const[u,v,e]of B)shape(c,ell(x+u*r,y+v*r,e*r,e*r),'#fff6e6',{lw:0});c.restore()}
function check(c,x,y,s,col=PAL.mint,k=1){c.save();c.translate(x,y);c.scale(s,s);const a=[-13,0],b=[-3,11],d=[15,-12],k1=cl(k*2.5),k2=cl(k*1.67-.67);const P=[a,[lerp(a[0],b[0],k1),lerp(a[1],b[1],k1)]];if(k2>0)P.push(b,[lerp(b[0],d[0],k2),lerp(b[1],d[1],k2)]);c.beginPath();c.moveTo(...P[0]);for(const q of P.slice(1))c.lineTo(...q);c.lineCap=c.lineJoin='round';c.lineWidth=9;c.strokeStyle=col;c.stroke();c.restore()}
// an order ticket: torn bottom edge and scribbles, never real words
const PAPERS=['#fffaf0','#ffe9a8','#fffaf0','#ffd3cf','#fffaf0'];
function ticket(c,x,y,a,s=1,n=0,sx=1){c.save();c.translate(x,y);c.rotate(a);c.scale(s*sx,s);
 shape(c,k=>{k.moveTo(-29,-40);k.lineTo(29,-40);k.lineTo(29,36);for(let i=1;i<=6;i++)k.lineTo(29-i*58/6,i%2?43:35);k.closePath()},PAPERS[n%5],{lw:7,shade:{color:'#e9d6b0',dx:-5,dy:-5}});
 for(let i=0;i<4;i++){const y0=-26+i*14,w=16+rnd(n*7+i)*8;line(c,[[-19,y0],[-19+w*.8,y0+(rnd(n+i*3)-.5)*5],[-19+w*1.5,y0]],4.5,i===3?PAL.red:'#8b6a55')}c.restore()}

/* ---------- SERVEUR ---------- */
const S1='#cbd8e2',S2='#eef4f8',S3='#9fb2c1',R=166,CY=-378,HIP=-222,STR=84,HZ=2.4,ST=.36;
const plate=(c,t)=>{shape(c,ell(0,CY,R,R),S2,{shade:{color:S3,dx:-16,dy:-13}});
 c.save();c.lineCap='round';for(let i=0;i<40;i++){const a=i/40*PI*2;c.beginPath();c.moveTo(Math.cos(a)*149,CY+Math.sin(a)*149);c.lineTo(Math.cos(a)*157,CY+Math.sin(a)*157);c.lineWidth=6;c.strokeStyle='#8ea2b2';c.stroke()}c.restore();
 shape(c,ell(0,CY,137,137),S1,{lw:7,ink:'#6d8191',shade:{color:'#b2c3d0',dx:14,dy:12}});
 c.save();c.beginPath();c.arc(0,CY,R-5,0,7);c.clip();const g=14*wob(t,.16);c.fillStyle='#fff';for(const[x,w,a]of[[-96,34,.75],[-46,12,.6],[92,20,.5]]){c.globalAlpha=a;c.beginPath();c.moveTo(x+g+70,CY-190);c.lineTo(x+g+70+w,CY-190);c.lineTo(x+g-70+w,CY+190);c.lineTo(x+g-70,CY+190);c.fill()}c.restore();
 shape(c,ell(0,CY,R,R),null)};
function napkin(c,on,t,fly,d){ // cloth folded over the forearm; streams behind when he runs
 if(fly){const[x,y]=on(.9),w=k=>Math.sin(t*2*PI*HZ*1.5-k*4)*20*k,U=[],D=[];for(let i=0;i<=8;i++){const k=i/8,px=x-d*k*142,py=y+4-k*20+w(k);U.push([px,py-19-k*17]);D.push([px+d*k*10,py+19+k*17])}
  shape(c,q=>{U.forEach((a,i)=>q[i?'lineTo':'moveTo'](...a));D.reverse().forEach(a=>q.lineTo(...a));q.closePath()},'#fff',{lw:9,shade:{color:'#d9e2ea',dx:0,dy:-9}});D.reverse();
  for(const f of[.36,.68])line(c,U.slice(1,7).map((a,i)=>[lerp(a[0],D[i+1][0],f),lerp(a[1],D[i+1][1],f)]),4.5,'#b7c5d1');shape(c,ell(x,y,11,24),'#fff',{lw:8});return}
 const[x,y]=on(.7),w=wob(t,.55)*5,h=112,W=37;
 shape(c,k=>{k.moveTo(x-W,y-8);k.quadraticCurveTo(x,y-19,x+W,y-8);k.quadraticCurveTo(x+W+7,y+h*.5,x+W+3+w,y+h);k.quadraticCurveTo(x+W*.4+w,y+h+13,x+w,y+h+2);k.quadraticCurveTo(x-W*.5+w,y+h-9,x-W-3+w,y+h+5);k.quadraticCurveTo(x-W-6,y+h*.5,x-W,y-8);k.closePath()},'#fff',{lw:9,shade:{color:'#d9e2ea',dx:-9,dy:-5}});
 for(const k of[-.35,.3])line(c,[[x+k*W,y+14],[x+k*W*1.2+3,y+h*.5],[x+k*W+w*.8,y+h-20]],5,'#b7c5d1')}
function pile(c,x,y,t,run,d){const n=17,h=12.5,amp=run?30:13,hz=run?HZ:.55,off=i=>{const u=i/n;return amp*u*u*wob(t,hz,-u*.35)-(run?d*24*u*u:0)+(rnd(i*5+2)-.5)*15};
 for(let i=0;i<n;i++){const yy=y-10-i*h,o=off(i);c.save();c.translate(x+o,yy);c.rotate((rnd(i*3+1)-.5)*.13+wob(t,hz,-i/n*.35)*.09*i/n);shape(c,rr(-50+rnd(i)*7,-9,94,15,4),PAPERS[i%5],{lw:6.5});if(i%4===1)line(c,[[-26,-2],[8,-2]],3.5,'#c9a98a');c.restore()}
 const o=off(n);ticket(c,x+o+6,y-10-n*h-18,.38+wob(t,hz,.1)*.16,.92,1);ticket(c,x+o-26,y-10-n*h-8,-.62+wob(t,hz,.4)*.14,.8,3)}
function phone(c,x,y,side,t){c.save();c.translate(x,y);c.scale(side,1);                                    // his own screen: we see the back, with green light on his side
 const g=c.createRadialGradient(-34,-44,4,-34,-44,118);g.addColorStop(0,'rgba(70,235,160,.85)');g.addColorStop(.5,'rgba(70,235,160,.3)');g.addColorStop(1,'rgba(70,235,160,0)');c.fillStyle=g;c.beginPath();c.arc(-34,-44,118,0,7);c.fill();
 c.rotate(-.13);shape(c,k=>{k.moveTo(-34,-104);k.lineTo(-24,-110);k.lineTo(-24,4);k.lineTo(-34,-2);k.closePath()},'#8dffd0',{lw:8});shape(c,rr(-26,-112,62,118,12),'#24425a',{lw:9,shade:{color:'#16293a',dx:-7,dy:-5}});shape(c,rr(-15,-101,20,29,7),'#0f1c28',{lw:0});c.fillStyle='#7fd0e8';for(const b of[-94,-81]){c.beginPath();c.arc(-5,b,4.2,0,7);c.fill()}c.restore()}
function okBubble(c,x,y,t){const k=fr(t*.42),s=ease(cl(k*7))*(1+.18*Math.sin(cl(k*5)*PI)),a=cl((1-k)*5);if(s<.03)return;c.save();c.globalAlpha*=a;c.translate(x,y-k*26);c.scale(s,s);shape(c,ell(0,0,35,35),PAL.mint,{lw:9,shade:{color:'#1f8a63',dx:-6,dy:-5}});check(c,-1,1,1.25,'#fff',cl(k*5-.3));c.restore()}

T.chars.serveur={w:340,h:600,runHz:HZ,runSpeed:2*STR*HZ/ST,head:{x:0,y:-590},face:{x:0,y:-385},mouth:{x:0,y:-318},
 draw(c,p){const t=p.t,m=p.mood,run=!!p.run,d=p.dir<0?-1:1,hz=p.hz||HZ,low=m==='sad'||m==='cry',ph=fr(t*hz);
  const tired=m==='sad'&&!run,pant=tired?wob(t,1.3):0,side=v=>v==='L'?-1:v==='R'||!run?1:d,pS=p.papers?side(p.papers):0,fS=p.phone?side(p.phone):0,nS=run?(pS===-d||fS===-d?0:-d):-(pS||fS||1); // running: load in front, napkin streaming behind
  // body frame
  const bob=run?15*Math.cos(4*PI*(ph-ST/2))-10:low?20+pant*5:m==='happy'||m==='smug'?-3+2.5*wob(t,.5):2.5*wob(t,.5),rot=run?d*(.17+.035*Math.sin(2*PI*ph)):low?.05*wob(t,.65)+.03:m==='love'?.05*wob(t,.6):.012*wob(t,.35),sx=run?d*10:0;
  const jit=m==='shock'&&!run?wob(t,8)*2.4:0,C=Math.cos(rot),Sn=Math.sin(rot),B=(x,y)=>[x*C-(y-HIP)*Sn+sx+jit,x*Sn+(y-HIP)*C+HIP+bob];
  // legs
  const foot=o=>{const f=fr(t*hz+o);if(f<ST)return[lerp(STR,-STR,f/ST),0,0,1];const u=(f-ST)/(1-ST);return[lerp(-STR,STR,ease(u))-46*Math.sin(PI*cl(u*1.7)),-96*Math.sin(PI*Math.pow(u,.8)),lerp(1.15*Math.sin(PI*cl(u*1.5)),-.38*Math.sin(PI*u),cl(u*1.5)),0]};
  const boot=(x,y,f,r)=>{shoe(c,x,y,{flip:f,col:'#25222b',rot:r});c.save();c.translate(x,y);c.scale(f,1);c.rotate(r);line(c,[[20,-24],[32,-23],[42,-15]],5,'#aeb9cc');c.restore()};
  const leg=(hx,F,f)=>{const h=B(hx,HIP+18),r=F[2]||0,a=[F[0]+f*Math.sin(r)*26,F[1]-26*Math.cos(r)],l=Math.hypot(a[0]-h[0],a[1]-h[1]);limb(c,h,a,{bend:-f*(run?cl((236-l)*.36,6,48):low?17:5)});boot(F[0],F[1],f,r)};
  if(run){const a=foot(0),b=foot(.5);a[0]*=d;b[0]*=d;leg(-34,b,d);leg(34,a,d)}else{leg(-46,[-52,0,0],-1);leg(46,[52,0,0],1)}
  // default arms, in the body frame
  const g=wob(t,.8),g2=wob(t,.8,.2),q=Math.sin(2*PI*ph),serve=s=>({at:[s*112,-262+g*2],kind:'fist',dir:s>0?PI+.1:-.1,elbow:[s*266,-244+g*3]}),hip=s=>({at:[s*148,-262],kind:'fist',dir:s>0?PI*.86:PI*.14,bend:60}),hang=s=>({at:[s*184,-196+pant*4],kind:'flat',dir:H-s*.1,bend:12});
  const D=s=>{const k={happy:nS===s?serve(s):hip(s),smug:nS===s?serve(s):hip(s),gossip:nS===s?serve(s):{at:[s*222,-420+g*8],kind:'open',dir:-H+s*.4,bend:34},love:{at:[s*36,-232+g*3],kind:'flat',dir:s>0?-PI+.5:-.5,bend:62},shock:{at:[s*214+wob(t,7,s*.1)*2,-476],kind:'open',dir:-H+s*.24,bend:46},angry:hip(s),sad:hang(s),cry:hang(s)}[m]||hip(s);
   if(run)return{at:[s*(196+q*s*d*10),-318-q*s*78],kind:m==='shock'?'open':'fist',dir:-H+s*(.45-q*s*.5),bend:46};return k};
  const pose=s=>{let k=pick(p,s<0?'L':'R',D(s));const own=p[s<0?'armL':'armR'];
   if(pS===s&&!own)k={at:run?[s*232,-330-8*Math.cos(4*PI*ph)]:[s*220,low?-296:-326+g*3],kind:'flat',dir:s>0?-.04:PI+.04,bend:48,s:1.05};
   if(fS===s&&!own)k={at:[s*206,-316+g*2],kind:'fist',dir:-H-s*.2,bend:52,s:1.05};
   if(!own){const o=B(...k.at);k={...k,at:o,elbow:k.elbow&&B(...k.elbow),dir:k.dir==null?k.dir:k.dir+rot*(pS===s?0:1)}}return k};
  const drawArm=s=>{const k=pose(s),a=B(s*157,-330);arm(c,a,s,k,{
    hold:(x,y)=>{if(pS===s)pile(c,x+s*4,y-22,t,run,d);if(fS===s)phone(c,x,y-14,s,t)},
    over:(on,x,y)=>{if(nS===s&&p.napkin!==false&&m!=='love')napkin(c,on,t,run,d);if(fS===s)okBubble(c,x+s*8,y-182,t)}})};
 if(run&&pS)for(let i=0;i<3;i++){const k=fr(t*.9+i/3),[x,y]=B(pS*190,-560);c.save();c.globalAlpha*=cl(k*8)*cl((1-k)*4);ticket(c,x-d*(30+k*230),y-70*Math.sin(k*PI)+k*k*190+wob(k,2,i*.3)*16,-d*k*4+i,.62,i+2,Math.cos(k*9+i)*.4+.6);c.restore()}
  // body
  c.save();c.translate(sx+jit,HIP+bob);c.rotate(rot);c.translate(0,-HIP);
  const hy=CY-R,dr=low?14:0,hw=wob(t,run?hz:.8)*(run?7:3);                                        // slicked hair with a small curl
  shape(c,k=>{k.moveTo(-58,hy+22);k.quadraticCurveTo(-60,hy-20,-20,hy-26);k.quadraticCurveTo(-8,hy-30,-2,hy-22);k.quadraticCurveTo(14-(run?d*20:0),hy-62+dr,40+hw-(run?d*34:0),hy-46+dr);k.quadraticCurveTo(26+hw-(run?d*22:0),hy-40+dr,24,hy-22);k.quadraticCurveTo(58,hy-18,60,hy+22);k.quadraticCurveTo(0,hy-4,-58,hy+22);k.closePath()},'#2b2430',{lw:9});line(c,[[-40,hy-2],[-28,hy-13],[-12,hy-15]],6,'#75688a');
  plate(c,t);
  const fx=run?d*24:0,fy=(low?10:0),look=p.look[0]||p.look[1]?p.look:run?[d*.65,.12]:p.phone&&!p.armR&&m!=='shock'?[fS*.6,.3]:low?[0,.45]:p.look;
  c._skin=S1;c.save();c.translate(fx,-404+fy);c.lineWidth=8;c.strokeStyle=INK;eyes(c,0,0,43,46,{mood:m,look,blink:Math.max(p.blink,tired?.12:0),t});shut(c,p.blink,43,46);if(m==='cry')weep(c,p,0,40,46,120);
  const my=m==='shock'?84:88;
  if((p.tongue??tired)&&p.talk<.1){const o=.5+.25*pant;shape(c,k=>{k.moveTo(-34,my+2);k.quadraticCurveTo(0,my-20,34,my+2);k.quadraticCurveTo(30,my+30+o*8,0,my+31+o*8);k.quadraticCurveTo(-30,my+30+o*8,-34,my+2);k.closePath()},PAL.mouth,{lw:9});const tx=8,tl=my+44+o*18;shape(c,k=>{k.moveTo(tx-18,my+14);k.lineTo(tx-19,tl);k.quadraticCurveTo(tx,tl+26,tx+19,tl);k.lineTo(tx+18,my+14);k.closePath()},PAL.tongue,{lw:8});line(c,[[tx,my+22],[tx,tl]],5,'#d8505a')}
  else mouth(c,0,my+(m==='shock'?0:2),m==='shock'?40:34,{mood:m,talk:p.talk});
  const mu=m==='shock'?-8:low?7:0,mw=wob(t,run?hz*2:.7)*2+p.talk*4;                                // moustache with curled tips
  shape(c,k=>{const y=62;k.moveTo(0,y-6);for(const s of[1]){k.bezierCurveTo(16,y-20,40,y-10,54,y+2+mu);k.quadraticCurveTo(68,y+4+mu-mw,70,y-14+mu-mw);k.quadraticCurveTo(84,y+16+mu-mw,58,y+18+mu);k.quadraticCurveTo(26,y+22,0,y+7)}k.quadraticCurveTo(-26,y+22,-58,y+18+mu);k.quadraticCurveTo(-84,y+16+mu-mw,-70,y-14+mu-mw);k.quadraticCurveTo(-68,y+4+mu-mw,-54,y+2+mu);k.bezierCurveTo(-40,y-10,-16,y-20,0,y-6);k.closePath()},'#2b2430',{lw:6});
  c.restore();
  // bow tie
  c.save();c.translate(0,-226);c.rotate(low?.09:wob(t,.6)*.02);for(const s of[-1,1]){shape(c,k=>{k.moveTo(0,0);k.quadraticCurveTo(s*26,-31,s*58,-27);k.quadraticCurveTo(s*66,0,s*58,27);k.quadraticCurveTo(s*26,31,0,0);k.closePath()},'#2b2430',{lw:9});line(c,[[s*20,-3],[s*36,-10],[s*47,-12]],5,'#75688a')}shape(c,rr(-14,-15,28,30,9),'#3f3547',{lw:8});c.restore();
  if((p.shine??(m==='happy'||m==='smug'))){const k=fr(t*.45),z=Math.sin(PI*cl(k*2.4))*30;if(z>1){c.save();c.translate(-112,CY-104);c.rotate(k);shape(c,q=>{for(let i=0;i<8;i++){const a=i*PI/4,r=i%2?z*.28:z;q[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}q.closePath()},'#fff',{lw:5});c.restore()}}
  c.restore();
  // sweat
  if(p.sweat??(run||tired))for(let i=0;i<(run?5:2);i++){const k=fr(t*(run?1.7:.6)+i*(run?.2:.5));let x,y,a=0;if(run){const v=rnd(i*9+4);[x,y]=B(-d*(70+v*50),-520+v*90);x-=d*k*(120+v*60);y+=-70*k+130*k*k-v*20;a=-d*(1.1-k*.5)}else{[x,y]=B((i?1:-1)*104,-488);y+=k*k*120;x+=(i?1:-1)*k*16}c.save();c.globalAlpha*=cl(k*9)*cl((1-k)*4);c.translate(x,y);c.rotate(-a);tear(c,0,0,run?.72:.66);c.restore()}
   drawArm(-1);drawArm(1)}};

/* ---------- MARMITE ---------- */
const P1='#e0693a',P2='#a8421f',P3='#f6a273',RY=-384,RW=168,ry=27;
const potBody=k=>{k.moveTo(-RW,RY);k.ellipse(0,RY,RW,ry,0,PI,0,true);k.bezierCurveTo(RW+16,-300,RW+12,-190,140,-128);k.quadraticCurveTo(112,-90,0,-90);k.quadraticCurveTo(-112,-90,-140,-128);k.bezierCurveTo(-RW-12,-190,-RW-16,-300,-RW,RY);k.closePath()};
function spoon(c,x,y,a){c.save();c.translate(x,y);c.rotate(a);shape(c,rr(-9,-112,18,178,9),PAL.wood,{lw:9,shade:{color:PAL.woodDk,dx:-5,dy:0}});shape(c,ell(0,-138,33,43),PAL.wood,{lw:9,shade:{color:PAL.woodDk,dx:-8,dy:-6}});shape(c,ell(2,-138,18,27),PAL.woodDk,{lw:0});c.restore()}
function tablet(c,x,y,a,t){c.save();c.translate(x,y);c.rotate(a);const g=c.createRadialGradient(0,0,40,0,0,150);g.addColorStop(0,'rgba(120,240,185,.65)');g.addColorStop(1,'rgba(120,240,185,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,150,0,7);c.fill();
 shape(c,rr(-70,-88,140,176,18),'#24425a',{lw:10});shape(c,rr(-57,-75,114,150,9),'#fffaf0',{lw:0});shape(c,k=>k.roundRect(-57,-75,114,24,[9,9,0,0]),PAL.green,{lw:0});line(c,[[-40,-63],[-4,-63]],7,PAL.gold);
 const k=(t*.5)%3.2;for(let i=0;i<3;i++){const yy=-29+i*39,on=cl((k-i*.35)*4);shape(c,rr(-48,yy-15,30,30,8),lerp(0,1,on)>.05?PAL.mint:'#e4d9c4',{lw:0});if(on>.05)check(c,-33,yy,.68,'#fff',on);line(c,[[-6,yy-5],[42-i*7,yy-5]],8,'#5a4a42');line(c,[[-6,yy+9],[20+i*5,yy+9]],6,'#cdb99b')}c.restore()}
const heart=(x,y,h)=>k=>{k.moveTo(x,y+h*.85);k.bezierCurveTo(x-h*1.6,y-h*.2,x-h*.7,y-h*1.25,x,y-h*.4);k.bezierCurveTo(x+h*.7,y-h*1.25,x+h*1.6,y-h*.2,x,y+h*.85);k.closePath()};
function swirl(c,y,r,gap,t){for(const s of[-1,1]){shape(c,ell(s*gap,y,r*.92,r),PAL.white,{lw:9});c.beginPath();for(let i=0;i<=60;i++){const u=i/60,a=u*PI*5+s*t*5,q=u*r*.8;c[i?'lineTo':'moveTo'](s*gap+Math.cos(a*s)*q,y+Math.sin(a*s)*q)}c.lineWidth=7.5;c.lineCap='round';c.lineJoin='round';c.strokeStyle=INK;c.stroke();c.save();c.translate(s*gap,y-r*1.38+(s>0?-8*Math.max(0,wob(t,.8)):0));c.rotate(s*.4);line(c,[[-r*.68,4],[0,-10],[r*.68,4]],14);c.restore()}}

T.chars.marmite={w:440,h:560,head:{x:0,y:-585},face:{x:0,y:-255},mouth:{x:0,y:-178},lid:{x:0,y:-390},
 draw(c,p){const t=p.t,m=p.mood,cf=!!p.confused,calm=!!p.calm,low=m==='sad'||m==='cry',boil=cl(p.boil??(cf?.75:m==='shock'||m==='angry'?.6:0)),nT=cf?cl(p.tickets??1):cl(p.tickets??0);
  const by=(low?10:0)+wob(t,.5)*2.5,rot=cf?.045*wob(t,.7):m==='love'?.045*wob(t,.6):.012*wob(t,.35),jit=boil*wob(t,9)*2.2,HP=-100,C=Math.cos(rot),Sn=Math.sin(rot),B=(x,y)=>[x*C-(y-HP)*Sn+jit,x*Sn+(y-HP)*C+HP+by];
  const hop=boil*(Math.abs(wob(t,2.3))*30+Math.abs(wob(t,3.7,.2))*12),open=Math.max(p.talk*34,hop)+(m==='shock'?16:0),lr=boil*wob(t,2.9)*.075+(p.talk*.05);
  const qm=f=>{if(!cf)return;for(let i=0;i<5;i++){const a=t*2.1+i*PI*.4,z=Math.sin(a);if((z>0)!==f)continue;const [x,y]=B(Math.cos(a)*236,-474+z*40+wob(t,1.3,i*.3)*9),s=82+z*16;text(c,'؟',x,y,s,{col:[PAL.gold,'#fff',PAL.sky][i%3],stroke:18,weight:700})}};
  const orbit=f=>{const n=Math.round(nT*7);for(let i=0;i<n;i++){const a=-t*1.25+i/7*PI*2,x=Math.cos(a)*(262+rnd(i)*26),y=-300+Math.sin(a)*(236+rnd(i+9)*24);if((i%2===0)!==f)continue;ticket(c,x,y,a*2+i,.78+rnd(i+4)*.2,i,Math.cos(t*4+i*2)*.22+.78)}};
  orbit(false);qm(false);
  // calm steam: soft hearts rising from under the lid
  if(calm)for(let i=0;i<3;i++){const k=fr(t*.24+i/3),s=i%2?1:-1,e=ease(k*2.4),x=s*(150+20*Math.sin(k*5))+(i===2?18:0),y=-410-k*270;c.save();c.globalAlpha*=cl(k*8)*cl((1-k)*3.2)*.95;const h=16+34*e;c.save();c.translate(x,y);c.rotate(s*.12+.08*wob(t,.5,i*.3));shape(c,heart(0,0,h),'#fff6e6',{lw:9,shade:{color:'#ffd9cf',dx:-6,dy:-5}});c.restore();puff(c,x-s*8,y+h*1.5+12,7*e+4,.8);c.restore()}
  else{const pw=Math.max(boil,cl(p.talk*1.2)*.5,.28);for(let i=0;i<6;i++){const k=fr(t*(.5+boil*.5)+i/6),s=i%2?1:-1,[x,y]=B(s*(RW-14),RY-6);puff(c,x+s*k*(26+46*pw)+wob(k,1.1,i*.2)*8,y-k*(90+130*pw),(9+k*20)*ease(k*6)*ease((1-k)*3)*(.55+pw*.75)*(cf?.7:1))}}
  // legs
  for(const s of[-1,1]){limb(c,B(s*62,-112),[s*70,-28],{bend:s*(low?-7:4),w:19});shoe(c,s*68,0,{flip:s,col:PAL.green,s:1.06})}
  // side handles, behind the body
  c.save();c.translate(jit,HP+by);c.rotate(rot);c.translate(0,-HP);
  for(const s of[-1,1]){const hp=k=>{k.moveTo(s*160,-344);k.bezierCurveTo(s*232,-362,s*232,-268,s*166,-284)};c.lineCap='round';for(const[w,col]of[[37,INK],[17,'#f0b04e']]){c.beginPath();hp(c);c.lineWidth=w;c.strokeStyle=col;c.stroke()}}
  // inside, then the pot
  shape(c,ell(0,RY,RW,ry),'#4a150c',{lw:LW});shape(c,ell(0,RY+7,RW-22,ry-9),'#ff9d3c',{lw:0});for(let i=0;i<3;i++){const k=fr(t*1.3+i/3);shape(c,ell(-80+i*78,RY+4,11*Math.sin(PI*k),7*Math.sin(PI*k)),'#ffd27a',{lw:0})}
  shape(c,potBody,P1,{shade:{color:P2,dx:-26,dy:-18}});
  c.save();c.beginPath();potBody(c);c.clip();line(c,[[-RW-6,RY+20],[0,RY+72],[RW+6,RY+20]],0.01,P2);
  c.beginPath();c.ellipse(0,RY+24,RW+10,ry+4,0,0,PI);c.lineWidth=7;c.strokeStyle=P2;c.stroke();c.lineCap='round';c.beginPath();c.moveTo(-148,-318);c.quadraticCurveTo(-154,-240,-136,-178);c.lineWidth=15;c.strokeStyle=P3;c.stroke();line(c,[[-126,-150],[-121,-142]],15,P3);
  for(const s of[-1,1])for(const y of[-338,-290])shape(c,ell(s*157,y,6,7),'#ffd27a',{lw:4});c.restore();shape(c,potBody,null);
  // lid with the hat
  c.save();c.translate(0,-open);c.translate(lr>0?-RW:RW,RY);c.rotate(lr);c.translate(lr>0?RW:-RW,-RY);
  const lid=k=>{k.moveTo(-RW-9,RY-3);k.bezierCurveTo(-RW+12,RY-66,-78,RY-84,0,RY-84);k.bezierCurveTo(78,RY-84,RW-12,RY-66,RW+9,RY-3);k.quadraticCurveTo(RW+14,RY+9,RW,RY+13);k.ellipse(0,RY+9,RW,ry,0,.1,PI-.1);k.quadraticCurveTo(-RW-14,RY+9,-RW-9,RY-3);k.closePath()};
  const hs=wob(t,.6,-.12)*3+boil*wob(t,2.9,-.12)*9+(low?15:0),bT=RY-128,hat=k=>{k.moveTo(-60,bT+6);k.bezierCurveTo(-122+hs,bT+4,-124+hs,bT-66,-68+hs,bT-62);k.bezierCurveTo(-52+hs,bT-104,46+hs,bT-104,64+hs,bT-64);k.bezierCurveTo(124+hs,bT-66,122+hs,bT+4,60,bT+6);k.closePath()};
  shape(c,hat,'#fffdf7',{shade:{color:'#dfe3ea',dx:-14,dy:-9}});for(const[x,w]of[[-26,-7],[4,0],[31,7]])line(c,[[x,bT+2],[x+w+hs*.4,bT-15],[x+w*1.6+hs*.6,bT-34]],6,'#b9c0cc');
  shape(c,lid,P1,{shade:{color:P2,dx:-20,dy:-12}});c.save();c.beginPath();lid(c);c.clip();c.beginPath();c.ellipse(0,RY-8,RW-4,ry,0,.12,PI-.12);c.lineWidth=7;c.strokeStyle=P2;c.stroke();c.beginPath();c.moveTo(-128,RY-34);c.quadraticCurveTo(-104,RY-60,-74,RY-68);c.lineWidth=13;c.lineCap='round';c.strokeStyle=P3;c.stroke();c.restore();shape(c,lid,null);
  shape(c,k=>{k.moveTo(-64,bT);k.quadraticCurveTo(0,bT+17,64,bT);k.lineTo(61,bT+46);k.quadraticCurveTo(0,bT+66,-61,bT+46);k.closePath()},'#fffdf7',{shade:{color:'#dfe3ea',dx:-10,dy:-4}});
  if(nT>.4)ticket(c,34+hs,bT-30,.35+wob(t,1.7)*.06,.72,1);
  c.restore();
  // tickets stuck on the pot, away from the face
  if(nT)[[-124,-146,-.4,.92,0],[126,-150,.34,.95,1],[20,-104,.08,.72,3],[134,-322,.5,.74,2],[-136,-330,-.36,.7,4]].slice(0,Math.ceil(nT*5)).forEach(([x,y,a,s,n],i)=>ticket(c,x,y,a+wob(t,1.6,i*.2)*.05,s,n));
  // face
  c._skin=P1;const fy=-257+(low?6:0);c.save();c.translate(0,fy);c.lineWidth=8;c.strokeStyle=INK;
  const look=p.look[0]||p.look[1]?p.look:calm&&!p.armL?[-.6,.35]:low?[0,.45]:p.look;
  if(cf&&!p.cross)swirl(c,0,46,52,t);else{eyes(c,0,0,46,52,{mood:cf?'sad':m,look:cf?[0,0]:look,blink:p.blink,t,brows:cf||m!=='shock'});if(m==='shock'&&!cf)for(const s of[-1,1])line(c,[[s*84,-60],[s*54,-76-3*wob(t,3)],[s*22,-68]],14);shut(c,p.blink,46,52);
   if(cf)for(const s of[-1,1]){shape(c,ell(s*52,0,41,46),PAL.white,{lw:9});shape(c,ell(s*52-s*17,6+3*wob(t,1.2,s*.2),17,19),'#1a0a09',{lw:0});c.fillStyle='#fff';c.beginPath();c.arc(s*52-s*17-6,-1,6,0,7);c.fill()}}
  if(m==='cry')weep(c,p,0,42,52,110);for(const s of[-1,1])if(!cf&&['happy','love','smug'].includes(m)){c.save();c.globalAlpha*=.55;shape(c,ell(s*112,48,20,13),'#ff9d86',{lw:0});c.restore()}
  const my=m==='shock'?70:80;
  if(cf&&p.talk<.08&&m!=='shock'){c.beginPath();for(let i=0;i<=30;i++){const u=i/30;c[i?'lineTo':'moveTo'](lerp(-46,46,u),my+8+Math.sin(u*PI*5+t*7)*9)}c.lineWidth=11;c.lineCap=c.lineJoin='round';c.strokeStyle=INK;c.stroke()}
  else mouth(c,0,my,m==='shock'?44:43,{mood:cf&&m==='happy'?'sad':m,talk:p.talk});
  c.restore();c.restore();
  // arms
  const g=wob(t,.8),g2=wob(t,.8,.2),sp=p.spoon!==false,hip=s=>({at:[s*188,-168],kind:'fist',dir:s>0?PI*.86:PI*.14,bend:44}),cook=(y=-262,a=-H+.2)=>({at:[238,y+g*6],kind:'fist',dir:a,bend:34});
  const DL=cf?{at:[-226,-340+wob(t,2)*8],kind:'open',dir:-H-.3,bend:40}:calm?{at:[-236,-164+g*2],kind:'fist',dir:-H+.25,bend:36}:{happy:{at:[-236,-300+g*9],kind:'open',dir:-H-.4+g*.14,bend:34},love:{at:[-46,-112+g*3],kind:'flat',dir:-.35,bend:40,s:.92},shock:{at:[-232+wob(t,7)*2,-386],kind:'open',dir:-H-.25,bend:44},sad:{at:[-214,-128+g*2],kind:'flat',dir:H+.12,bend:12},cry:{at:[-214,-128+g*2],kind:'flat',dir:H+.12,bend:12},gossip:{at:[-230,-292+g*8],kind:'open',dir:-H-.4,bend:34}}[m]||hip(-1);
  const DR=cf?cook(-292+wob(t,2.2)*12,-H+.25+wob(t,2.2)*.22):calm?cook(-236):{shock:cook(-356,-H+.35),sad:{at:[222,-140+g*2],kind:'fist',dir:H-.7,bend:16},cry:{at:[222,-140+g*2],kind:'fist',dir:H-.7,bend:16},angry:cook(-330+wob(t,3)*10,-H+.1),love:cook(-240,-H+.3)}[m]||cook();
  const place=(k,own)=>own?k:{...k,at:B(...k.at)},L=place(pick(p,'L',DL),p.armL),Rr=place(pick(p,'R',DR),p.armR);if(sp&&!p.handR)Rr.kind='fist';
  if(calm&&!p.armL)tablet(c,L.at[0]-6,L.at[1]-104,-.07+g*.012,t);
  arm(c,B(-160,-232),-1,L,{w:19,s:1.05});
  arm(c,B(160,-232),1,Rr,{w:19,s:1.05,hold:(x,y,dir)=>{if(sp)spoon(c,x,y,dir+H+(low?.0:.12))}});
  orbit(true);qm(true)}};
})();
