// TABLE «الطابلة»: the heartbreaker. Extras: wobble -1..1, fixed, wedge (folded paper under the short leg), dirL/dirR (finger angle).
// armL / handL = the hand on the VIEWER's left (x<0), armR = viewer's right.
(()=>{const T=window.T,{PAL,INK,shape,rr,ell,line,limb,hand,wob,lerp,cl}=T;
const TOP=-520,RX=410,RY=50,TH=34,LEGX=228,GAP=36,FACE='#ffe3cf',TILT=Math.asin(GAP/(LEGX*2));
const front=x=>TOP+RY*Math.sqrt(Math.max(0,1-(x/RX)**2)); // y of the front rim of the top at x
// how far she is tipped. Pivot = the good front leg (right). wobble -1: the short leg lands, +1: it swings up
const angle=p=>p.fixed?0:(w=>w<0?w*TILT:w*TILT*.62)(cl(p.wobble||0,-1,1));
const place=(p,x,y)=>{const a=angle(p),dx=x-LEGX;return{x:LEGX+dx*Math.cos(a)-y*Math.sin(a),y:dx*Math.sin(a)+y*Math.cos(a),a}};

const heelPath=k=>{k.moveTo(-26,-60);k.lineTo(14,-60);k.bezierCurveTo(20,-36,46,-30,62,-12);k.quadraticCurveTo(68,0,54,0);k.lineTo(32,0);k.bezierCurveTo(16,-2,6,-18,-8,-24);k.lineTo(-11,0);k.lineTo(-25,0);k.lineTo(-29,-26);k.quadraticCurveTo(-32,-46,-26,-60);k.closePath()};
function frontLeg(c,s,y){c.save();c.translate(s*LEGX,y);c.scale(s,1);
 shape(c,k=>{k.moveTo(-34,-260);k.lineTo(26,-260);k.lineTo(13,-54);k.lineTo(-24,-54);k.closePath()},PAL.wood,{shade:{color:PAL.woodDk,dx:-13,dy:0}});
 shape(c,rr(-34,-112,57,22,10),PAL.wood,{lw:9,shade:{color:PAL.woodDk,dx:-14,dy:-4}});
 shape(c,heelPath,PAL.red,{lw:10,shade:{color:PAL.redDk,dx:-2,dy:-13}});line(c,[[2,-46],[12,-36],[24,-29]],7,'#ffb3a8');c.restore()}
function backLeg(c,s){shape(c,k=>{k.moveTo(s*150-24,-300);k.lineTo(s*150+24,-300);k.lineTo(s*158+14,-44);k.lineTo(s*158-14,-44);k.closePath()},'#7d4522',{lw:10})}

// CLOTH: fanned gingham, dress shape, wavy hem
const hemY=(x,t)=>-134+11*Math.cos(x/345*Math.PI*6)+3*Math.sin(t*2.1+x*.02);
function clothPath(k,t){k.moveTo(-262,TOP+4);k.quadraticCurveTo(0,TOP+22,262,TOP+4);k.quadraticCurveTo(300,front(306)-14,308,front(308)+16);
 k.bezierCurveTo(300,-400,302,-330,346,hemY(346,t));for(let x=338;x>=-346;x-=12)k.lineTo(x,hemY(x,t));k.lineTo(-346,hemY(-346,t));
 k.bezierCurveTo(-302,-330,-300,-400,-308,front(308)+16);k.quadraticCurveTo(-300,front(306)-14,-262,TOP+4);k.closePath()}
function cloth(c,t){shape(c,k=>clothPath(k,t),'#fff6ea',{lw:0});c.save();c.beginPath();clothPath(c,t);c.clip();
 const N=13,cw=680/N,fx=(u,v)=>u*(v<.16?lerp(.84,.92,v/.16):lerp(.92,1.03,((v-.16)/.84)**1.6)),Y=v=>v<.16?lerp(TOP-6,TOP+RY,v/.16):lerp(TOP+RY,-118,(v-.16)/.84),bow=(x,v)=>-(1-Math.sqrt(Math.max(0,1-(x/RX)**2)))*lerp(RY,16,v);
 c.fillStyle='rgba(226,48,40,.5)';
 for(let i=0;i<N;i+=2){c.beginPath();for(let j=0;j<=16;j++){const v=j/16;c.lineTo(fx(-340+i*cw,v),Y(v))}for(let j=16;j>=0;j--){const v=j/16;c.lineTo(fx(-340+(i+1)*cw,v),Y(v))}c.fill()}
 const rows=[[.0,.09],[.2,.32],[.44,.56],[.68,.80],[.92,1.05]];
 for(const[a,b]of rows){c.beginPath();for(let x=-360;x<=360;x+=20)c.lineTo(x,Y(a)+bow(x,a));for(let x=360;x>=-360;x-=20)c.lineTo(x,Y(b)+bow(x,b));c.fill()}
 // soft shade where the cloth drops over the edge, and at the right side
 c.fillStyle='rgba(120,20,20,.16)';c.beginPath();for(let x=-360;x<=360;x+=20)c.lineTo(x,front(x)+2);for(let x=360;x>=-360;x-=20)c.lineTo(x,front(x)+TH-8);c.fill();
 c.fillStyle='rgba(120,20,20,.2)';c.beginPath();c.moveTo(262,-470);c.bezierCurveTo(258,-380,268,-280,300,-100);c.lineTo(400,-100);c.lineTo(400,-480);c.fill();
 // white lace at the hem
 c.beginPath();for(let x=-360;x<=360;x+=12)c.lineTo(x,hemY(x,t)-20);c.lineTo(360,-60);c.lineTo(-360,-60);c.fillStyle='#fffaf2';c.fill();c.beginPath();for(let x=-360;x<=360;x+=12)c.lineTo(x,hemY(x,t)-20);c.lineWidth=5;c.strokeStyle=PAL.redDk;c.stroke();
 c.restore();
 for(const x of[-287,287])line(c,[[x*1.02,hemY(x,t)-12],[x*.985,-205],[x*.965,-250]],6,'rgba(120,20,20,.55)');
 shape(c,k=>clothPath(k,t),null)}

// LIPS: own mouth so that she always has full red lips
const LIP={happy:[.55,0],love:[.6,.2],smug:[.42,0],gossip:[.3,.1],sad:[-.5,0],cry:[-.55,.4],angry:[-.4,0],shock:[0,.6]};
function lips(c,x,y,w,mood,talk){const[k,min]=LIP[mood]||LIP.happy,o=Math.max(talk,min),RED='#d81e2c';c.save();c.translate(x,y);
 if(mood==='smug')c.rotate(-.13);
 if(mood==='shock'){const h=w*(.62+.4*o);shape(c,ell(0,h*.32,w*.72,h),RED,{lw:9});shape(c,ell(0,h*.32,w*.42,h*.66),PAL.mouth,{lw:6});c.save();c.beginPath();c.ellipse(0,h*.32,w*.42-3,h*.66-3,0,0,7);c.clip();shape(c,ell(0,h*.95,w*.36,h*.34),PAL.tongue,{lw:0});c.restore();c.restore();return}
 const cy=-k*w*.42,m=k*w*.42,h=w*(k<0?1.25:.86)*o,up=15+4*o,lo=k<0?29:20+3*o; // corners, middle line, opening, lip thickness
 const inTop=q=>q.quadraticCurveTo(0,m*1.1-h*.12,w*.86,cy),outer=q=>{q.moveTo(-w,cy);q.bezierCurveTo(-w*.6,cy*.4+m*.2-up*1.1,-w*.3,m*.35-up*1.9-h*.06,0,m*.55-up*.75-h*.06);q.bezierCurveTo(w*.3,m*.35-up*1.9-h*.06,w*.6,cy*.4+m*.2-up*1.1,w,cy);q.bezierCurveTo(w*.8,m+h*.95+lo*.8,w*.4,m+h*1.05+lo*1.25,0,m+h*1.05+lo*1.25);q.bezierCurveTo(-w*.4,m+h*1.05+lo*1.25,-w*.8,m+h*.95+lo*.8,-w,cy);q.closePath()};
 shape(c,outer,RED,{lw:9,shade:{color:'#a8121f',dx:0,dy:-7}});
 if(o<.06)line(c,[[-w*.86,cy],[0,m*1.55],[w*.86,cy]],8);
 else{const inn=q=>{q.moveTo(-w*.86,cy);inTop(q);q.bezierCurveTo(w*.7,m+h*.9,w*.36,m+h*1.02,0,m+h*1.02);q.bezierCurveTo(-w*.36,m+h*1.02,-w*.7,m+h*.9,-w*.86,cy);q.closePath()};
  shape(c,inn,PAL.mouth,{lw:0});c.save();c.beginPath();inn(c);c.clip();shape(c,ell(0,m+h*1.12,w*.5,Math.min(w*.3,h*.45)),PAL.tongue,{lw:0});if(k>0)shape(c,rr(-w*.62,cy-4,w*1.24,m*.55-cy+8,8),PAL.white,{lw:0});c.restore();shape(c,inn,null,{lw:6})}
 line(c,[[-w*.2,m+h*1.02+lo*.72],[0,m+h*1.02+lo*.82],[w*.14,m+h*1.02+lo*.74]],5,'#ff8d8d');c.restore()}

const heartPath=(k,chin)=>{const w=214,b=-160+chin;k.moveTo(0,-432);k.bezierCurveTo(-46,-478,-w,-480,-w,-354);k.bezierCurveTo(-w,-248,-122,b-6,0,b);k.bezierCurveTo(122,b-6,w,-248,w,-354);k.bezierCurveTo(w,-480,46,-478,0,-432);k.closePath()};
function face(c,p){const t=p.t,m=p.mood==='guilty'?'sad':p.mood,ey=-332,r=63,gap=86,R=m==='shock'?r*1.18:r;
 shape(c,k=>heartPath(k,20*cl(p.talk*1.6)),FACE,{lw:9,shade:{color:'#f6c4ab',dx:-9,dy:-9}});
 for(const s of[-1,1]){c.fillStyle=m==='sad'||m==='cry'?'rgba(255,120,130,.38)':'rgba(255,96,116,.55)';c.beginPath();c.ellipse(s*140,-243,m==='love'?35:29,m==='love'?23:18,0,0,7);c.fill()}
 // eyeshadow, then lashes (they fall with the blink), then the eyes on top
 for(const s of[-1,1]){const ex=s*gap;c.save();c.beginPath();c.ellipse(ex,ey-13,R*.98,R*1.05,0,Math.PI,0);c.fillStyle='#f08aa0';c.fill();c.restore();
  const drop=p.blink*.85+(m==='smug'&&s<0?.1:0);for(const[a,l]of[[-.88,26],[-.5,38],[-.12,36]]){const A=a+drop,x=ex+s*R*.9*Math.cos(A),y=ey+R*Math.sin(A),B=A-.25+drop*.3;line(c,[[x,y],[x+s*l*.55*Math.cos(B+.25),y+l*.55*Math.sin(B+.25)],[x+s*l*Math.cos(B-.12),y+l*Math.sin(B-.12)]],10)}}
 c._skin=FACE;c.lineWidth=7;c.strokeStyle=INK;T.eyes(c,0,ey,r,gap,{mood:m,look:p.look,blink:p.blink,t});
 if(p.blink>.85)for(const s of[-1,1]){shape(c,ell(s*gap,ey,R*.9-3,R-3),'#f6a9b4',{lw:0});c.beginPath();c.ellipse(s*gap,ey,R*.9,R,0,.12,Math.PI-.12);c.lineWidth=16;c.lineCap='round';c.strokeStyle=INK;c.stroke()} // closed: painted lid and a heavy lash line
 lips(c,0,m==='shock'?-232:-234,57,m,p.talk);
 c.fillStyle=INK;c.beginPath();c.arc(84,-212,6.5,0,7);c.fill(); // beauty mark
 if(m==='cry')for(const s of[-1,1])for(const o of[0,.5]){const k=((t*.9+o+(s>0?.25:0))%1+1)%1;c.save();c.globalAlpha*=cl((1-k)*5)*cl(k*8);T.tear(c,s*(gap+34+14*k),ey+52+k*150,.95);c.restore()}}

// default arms per mood: [xL,yL,xR,yR, kindL,kindR, dirL,dirR, bendL,bendR]
const UP=-Math.PI/2,ARMS={happy:[-425,-250,430,-385,'fist','open',2.2,UP+.35,34,46],love:[-246,-222,246,-222,'flat','flat',UP+.55,UP-.55,88,-88],smug:[-352,-228,452,-420,'fist','flat',.2,UP+.75,70,48],
 shock:[-462,-462,462,-462,'open','open',UP-.35,UP+.35,-40,40],sad:[-64,-128,64,-128,'point','point',0,Math.PI,56,-56],cry:[-242,-236,242,-236,'flat','flat',UP+.45,UP-.45,88,-88],angry:[-420,-235,420,-235,'fist','fist',2.2,.9,-34,34],gossip:[-352,-228,178,-210,'fist','flat',.2,UP-.35,70,-60]};

T.chars.table={w:820,h:570,top:{y:TOP,x0:-330,x1:330},shortLeg:{x:-LEGX-18,y:-GAP},angle,
 // where a point of the table (default: its surface) really is while she rocks: {x,y,a}. Use it to move whoever stands on her
 at:(p,x=0,y=TOP)=>place(p,x,y),
 draw(c,p){const t=p.t,m=p.mood==='guilty'?'sad':p.mood,a=angle(p),A=ARMS[m]||ARMS.happy;
  for(const s of[-1,1])T.shadow(c,s*LEGX+s*16,3,58);
  if(p.wedge){c.save();c.translate(-LEGX-18,0);for(let i=0;i<3;i++)shape(c,rr(-58+i*4,-12*(i+1),112-i*6,12,4),i%2?PAL.paperDk:PAL.paper,{lw:6});c.restore()}
  c.save();c.translate(LEGX,0);c.rotate(a);c.translate(-LEGX,0);
  backLeg(c,-1);backLeg(c,1);
  shape(c,rr(-330,-470,660,78,14),PAL.woodDk);                         // rail under the top
  frontLeg(c,-1,-GAP);frontLeg(c,1,0);
  // the top: thick edge, then the surface with grain
  const edge=k=>{k.moveTo(-RX,TOP);k.lineTo(-RX,TOP+TH);k.ellipse(0,TOP+TH,RX,RY,0,Math.PI,0,true);k.lineTo(RX,TOP);k.ellipse(0,TOP,RX,RY,0,0,Math.PI,true);k.closePath()};
  shape(c,edge,PAL.woodDk,{lw:T.LW});
  shape(c,ell(0,TOP,RX,RY),'#dd9750');c.save();c.beginPath();c.ellipse(0,TOP,RX-6,RY-6,0,0,7);c.clip();
  for(const[y,x0,x1]of[[-556,-150,90],[-546,-290,-60],[-546,30,300],[-533,-370,-120],[-534,60,260],[-519,-385,-250],[-520,290,390],[-504,-350,-280],[-505,280,345]])line(c,[[x0,y+3],[(x0+x1)/2,y-3],[x1,y+2]],5,PAL.wood);
  c.restore();line(c,[[-392,TOP+17],[-372,TOP+30],[-338,TOP+42]],6,'#eab573');
  // gold hoops hanging from both ends of the top
  for(const s of[-1,1]){c.save();c.translate(s*388,TOP+TH+16);c.rotate(-a*1.6+.07*wob(t,.55,s*.1));for(const[w,col]of[[20,INK],[9,PAL.gold]]){c.beginPath();c.arc(0,36,25,0,7);c.lineWidth=w;c.strokeStyle=col;c.stroke()}shape(c,ell(0,4,9,9),PAL.gold,{lw:6});c.beginPath();c.arc(0,36,25,2.5,3.5);c.lineWidth=5;c.strokeStyle='#fff3c9';c.stroke();c.restore()}
  cloth(c,t);
  c.save();c.translate(0,1.6*wob(t,.4));face(c,p);c.restore();
  // arms come out of the sides of the dress
  const sw=wob(t,.45)*5,lx=(p.armL||A)[0],ly=p.armL?p.armL[1]:A[1]+sw,rx=p.armR?p.armR[0]:A[2],ry=p.armR?p.armR[1]:A[3]-sw,tw=m==='sad'&&!p.armL&&!p.armR?7*wob(t,1.1):0;
  const arm=(sx,x,y,kind,dir,bend,flip)=>{limb(c,[sx*303,-388],[x,y],{bend});hand(c,x,y,{kind,dir,flip,s:1.06})};
  arm(-1,lx+tw,ly,p.handL||(p.armL?'open':A[4]),p.dirL??(p.armL?UP-.2:A[6]),p.armL?30:A[8],-1);
  arm(1,rx-tw,ry,p.handR||(p.armR?'open':A[5]),p.dirR??(p.armR?UP+.2:A[7]),p.armR?-30:A[9],1);
  c.restore()}};
})();
