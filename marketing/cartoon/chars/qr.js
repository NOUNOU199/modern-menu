// QR: the cool newcomer. Extras: shades 0..1 (default 1), glow 0..1, pose2 'cool'|'crossed'|'wave'|'point'|'walk', dir 1|-1 (walk direction), hz (walk cycles per second), dirL/dirR.
// armL / handL = the hand on the VIEWER's left (x<0), armR = viewer's right.
(()=>{const T=window.T,{PAL,INK,shape,rr,ell,line,limb,hand,wob,lerp,cl,ease,rnd}=T;
const CREAM='#fff6e2',DARK='#16302a',X0=-190,Y0=-620,BW=380,BH=500,M=12.8,PX=-160,PY=-590,COLS=25,ROWS=30,EY=-424,MY=-338,UP=-Math.PI/2,STRIDE=64,HZ=1;
const SEED=3420; // picked for an even, QR-like mix
const finder=(c,x,y)=>{const f=(d,col,r)=>{c.fillStyle=col;c.beginPath();c.roundRect(x+d*M,y+d*M,(7-2*d)*M,(7-2*d)*M,r);c.fill()};f(0,DARK,14);f(1,CREAM,9);f(2,DARK,7)};
function pattern(c){c.fillStyle=DARK;c.beginPath();
 for(let r=0;r<ROWS;r++)for(let k=0;k<COLS;k++){const top=r<8,bot=r>=ROWS-8;if((top&&(k<8||k>=COLS-8))||(bot&&k<8)||(r>=ROWS-7&&k>=COLS-7))continue; // room for the finders
  const x=PX+k*M,y=PY+r*M,cx=x+M/2,cy=y+M/2;if(!top&&!bot){if(Math.abs(cx)<139||rnd(r*31+k*7)>.5)continue;}
  if((cx/92)**2+((cy-MY-18)/66)**2<1||(top&&r===7&&Math.abs(cx)<139))continue; // clean face
  if(rnd(r*17.31+k*5.77+SEED)<.52)c.roundRect(x+.3,y+.3,M-.1,M-.1,2.5)}
 c.fill();finder(c,PX,PY);finder(c,PX+(COLS-7)*M,PY);finder(c,PX,PY+(ROWS-7)*M);
 const ax=PX+(COLS-6)*M,ay=PY+(ROWS-6)*M;c.fillStyle=DARK;c.beginPath();c.roundRect(ax,ay,M*5,M*5,6);c.fill();c.fillStyle=CREAM;c.beginPath();c.roundRect(ax+M,ay+M,M*3,M*3,4);c.fill();c.fillStyle=DARK;c.fillRect(ax+2*M,ay+2*M,M,M)}

function sneaker(c,x,y,f,rot=0){c.save();c.translate(x,y);c.scale(f,1);c.rotate(rot);
 shape(c,k=>{k.moveTo(-34,-14);k.lineTo(-32,-50);k.quadraticCurveTo(-14,-60,8,-52);k.quadraticCurveTo(22,-38,46,-34);k.quadraticCurveTo(68,-28,66,-12);k.closePath()},'#1f8a63',{lw:9,shade:{color:PAL.green,dx:3,dy:-12}});
 c.save();c.beginPath();c.moveTo(38,-37);c.quadraticCurveTo(70,-34,68,-10);c.lineTo(42,-10);c.quadraticCurveTo(34,-24,38,-37);c.fillStyle='#fff';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.lineJoin='round';c.stroke();c.restore();
 for(const[a,b]of[[4,-46],[15,-39]])line(c,[[a,b],[a+9,b-10]],6,'#fff');line(c,[[-24,-34],[-10,-24],[8,-26]],6,PAL.gold);
 shape(c,rr(-40,-18,112,19,9),PAL.white,{lw:9});c.restore()}

const BR={happy:[-.1,-64],smug:[-.06,-62],gossip:[-.1,-64],love:[.1,-66],sad:[.36,-66],cry:[.42,-66],shock:[.05,-90],angry:[-.34,-60]};
function brows(c,m){const b=BR[m]||BR.happy,one=m==='smug'||m==='gossip'||m==='happy';for(const s of[-1,1]){c.save();c.translate(s*66,EY+b[1]-(one&&s>0?12:0));c.rotate(s*b[0]);for(const[w,col]of[[28,CREAM],[14,INK]])line(c,[[-34,5],[0,-12],[34,5]],w,col);c.restore()}}
function glasses(c,k,t){const y=lerp(-606,EY,k),rot=lerp(-.05,0,k);c.save();c.translate(0,y);c.rotate(rot);c.scale(lerp(.96,1,k),lerp(.86,1,k));
 const lens=s=>q=>{q.moveTo(s*12,-34);q.lineTo(s*134,-40);q.quadraticCurveTo(s*146,-38,s*143,-16);q.quadraticCurveTo(s*134,44,s*82,46);q.quadraticCurveTo(s*26,46,s*14,-6);q.closePath()};
 line(c,[[-150,-30],[150,-30]],26,INK);line(c,[[-16,-14],[0,-24],[16,-14]],12,INK);
 for(const s of[-1,1]){shape(c,lens(s),'#0d0b12',{lw:12,ink:INK});c.save();c.beginPath();lens(s)(c);c.clip();
  const g=c.createLinearGradient(0,-40,0,48);g.addColorStop(0,'rgba(80,96,130,.75)');g.addColorStop(.65,'rgba(20,20,34,0)');c.fillStyle=g;c.fillRect(s>0?0:-150,-50,150,110);
  const sl=6*Math.sin(t*.9);c.fillStyle='#fff';c.beginPath();c.moveTo(s*78-24+sl,-48);c.lineTo(s*78+2+sl,-48);c.lineTo(s*78-34+sl,50);c.lineTo(s*78-60+sl,50);c.globalAlpha*=.92;c.fill();c.beginPath();c.moveTo(s*78+13+sl,-48);c.lineTo(s*78+22+sl,-48);c.lineTo(s*78-14+sl,50);c.lineTo(s*78-23+sl,50);c.globalAlpha*=.8;c.fill();c.restore();
  shape(c,lens(s),null,{lw:10})}
 line(c,[[-146,-33],[-80,-37]],5,'rgba(255,255,255,.55)');c.restore()}
// confident grin with one gold tooth sparkle; other moods use the shared mouth
function grin(c,p,m){const talk=p.talk;if(['sad','cry','angry','shock'].includes(m)){T.mouth(c,0,MY+(m==='shock'?4:14),46,{mood:m,talk});return}
 const w=66,h=lerp(m==='happy'||m==='love'?40:30,78,talk);c.save();c.translate(0,MY);c.rotate(-.07);
 const q=k=>{k.moveTo(-w,0);k.quadraticCurveTo(0,17,w,-10);k.quadraticCurveTo(w*.86,h*.92,4,h);k.quadraticCurveTo(-w*.72,h,-w,0);k.closePath()};
 shape(c,q,PAL.mouth,{lw:0});c.save();c.beginPath();q(c);c.clip();if(talk>.12)shape(c,ell(4,h+8,w*.55,26),PAL.tongue,{lw:0});
 const th=lerp(h+4,30,cl(talk*3));shape(c,k=>{k.moveTo(-w,-12);k.lineTo(w,-20);k.lineTo(w,th*.8);k.quadraticCurveTo(0,th*1.12,-w,th*.8);k.closePath()},PAL.white,{lw:talk>.12?5:0});
 if(talk<=.12)line(c,[[-w,h*.42],[0,h*.66],[w,h*.36]],4,'#c9b9a6');for(const x of[-34,-12,12,34])line(c,[[x,0],[x*.96,th]],3.5,'#cdbda9');c.restore();
 shape(c,q,null,{lw:10});line(c,[[w-7,-19],[w+7,-10],[w+8,3]],9);line(c,[[-w-6,-9],[-w,1]],9);c.restore()}
function chain(c,t){const n=17,sag=46+2*wob(t,.5),pt=k=>[lerp(-172,172,k),-272+sag*4*k*(1-k)];
 for(const[r,col]of[[9.5,INK],[5.6,PAL.gold]])for(let i=0;i<=n;i++){const[x,y]=pt(i/n);c.beginPath();c.ellipse(x,y,r+(i%2?0:2),r,0,0,7);c.fillStyle=col;c.fill()}
 const[x,y]=pt(.5);c.save();c.translate(x,y+18);c.rotate(.06*wob(t,.5));shape(c,rr(-17,-11,34,34,8),PAL.gold,{lw:7});c.fillStyle='#b9791f';for(const[a,b]of[[-9,-3],[2,-3],[-9,8]])c.fillRect(a,b,7,7);c.restore()}
function rays(c,g,t){c.save();c.translate(0,-370);const R=640,n=14;const gr=c.createRadialGradient(0,0,60,0,0,R);gr.addColorStop(0,`rgba(255,226,140,${.95*g})`);gr.addColorStop(.45,`rgba(255,208,104,${.55*g})`);gr.addColorStop(1,'rgba(255,208,104,0)');
 const halo=c.createRadialGradient(0,0,80,0,0,430);halo.addColorStop(0,`rgba(255,248,214,${.95*g})`);halo.addColorStop(1,'rgba(255,240,190,0)');c.save();c.rotate(t*.16);c.fillStyle=gr;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,d=(i%2?.075:.13);c.beginPath();c.moveTo(0,0);c.lineTo(R*Math.cos(a-d),R*Math.sin(a-d));c.lineTo(R*Math.cos(a+d),R*Math.sin(a+d));c.fill()}c.restore();
 c.fillStyle=halo;c.beginPath();c.arc(0,0,430,0,7);c.fill();c.restore()}
// a glove that points straight at the viewer (foreshortened)
function pointYou(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);const f=PAL.white,G='#d9e0e8';
 c.save();c.translate(12,-14);c.rotate(.22);shape(c,rr(-11,-44,22,56,11),f,{lw:7});c.restore();                               // thumb up
 shape(c,ell(16,10,36,35),f,{lw:7});                                                                                         // fist
 for(const[a,b,r]of[[35,16,-.05],[33,31,.1],[24,44,.3]])shape(c,ell(a,b,19,9.5,r),f,{lw:6.5});                                // curled fingers
 shape(c,k=>{k.moveTo(24,-12);k.lineTo(-22,-10);k.lineTo(-10,42);k.lineTo(22,18);k.closePath()},f,{lw:7,shade:{color:G,dx:2,dy:-10}}); // short index finger...
 line(c,[[13,-9],[20,1],[17,14]],5,'#b9c4d0');
 shape(c,ell(-17,16,25,27,.2),f,{lw:7.5,shade:{color:G,dx:-5,dy:-6}});                                                        // ...and its big tip, straight at you
 c.beginPath();c.ellipse(-18,17,14,16,.2,3.7,5.3);c.lineWidth=4.5;c.lineCap='round';c.strokeStyle='#b9c4d0';c.stroke();c.restore()}

// default arms per mood: [xL,yL,xR,yR,kindL,kindR,dirL,dirR,bendL,bendR]
const ARMS={happy:[-282,-232,286,-330,'fist','open',2.1,UP+.4,26,34],smug:[-222,-214,292,-232,'fist','fist',.3,1,62,-26],love:[-262,-250,262,-250,'flat','flat',UP+.5,UP-.5,40,-40],shock:[-300,-470,300,-470,'open','open',UP-.3,UP+.3,-30,30],sad:[-262,-170,262,-170,'fist','fist',2,1.1,20,-20],
 cry:[-262,-170,262,-170,'fist','fist',2,1.1,20,-20],angry:[-280,-225,280,-225,'fist','fist',2.1,1,40,-40],gossip:[-222,-214,150,-292,'fist','flat',.3,UP-.4,62,-50]};
const POSE={cool:[-222,-214,206,-402,'fist','point',.3,-2.8,62,74],wave:[-222,-214,292,-520,'fist','open',.3,UP+.1,62,40],point:[-222,-214,274,-268,'fist','you',.3,0,62,-52]};

T.chars.qr={w:380,h:620,walkSpeed:4*STRIDE*HZ,head:{x:0,y:-620},rays, // rays(c,glow,t): the glow alone, to paint BEFORE the table when he stands on her (then leave p.glow out)
 draw(c,p){const t=p.t,m=p.mood,walk=p.pose2==='walk',k=cl(p.shades??1),d=p.dir||1,hz=p.hz||HZ;
  if(p.glow>0)rays(c,cl(p.glow),t);
  // feet: in the walk one foot slides back on the ground while the other one swings forward
  const foot=o=>{const f=((t*hz+o)%1+1)%1;if(f<.5)return[lerp(STRIDE,-STRIDE,f*2),0,0];const u=(f-.5)*2,e=ease(u);return[lerp(-STRIDE,STRIDE,e),-38*Math.sin(Math.PI*u),(.42*Math.sin(Math.PI*2*u)+.12*Math.sin(Math.PI*u))]};
  const fL=walk?foot(0):[0,0,0],fR=walk?foot(.5):[0,0,0],ph=t*hz*Math.PI*2;
  const bob=walk?-9*Math.abs(Math.sin(ph))+4:2.5*wob(t,.42),sway=walk?10*Math.sin(ph):0,roll=walk?.045*Math.sin(ph)+.03*d:.008*wob(t,.21);
  const B=(x,y)=>{const a=roll,yy=y+120;return[x*Math.cos(a)-yy*Math.sin(a)+sway,x*Math.sin(a)+yy*Math.cos(a)-120+bob]}; // body to ground space
  const pL=walk?[-30+fL[0]*d,fL[1]]:[-92,0],pR=walk?[34+fR[0]*d,fR[1]]:[92,0];
  const leg=(hx,q,f,rot,b)=>{const h=B(hx,-128);limb(c,h,[q[0]-f*4,q[1]-48],{bend:b,w:19});sneaker(c,q[0],q[1],f,rot)};
  if(walk){leg(56*1,pR,d,fR[2],-12*d);leg(-56,pL,d,fL[2],-12*d)}else{leg(-70,pL,-1,0,-7);leg(70,pR,1,0,7)}
  // arms: hands in front of the card are drawn after it
  let A=(POSE[p.pose2]||ARMS[m]||ARMS.happy).slice();const s1=wob(t,.42)*4;
  if(walk){const w=Math.sin(ph);A=[-262-14*w*d,-226-34*Math.max(0,w),262-14*w*d,-226-34*Math.max(0,-w),'fist','fist',2,1.1,34+8*w,-34+8*w]}
  if(p.pose2==='wave')A[7]=UP+.12+.34*wob(t,1.6),A[2]+=13*wob(t,1.6);
  if(p.pose2==='cool')A[3]+=2*wob(t,.42);
  const drawArm=(sd,x,y,kind,dir,bend,own)=>{const a=B(sd*186,-356),h=B(x,y+(own?0:s1*sd));limb(c,a,kind==='you'?[h[0]+42,h[1]+6]:h,{bend});kind==='you'?pointYou(c,h[0],h[1],1.42+.07*wob(t,1.2)):hand(c,h[0],h[1],{kind,dir,flip:sd,s:1.02})};
  const L=()=>drawArm(-1,p.armL?p.armL[0]:A[0],p.armL?p.armL[1]:A[1],p.handL||(p.armL?'open':A[4]),p.dirL??(p.armL?UP-.2:A[6]),p.armL?26:A[8],p.armL),R=()=>drawArm(1,p.armR?p.armR[0]:A[2],p.armR?p.armR[1]:A[3],p.handR||(p.armR?'open':A[5]),p.dirR??(p.armR?UP+.2:A[7]),p.armR?-26:A[9],p.armR);
  // body
  c.save();c.translate(sway,bob-120);c.rotate(roll);c.translate(0,120);
  shape(c,rr(X0,Y0,BW,BH,46),PAL.green,{shade:{color:'#0e3329',dx:-13,dy:-11}});c.beginPath();c.moveTo(X0+12,Y0+110);c.lineTo(X0+12,Y0+46);c.arcTo(X0+12,Y0+12,X0+46,Y0+12,34);c.lineTo(X0+84,Y0+12);c.lineWidth=5;c.lineCap='round';c.strokeStyle='#5fb596';c.stroke();
  shape(c,rr(X0+21,Y0+21,BW-42,404,28),CREAM,{lw:7,shade:{color:'#f0dcb4',dx:-7,dy:-7}});
  c.save();c.beginPath();c.roundRect(X0+24,Y0+24,BW-48,398,25);c.clip();pattern(c);c.restore();
  // brand line on the lower frame; stays readable when the character is mirrored
  c.save();if(p.flip)c.scale(-1,1);const F='italic 500 52px Newsreader';c.font=F;c.direction='ltr';const a1=c.measureText('Modern ').width,a2=c.measureText('Menu').width,x0=-(a1+a2)/2;
  c.textBaseline='alphabetic';c.textAlign='left';c.fillStyle=PAL.cream;c.fillText('Modern ',x0,-145);c.fillStyle=PAL.gold;c.fillText('Menu',x0+a1,-145);c.restore();
  chain(c,t);
  if(k<.97){c._skin=CREAM;c.save();c.lineWidth=7;c.strokeStyle=INK;T.eyes(c,0,EY,47,64,{mood:m==='happy'?'smug':m,look:p.look,blink:p.blink,t,brows:false});if(p.blink>.85)for(const s of[-1,1]){c.beginPath();c.ellipse(s*64,EY,42,47,0,.12,Math.PI-.12);c.lineWidth=14;c.lineCap='round';c.stroke()}c.restore()}
  brows(c,m);grin(c,p,m);glasses(c,ease(k),t);
  if(m==='cry')for(const s of[-1,1]){const q=((t*.9+(s>0?.5:0))%1+1)%1;c.save();c.globalAlpha*=cl((1-q)*5);T.tear(c,s*112,EY+56+q*150,.85);c.restore()}
  c.restore();
  if(p.pose2==='crossed'&&!p.armL&&!p.armR){ // arms crossed low, so that the grin stays free
   for(const s of[1,-1]){const S=B(s*186,-352),E=B(s*218,-208),H=B(-s*104,-284+s1*.4),hose=(w,col)=>{c.beginPath();c.moveTo(...S);c.quadraticCurveTo(...B(s*234,-300),...B(s*226,-240));c.quadraticCurveTo(...E,...B(s*166,-226));c.lineTo(...H);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()};
    c.save();c.beginPath();c.moveTo(...B(-164,-560));c.lineTo(...B(164,-560));c.lineTo(...B(164,-206));c.lineTo(...B(-164,-206));c.clip();hose(29,CREAM);c.restore();hose(17,INK);hand(c,H[0],H[1],{kind:s>0?'fist':'flat',dir:s>0?Math.PI+.25:-.25,flip:s>0?1:-1,s:.98})}
  }else{L();R()}}};
})();
