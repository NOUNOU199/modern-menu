// The two gossips: T.chars.merguez and T.chars.frite. armL / armR = viewer's left / right side.
(()=>{const {INK,LW,PAL,lerp,cl,ease,wob,rnd,shape,rr,ell,line,limb,hand,shoe,eyes,mouth,tear}=T,H=Math.PI/2;
// one arm: a = shoulder, side = -1 left / +1 right. pose = {at:[x,y],kind,dir,bend,s}
// bend > 0 always pushes the elbow outwards and down, and fades to straight when the arm turns over, so nothing snaps
function arm(c,a,side,pose,s=1,w=17){const b=pose.at,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,bend=(pose.bend??26)*cl((-dy/l*side*.8+dx/l*.6)*3,-1,1);limb(c,a,b,{bend,w});
 const cx=(a[0]+b[0])/2-dy/l*bend*2,cy=(a[1]+b[1])/2+dx/l*bend*2;
 const dir=pose.dir??Math.atan2(b[1]-cy,b[0]-cx),q=dir+H,flip=pose.flip??(Math.abs(Math.cos(q))>.35?-side*Math.sign(Math.cos(q)):-Math.sign(Math.sin(q))||1);
 hand(c,b[0]+Math.cos(dir)*12*s,b[1]+Math.sin(dir)*12*s,{kind:pose.kind||'open',dir,s:s*(pose.s||1),flip})}
// caller's armL/armR/handL/handR/dirL/dirR/bendL/bendR win over the mood's default
const pick=(p,k,d)=>{const at=p['arm'+k],o=at?{at,kind:'open'}:{...d};if(p['hand'+k])o.kind=p['hand'+k];if(p['dir'+k]!=null)o.dir=p['dir'+k];if(p['bend'+k]!=null)o.bend=p['bend'+k];return o};
// tears falling from both eyes (mood cry)
function weep(c,p,x,y,gap,drop){for(const s of[-1,1])for(let i=0;i<2;i++){const k=(p.t*.9+i*.5+(s>0?.23:0))%1;c.save();c.globalAlpha*=cl((1-k)*4);tear(c,x+s*(gap+14+k*10),y+k*k*drop,.55+.4*cl(k*4));c.restore()}}

// closed eyes: a clear lash line, because the lid alone leaves an empty circle
const shut=(c,b,r,gap)=>{if(b>.8)for(const s of[-1,1])line(c,[[s*gap-r*.72,r*.12],[s*gap,r*.72],[s*gap+r*.72,r*.12]],10)};

/* ---------- MERGUEZ ---------- */
const M='#cf412b',MD='#a52d20',ML='#ee8068',GR='#7a1d17';
T.chars.merguez={w:260,h:640,draw(c,p){p=T.pose(p);const t=p.t,m=p.mood,wh=p.whisper?(p.whisper<0?-1:1):0,low=m==='sad'||m==='cry';
 const breathe=wob(t,.45),hw=91+breathe*1.6,top=-598+(low?16:0)+breathe*-3,bot=-92;
 const bow=(m==='shock'?20:low?52:44),sway=wob(t,.32)*7+(low?16:0)-wh*46-(m==='smug'?10:0);
 const cx=u=>bow*(.62-4*(u-.5)*(u-.5))+sway*u*u,cy=u=>lerp(bot,top,u),uy=y=>(y-bot)/(top-bot);
 const nrm=u=>{const a=cx(u+.01)-cx(u-.01),b=cy(u+.01)-cy(u-.01),l=Math.hypot(a,b);return[-b/l,a/l]};         // points to the viewer's right
 const wid=u=>hw*Math.sqrt(Math.max(0,1-Math.pow(Math.abs(2*u-1),5))),at=(u,k)=>{const n=nrm(u),w=wid(u)*k;return[cx(u)+n[0]*w,cy(u)+n[1]*w]};
 const body=q=>{for(let i=0;i<=44;i++){const u=.5-.5*Math.cos(Math.PI*i/44);q[i?'lineTo':'moveTo'](...at(u,-1))}for(let i=44;i>=0;i--)q.lineTo(...at(.5-.5*Math.cos(Math.PI*i/44),1));q.closePath()};
 // heat puffs behind the head
 if(p.steam)for(let i=0;i<5;i++){const k=(t*.55+i*.2)%1,s=i%2?1:-1,x=cx(1)+s*(hw*.7+k*40+wob(k,1.2,i*.3)*9),y=top+66-k*165,r=(13+k*17)*ease(k*6)*ease((1-k)*3);if(r<2)continue;c.save();
  shape(c,q=>{for(const[a,b,e]of[[-.7,.15,.75],[.7,.15,.7],[0,-.4,.95]]){q.moveTo(x+a*r+e*r,y+b*r);q.arc(x+a*r,y+b*r,e*r,0,7)}},null,{lw:9});
  for(const[a,b,e]of[[-.7,.15,.75],[.7,.15,.7],[0,-.4,.95]])shape(c,ell(x+a*r,y+b*r,e*r,e*r),'#fff6e6',{lw:0});c.restore()}
 // legs, bottom knot
 const lx=cx(.05);for(const s of[-1,1]){limb(c,[lx+s*40,bot-26],[s*46,-28],{bend:s*(low?-6:4)});shoe(c,s*44,0,{flip:s,col:PAL.mint,s:.98})}
 const tuft=(x,y,a,s)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
  shape(c,q=>{q.moveTo(-9,4);q.quadraticCurveTo(-12,-14,-30,-34);q.quadraticCurveTo(-17,-34,-13,-46);q.quadraticCurveTo(-3,-36,3,-50);q.quadraticCurveTo(10,-37,20,-42);q.quadraticCurveTo(20,-30,32,-28);q.quadraticCurveTo(12,-14,9,4);q.closePath()},'#d9604a',{shade:{color:MD,dx:-8,dy:-4},lw:9});
  line(c,[[0,-8],[-4,-20],[-9,-30]],5,MD);line(c,[[2,-8],[5,-20],[11,-28]],5,MD);
  shape(c,rr(-16,-8,32,15,7),PAL.cream,{lw:8});c.restore()};
  const tp=at(1,0),n1=nrm(.97);
 // body
 shape(c,body,M,{shade:{color:MD,dx:-26,dy:-14}});
 c.save();c.beginPath();body(c);c.clip();
 const band=(y,k0,k1,w=19)=>{const u=uy(y),a=at(u,k0),b=at(uy(y+42*(k1-k0)/2),k1),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2+13;line(c,[a,[mx,my],b],w,GR)};
 band(-232,-.98,.55);band(-180,-.4,1.05);band(-556,.42,1.1,15);band(-420,-1.12,-.86,15);band(-372,.84,1.12,15);
 for(let i=0;i<30;i++){const u=lerp(.06,.95,rnd(i+3)),k=lerp(-.85,.85,rnd(i*3+11)),q=at(u,k);if(u>.5&&u<.9&&Math.abs(k)<.74)continue;const r=3+rnd(i*7)*3.2;shape(c,ell(q[0],q[1],r,r*.75,rnd(i)*3),i%3?'#8a2418':'#ffb455',{lw:0})}
 for(const k of[-.62,-.3,0,.3,.62])line(c,[at(.09,k*.98),[at(.04,k*.8)[0],at(.04,k*.8)[1]],at(.0,k*.2)],6,GR);
 const hl=[];for(let i=0;i<=10;i++)hl.push(at(lerp(.9,.965,i/10),lerp(-.86,-.45,i/10)));c.globalAlpha*=.9;line(c,hl,11,ML);line(c,[at(.80,-.875),at(.86,-.87)],10,ML);c.restore();
 shape(c,body,null);tuft(tp[0],tp[1]+3,Math.atan2(n1[1],n1[0])+wob(t,.8)*.07,1.12);
 // necklace: chain + small gold coin
 const uN=uy(-312),a=at(uN,-.985),b=at(uN,.985),mid=[cx(uN)+wob(t,.32,.2)*2,-262];line(c,[a,mid,b],14);line(c,[a,mid,b],6.5,'#ffd45e');
 const co=[(a[0]+b[0])/4+mid[0]/2,(a[1]+b[1])/4+mid[1]/2+17];shape(c,ell(co[0],co[1],18,18),'#ffd45e',{lw:8,shade:{color:'#e09a22',dx:-6,dy:-5}});shape(c,ell(co[0]-1,co[1]-1,7,7),'#fff0ad',{lw:0});
 // face
 const uf=uy(-458+(low?14:0)),f=[cx(uf),cy(uf)],tilt=Math.atan2(nrm(uf)[1],nrm(uf)[0])+(m==='gossip'?.04:0);c.save();c.translate(...f);c.rotate(tilt);c._skin=M;
 const look=p.look[0]||p.look[1]?p.look:m==='gossip'?[wh?-.75*wh:.8,.12]:m==='smug'?[.55,.05]:low?[0,.5]:p.look;
 c.lineWidth=8;c.strokeStyle=INK;const own=m==='gossip'||m==='smug',hop=Math.max(0,wob(t,.7))*7;eyes(c,0,0,42,44,{mood:m,look,blink:p.blink,t,brows:!own});shut(c,p.blink,42,44);
 if(own){line(c,[[-84,-50],[-48,-64],[-10,-42]],16);line(c,[[12,-76-hop],[42,-110-hop],[76,-72-hop]],16)}
 if(m==='cry')weep(c,p,0,40,44,130);
 const mx=-wh*12,md=m==='shock'?54:wh?27:36;mouth(c,mx,wh?78:m==='shock'?64+p.talk*12:72,md,{mood:m,talk:wh?Math.max(.18,p.talk):p.talk});
 if(m==='smug'||m==='gossip'&&!wh&&p.talk<.06)line(c,[[33,60],[42,64],[44,74]],7,GR);
 c.restore();
 // arms
 const uS=uy(-292),sl=at(uS,-.98),sr=at(uS,.98),g=wob(t,.9),g2=wob(t,.9,.18),hip=s=>({at:[at(uy(-186),s*.86)[0],-186],kind:'fist',dir:s>0?Math.PI*.86:Math.PI*.14,bend:66,s:.95});
 const D={gossip:[hip(-1),{at:[172+g*8,-372+g2*12],kind:'open',dir:-H+.45+g*.16,bend:34}],
  smug:[hip(-1),{at:[170+g*4,-296+g2*6],kind:'flat',dir:-.28+g*.06,bend:40}],
  happy:[{at:[-172,-404+g*14],dir:-H-.35+g*.15,bend:26},{at:[172,-404+g2*14],dir:-H+.35-g*.15,bend:26}],
  love:[{at:[-34,-226+g*3],kind:'flat',dir:-.55,bend:58},{at:[34,-222+g*3],kind:'flat',dir:-Math.PI+.55,bend:58}],
  shock:[{at:[-164+wob(t,7)*2,-452],dir:-H-.22,bend:44},{at:[164+wob(t,7,.3)*2,-452],dir:-H+.22,bend:44}],
  angry:[hip(-1),hip(1)],
  sad:[{at:[-122+g*3,-172],kind:'flat',dir:H+.1,bend:14},{at:[132+g*3,-172],kind:'flat',dir:H-.1,bend:14}],
  cry:[{at:[-120+g*3,-172],kind:'flat',dir:H+.1,bend:14},{at:[54+f[0],-330],kind:'fist',dir:-H-.5,bend:52}]}[m]||[hip(-1),{at:[165,-360+g*8],bend:30}];
 if(wh){const i=wh>0?1:0;D[1-i]=hip(-wh);D[i]={at:[f[0]+wh*76,-346+g*3],kind:'flat',dir:-H-wh*.2,bend:56,s:1.12,flip:-wh}}
 arm(c,sl,-1,pick(p,'L',D[0]));arm(c,sr,1,pick(p,'R',D[1]))}};

/* ---------- FRITE ---------- */
const F1='#ffd457',F2='#eda023',F3='#ffeaa6',FB='#d98a1c';
T.chars.frite={w:200,h:600,draw(c,p){p=T.pose(p);const t=p.t,m=p.mood,wh=p.whisper?(p.whisper<0?-1:1):0,low=m==='sad'||m==='cry',ner=m==='shock'||m==='gossip';
 const jit=m==='shock'?wob(t,8)*2.4:ner?wob(t,5)*.8:0,top=-548+(low?20:0)+wob(t,.55)*3,bot=-104,hw=66,dx=34,dy=-22;
 const bend=(low?-34:m==='shock'?6:-16)+wob(t,.4)*6,sway=(low?-26:0)-wh*50+(m==='smug'?14:0);
 const cx=y=>{const u=(y-bot)/(top-bot);return -14+bend*4*u*(1-u)+sway*u*u+jit*u},E=(s,y)=>[cx(y)+s*hw,y];
 const N=16,ys=[...Array(N+1)].map((_,i)=>lerp(bot,top,i/N)),L=ys.map(y=>E(-1,y)),R=ys.map(y=>E(1,y)),off=a=>a.map(([x,y])=>[x+dx,y+dy]);
 const wave=[];for(let i=0;i<=32;i++){const k=i/32;wave.push([lerp(L[N][0],R[N][0],k),top-10*(1-Math.cos(k*Math.PI*8))*.5-(k*(1-k))*8])}
 const poly=(...q)=>k=>{q.flat().forEach((a,i)=>k[i?'lineTo':'moveTo'](a[0],a[1]));k.closePath()},rv=a=>[...a].reverse();
 // legs
 for(const s of[-1,1]){limb(c,[cx(bot)+16+s*34,bot-12],[s*40,-26],{bend:s*(ner?-9:3),w:14});shoe(c,s*38,0,{flip:s,col:PAL.red,s:.86})}
 // 3D bar: side, top, front, then one outline
 const front=poly(L,wave,rv(R)),sideF=poly(R,[...off(wave)].slice(-1),rv(off(R))),topF=poly(wave,rv(off(wave)));
 shape(c,sideF,F2,{lw:0});shape(c,topF,F3,{lw:0});shape(c,front,F1,{lw:0});
 c.save();c.beginPath();front(c);c.clip();
 shape(c,k=>{const x=cx(top);k.moveTo(x-90,top-30);k.lineTo(x+90,top-30);k.lineTo(x+90,top+16);k.quadraticCurveTo(x+34,top+34,x+4,top+18);k.quadraticCurveTo(x-34,top+4,x-90,top+26);k.closePath()},'#f0ac34',{lw:0});
 shape(c,k=>{const x=cx(bot);k.moveTo(x-90,bot+20);k.lineTo(x+90,bot+20);k.lineTo(x+90,bot-34);k.quadraticCurveTo(x+30,bot-12,x-6,bot-24);k.quadraticCurveTo(x-40,bot-34,x-90,bot-16);k.closePath()},'#f0ac34',{lw:0});
 line(c,ys.slice(3,13).map(y=>[cx(y)-hw+15,y]),9,'#fff0b8');
 for(const[k,y]of[[.35,-214],[-.3,-178],[.62,-250],[.1,-150]])line(c,[[cx(y)+k*hw-9,y],[cx(y)+k*hw+9,y-2]],6,FB);c.restore();
 c.save();c.globalAlpha*=.9;line(c,R,6,'#a8641a');line(c,wave,6,'#a8641a');c.restore();
 for(const[k,y,a]of[[-.52,-232,.4],[.42,-186,1],[-.1,-268,.2],[-.62,-150,.9],[.7,-286,.6],[1.27,-250,.3],[1.24,-398,.8],[.05,-196,.1],[-.72,-330,.5],[1.3,-170,.7]]){c.save();c.translate(cx(y)+k*hw,y);c.rotate(a);shape(c,rr(-5.5,-5.5,11,11,2.5),'#fff',{lw:3.5,ink:'#b87420'});c.restore()}
 shape(c,poly(L,[wave[0]],off(wave),rv(off(R)),[R[0]]),null);
 // ketchup hair
 const tx=cx(top)+dx*.5,wg=wob(t,.9)*4;
 if(p.ketchup){shape(c,k=>{const y=top-14;k.moveTo(tx-88,y+8);k.quadraticCurveTo(tx-92,y-24,tx-56,y-28);k.quadraticCurveTo(tx-52,y-62,tx-12,y-60);k.quadraticCurveTo(tx+2+wg,y-76,tx-12+wg*2,y-96);k.quadraticCurveTo(tx+38+wg,y-84,tx+34,y-54);k.quadraticCurveTo(tx+66,y-52,tx+62,y-26);k.quadraticCurveTo(tx+92,y-22,tx+84,y+10);
   k.quadraticCurveTo(tx+82,y+44,tx+68,y+42);k.quadraticCurveTo(tx+56,y+40,tx+56,y+16);k.quadraticCurveTo(tx+44,y+4,tx+32,y+16);k.quadraticCurveTo(tx+20,y+28,tx+8,y+14);k.quadraticCurveTo(tx-6,y+4,tx-20,y+16);k.quadraticCurveTo(tx-34,y+28,tx-46,y+18);k.quadraticCurveTo(tx-56,y+12,tx-58,y+34);k.quadraticCurveTo(tx-62,y+58,tx-74,y+56);k.quadraticCurveTo(tx-88,y+52,tx-88,y+8);k.closePath()},PAL.red,{shade:{color:PAL.redDk,dx:-10,dy:-10}});
  line(c,[[tx-62,top-30],[tx-56,top-34]],9,'#ff9a8c');line(c,[[tx-34,top-58],[tx-26,top-64],[tx-14,top-64]],9,'#ff9a8c')}
 // face
 const fy=-428+(low?18:0),fx=cx(fy)+2;c.save();c.translate(fx,fy);c.rotate(((cx(fy-20)-cx(fy+20))/40)*.8);c._skin=F1;
 const look=p.look[0]||p.look[1]?p.look:m==='gossip'?[(wh?-.75*wh:-.75)+(wob(t,.35)>.8?.9:0),.05]:m==='smug'?[-.5,.05]:low?[0,.5]:p.look;
 c.lineWidth=8;c.strokeStyle=INK;eyes(c,0,0,35,36,{mood:m,look,blink:p.blink,t});shut(c,p.blink,35,36);
 const big=m==='shock'?1.18:1;for(const s of[-1,1])for(const[a,l]of[[-.62,17],[-.2,15]]){const X=s*36+s*Math.cos(a)*32*big,Y=Math.sin(a)*35*big;line(c,[[X,Y],[X+s*Math.cos(a-.25)*l,Y+Math.sin(a-.25)*l]],7)}
 if(m==='cry')weep(c,p,0,34,36,120);
 const mx=-wh*12;mouth(c,mx,m==='shock'?58+p.talk*8:64,m==='shock'?46:wh?21:29,{mood:m,talk:wh?Math.max(.2,p.talk):p.talk});c.restore();
 // sweat of panic
 if(p.sweat??m==='shock')for(let i=0;i<2;i++){const k=(t*.8+i*.5)%1,s=i?1:-1;c.save();c.globalAlpha*=cl(k*8)*cl((1-k)*3);tear(c,fx+(s>0?112:-86)+s*k*22,fy-78+k*70,.62);c.restore()}
 // arms
 const sy=-292,sl=[cx(sy)-hw+2,sy],sr=[cx(sy)+hw+dx-2,sy-10],g=wob(t,1.1),g2=wob(t,1.1,.2),q=ner?wob(t,6)*2:0;
 const D={gossip:[{at:[-118+q,-196+g*4],kind:'fist',dir:H-.5,bend:20},{at:[132+g*7,-366+g2*10],kind:'open',dir:-H+.35+g*.18,bend:32}],
  shock:[{at:[fx-88+q,-356],kind:'flat',dir:-H+.12,bend:62},{at:[fx+104-q,-356],kind:'flat',dir:-H-.12,bend:52}],
  smug:[{at:[-134,-300+g*5],kind:'flat',dir:-Math.PI+.3,bend:30},{at:[cx(-190)+hw+22,-188],kind:'fist',dir:Math.PI*.86,bend:54}],
  happy:[{at:[-136,-420+g*14],dir:-H-.3+g*.16,bend:22},{at:[146,-420-g*14],dir:-H+.3+g*.16,bend:22}],
  love:[{at:[-26+cx(-250),-240+g*3],kind:'flat',dir:-.6,bend:50},{at:[34+cx(-250),-238+g*3],kind:'flat',dir:-Math.PI+.6,bend:50}],
  angry:[{at:[-124,-190+g*4],kind:'fist',dir:H,bend:24},{at:[134,-190-g*4],kind:'fist',dir:H,bend:24}],
  sad:[{at:[-16+cx(-190),-192+g*3],kind:'fist',dir:.5,bend:40},{at:[32+cx(-190),-184+g*3],kind:'fist',dir:Math.PI-.5,bend:44}],
  cry:[{at:[-134,-172+g*3],kind:'flat',dir:H+.1,bend:14},{at:[fx+72,-318],kind:'fist',dir:-H-.5,bend:44}]}[m]||[{at:[-118,-186],bend:16},{at:[130,-186],bend:16}];
 if(wh){const i=wh>0?1:0;D[1-i]={at:[wh>0?-112:126,-190+g*4],kind:'fist',dir:H,bend:18};D[i]={at:[fx+wh*66,-328+g*3],kind:'flat',dir:-H-wh*.2,bend:46,s:1.12,flip:-wh}}
 arm(c,sl,-1,pick(p,'L',D[0]),.86,14);arm(c,sr,1,pick(p,'R',D[1]),.86,14)}};
})();
