// storyboard frames, 1080x1920. T.scene[name](c,t,talk) : t seconds, talk 0..1 mouth of the speaker
T.scene={
 title(c,t){T.sets.title(c,t,{k:T.cl(t/1.6)})},
 menu(c,t,talk=0){T.sets.restaurant(c,t);T.draw(c,'table',775,1475,.8,{t,mood:'smug',look:[.8,-.2]});T.draw(c,'menu',330,1590,1.22,{t,mood:'cry',talk,wind:.12*T.wob(t,.5)});T.caption(c,'15 سنة وأنا فوق هذي الطابلة…|*وبدّلتني؟!*',330,1)},
 merguez(c,t,talk=0){T.sets.confession(c,t);T.draw(c,'merguez',540,1560,1.62,{t,mood:'gossip',talk,steam:true});T.strap(c,'المرقاز','شاف كلش',{k:1});T.caption(c,'شوفوه… السومة|*مشطّبة ثلاث مرات!*',300,1)},
 frite(c,t,talk=0){T.sets.confession(c,t);T.draw(c,'frite',540,1560,1.62,{t,mood:'shock',talk,ketchup:true});T.strap(c,'الفريت','صاحبة المرقاز',{k:1});T.caption(c,'وما فيه حتى *تصويرة!*',260,1)},
 qr(c,t){T.sets.spotlight(c,t,{k:1});T.draw(c,'qr',540,1470,1.45,{t,mood:'smug',glow:.8,pose2:'cool',shades:1})},
 love(c,t,talk=0){T.sets.restaurant(c,t);const X=590,Y=1500,s=.95,q=T.chars.table.at({t,fixed:true},0);c.save();c.translate(X+q.x*s,Y+q.y*s);c.scale(.9,.9);T.chars.qr.rays(c,.8,t);c.restore();T.draw(c,'table',X,Y,s,{t,mood:'love',fixed:true,look:[.1,-.9],talk});T.draw(c,'qr',X+q.x*s,Y+q.y*s,.9,{t,mood:'happy',pose2:'wave',shadow:false});T.draw(c,'menu',165,1690,.72,{t,mood:'shock'})},
 folded(c,t,talk=0){T.sets.floor(c,t);const P=T.PAL,x=540,y=1430,s=2.35;T.shape(c,T.rr(x-80,-60,160,y-92*s+60,10),P.wood,{lw:16,shade:{color:P.woodDk,dx:-40,dy:0}});T.draw(c,'menuFolded',x,y,s,{t,talk,thumb:true});T.caption(c,'على الأقل راني *نافع…*',300,1)}};
