T.cover=(c,k)=>{const t=2.3,D=(n,x,y,s,o)=>T.draw(c,n,x,y,s,{t,...o}),P=T.P||{};
if(k==='A'){T.sets.drama(c,t);const X=672,Y=1715,s=.9,p={t,mood:'love',fixed:true,look:[.1,-.9],talk:.5};D('table',X,Y,s,p);const q=T.chars.table.at(p,0);T.chars.qr.rays&&(c.save(),c.translate(X,Y+q.y*s),T.chars.qr.rays(c,.7,t),c.restore());D('table',X,Y,s,p);D('qr',X+q.x*s,Y+q.y*s,.75,{mood:'smug',pose2:'cool',shadow:false});D('menu',250,1715,1.2,{mood:'cry',talk:.8,handkerchief:true,lean:-.05});}
else{T.sets.drama(c,t,{color:'#7a2bbd'});D('menu',400,1800,1.75,{mood:'cry',talk:.9,handkerchief:true,lean:-.04});D('qr',860,1660,.95,{mood:'smug',pose2:'cool',glow:1});}
const g=c.createLinearGradient(0,150,0,820);g.addColorStop(0,'rgba(20,5,10,.75)');g.addColorStop(1,'rgba(20,5,10,0)');c.fillStyle=g;c.fillRect(0,0,1080,820);
T.text(c,'الخيانة',540,455,250,{stroke:46,col:'#ffd873'});T.text(c,'15 سنة… وبدّلتني؟!',540,672,88,{stroke:26,col:'#fff3d9'})};
