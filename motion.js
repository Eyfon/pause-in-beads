// Orthographic projection to match the 13 x 13 physical model.
(() => {
 const canvas=document.getElementById('gather'), g=canvas.getContext('2d');
 if(!g)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const img=canvas.previousElementSibling;
 const tilt=28*Math.PI/180, a=-11*Math.PI/180, scale=800/17.4;
 const beads=[];
 function piece(orange){
   const c=document.createElement('canvas'); c.width=64;c.height=84;
   const ctx=c.getContext('2d');
   const side=ctx.createLinearGradient(10,0,54,0);
   side.addColorStop(0,orange?'#ffc05a':'#ff7965');
   side.addColorStop(.5,orange?'#e4832e':'#d53729');
   side.addColorStop(1,orange?'#ae580b':'#8d261e');
   const ellipse=(y,r,paint)=>{ctx.fillStyle=paint;ctx.beginPath();ctx.ellipse(32,y,r,r*.883,0,0,7);ctx.fill()};
   ellipse(52,22,side);ctx.fillStyle=side;ctx.fillRect(10,32,44,20);
   const light=ctx.createLinearGradient(18,10,48,52);
   light.addColorStop(0,orange?'#ffc066':'#ff8162');
   light.addColorStop(.62,orange?'#ff9422':'#fa4834');
   light.addColorStop(1,orange?'#ec7a0e':'#d33121');
   ellipse(32,22,light);ellipse(32,10,orange?'#a24d17':'#911f16');
   return c;
 }
 const sprite=[piece(false),piece(true)];
 for(let row=0;row<13;row++){
   for(let col=0;col<13;col++){
     if((col===0||col===12)&&(row===0||row===12))continue;
     if(row>=3&&row<=9&&[3,4,8,9].includes(col))continue;
     const x=col-6,y=6-row,n=beads.length;
     const tx=400+(x*Math.cos(a)-y*Math.sin(a))*scale;
     const ty=353-((x*Math.sin(a)+y*Math.cos(a))*Math.cos(tilt)+.464*Math.sin(tilt))*scale;
     const angle=n*2.39996,radius=260+125*Math.sin(n*3.645);
     beads.push({tx,ty,src:sprite[Number(row<2)],dx:Math.cos(angle)*radius+400-tx,dy:Math.sin(angle)*radius*.86+353-ty,wait:.29*(1-row/13)+.13*(.5+.5*Math.sin(n*2.57))});
   }
 }
 beads.sort((l,r)=>l.ty-r.ty);
 let frame=0,prev=-1;
 const limit=t=>Math.min(1,Math.max(0,t));
 function update(){
   frame=0;const rect=canvas.getBoundingClientRect();
   const span=Math.min(Math.max(260,rect.height*1.12),innerHeight*.68);
   const amount=reduced.matches?1:limit((innerHeight-rect.top)/span);
   if(prev===amount)return;prev=amount;
   const fade=limit((amount-.92)/.08);
   img.style.opacity=fade;canvas.style.opacity=1-fade;
   if(fade>=1)return;
   g.clearRect(0,0,800,706);
   for(const b of beads){
     const t=limit((amount-b.wait)/.5),k=(1-t)**3;
     let x=b.tx+b.dx*k, y=b.ty+b.dy*k-45*Math.sin(t*Math.PI);
     g.globalAlpha=limit(.12+t*3.8);
     g.drawImage(b.src,x-32,y-42);
   }
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update)}
 if('IntersectionObserver' in window){
   const watcher=new IntersectionObserver(([record])=>{
     if(record.isIntersecting){window.addEventListener('scroll',schedule,{passive:true});schedule()}
     else window.removeEventListener('scroll',schedule)
   },{rootMargin:'240px'});
   watcher.observe(canvas);
 }else window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule);
 if(reduced.addEventListener)reduced.addEventListener('change',schedule);
 update();
})();
