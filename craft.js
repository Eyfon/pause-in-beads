(()=>{
'use strict';
const $=id=>document.getElementById(id),audio=window.BeadAudio,reduced=matchMedia('(prefers-reduced-motion:reduce)');
function group(id, cb, first=0){
 const items=[...$(id).querySelectorAll('button')];
 items.forEach((button,i)=> button.onclick=()=>{
  if(button.getAttribute('aria-pressed')==='true')return;
  items.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
  audio.tap(i); cb(i);
 });
 cb(first);
}
const colors={g:'#249e70',l:'#78c95a',r:'#f0462d',k:'#422824',p:'#ff858f',w:'#fffdf0',y:'#ffc020',o:'#ff912b',b:'#5898ff'};
const patterns=[
 ['小花',['....rr.rr....','...rrrrrrr...','...rrryrrr...','.rrryyyyyrrr.','.rrrywyyyrrr.','..rryyyyyrr..','...rryyyrr...','...rrrrrrr...','....rrgrr....','..gg..g..gg..','..glggggglg..','...ggggggg...','......g......']],
 ['草莓',['......g......','..gg..g..gg..','...ggggggg...','..rrgggggrr..','.rrgrrgrrgrr.','.rwrrrrrwrrr.','.rrrywrrrryr.','.ryrrrryrrrr.','..rrryrrryr..','..rryrrrrrr..','...rrrryrr...','....rrrrr....','.....rrr.....']],
 ['笑脸',['....kkkkk....','..kkyyyyykk..','.kyyyyyyyyyk.','.kyyyyyyyyyk.','kyyykyyykyyyk','kyyykyyykyyyk','kyppy yy yyppyk','kyykyyyyykyyk','kyyykkkkkyyyk','.kyyyyyyyyyk.','.kyyyyyyyyyk.','..kkyyyyykk..','....kkkkk....'].map(s=>s.replaceAll(' ',''))]
];
const board=$('board'),count=$('count'), hint=$('hint'), fill=$('fill'), dl=$('saveArt'), reset=$('again');
dl.onclick=()=>{
 const preview=new Image();preview.src=$('download').href;preview.alt='拼好的'+patterns[current][0]+'纪念卡';
 $('posterBody').replaceChildren(preview);
 if(typeof $('poster').showModal==='function')$('poster').showModal();else $('download').click();
};
$('closePoster').onclick=()=>$('poster').close();
$('poster').onclick=e=>{
 const r=e.currentTarget.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.currentTarget.close();
};
let current=0,remaining,total,steps,batch;
const picture=rows=>'<svg aria-hidden="true" viewBox="0 0 13 13">'+rows.join('').split('').map((k,i)=>k==='.'?'':'<rect x="'+(i%13)+'" y="'+Math.floor(i/13)+'" width="1.04" height="1.04" fill="'+colors[k]+'"/>').join('')+'</svg>';
$('patternTabs').innerHTML=patterns.map(([name,rows],i)=>'<button aria-pressed="'+(i===0)+'">'+picture(rows)+name+'</button>').join('');
function makeDownload(){
 const c=document.createElement('canvas');c.width=1080;c.height=1260;
 const g=c.getContext('2d');
 g.fillStyle='#fff9e9';g.fillRect(0,0,c.width,c.height);
 const dot=(x,y,r,paint)=>{g.fillStyle=paint;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
 for(let y=18;y<c.height;y+=36)for(let x=18;x<c.width;x+=36)dot(x,y,1.7,'#e4dbc2');
 const [name,rows]=patterns[current];
 rows.join('').split('').forEach((k,i)=>{
  if(k==='.')return;
  const x=540+(i%13-6)*66,y=510+(Math.floor(i/13)-6)*66;
  dot(x+3,y+8,32,'#41251124');dot(x,y+4,32,colors[k]);dot(x,y+4,32,'#3a1e003b');dot(x,y,32,colors[k]);
  const shine=g.createRadialGradient(x-7,y-24,1,x,y,34);shine.addColorStop(0,'#fff7');shine.addColorStop(.76,'#fff0');shine.addColorStop(1,'#36240f14');
  dot(x,y,32,shine);dot(x,y,15,'#fff5');dot(x,y+1,14,colors[k]);dot(x,y+1,14,'#10070080');dot(x,y+4,11,'#180e004f');
 });
 g.textAlign='center';g.fillStyle='#29241e';g.font='900 60px "PingFang SC","Microsoft YaHei",sans-serif';g.fillText('几小时，只为一幅豆',540,1080);
 g.font='500 32px "PingFang SC","Microsoft YaHei",sans-serif';g.fillText('拼豆观察     /     '+name+'     /     '+total+' 颗豆',540,1160);
 $('download').download='我的拼豆-'+name+'.png';$('download').href=c.toDataURL('image/png');
}
function finish(){
 fill.hidden=true;dl.hidden=false;
 hint.textContent='拼好啦！这幅'+patterns[current][0]+'送给你。';audio.finish();makeDownload();
 if(reduced.matches)return;
 const fx=document.querySelector('.confetti');
 for(let k=0;k<22;k++){
  const piece=document.createElement('i'), angle=k*2.4;
  piece.style.cssText='--c:'+Object.values(colors)[k%8]+';--x:'+Math.cos(angle)*board.clientWidth*.66+'px;--y:'+Math.sin(angle)*board.clientWidth*.66+'px';
  fx.append(piece);piece.addEventListener('animationend',()=>piece.remove(),{once:true});
 }
}
function addBead(button){
 if(!button.classList.contains('empty'))return;
 const focused=button===document.activeElement;
 button.className='bead added';button.disabled=true;button.removeAttribute('aria-label');button.setAttribute('aria-hidden','true');
 remaining--; count.textContent=(total-remaining)+' / '+total;
 if(remaining===0)finish();
 else {audio.tap(total-remaining);hint.textContent='再放 '+remaining+' 颗豆子';}
 if(focused&&!batch)(board.querySelector('.empty')||dl).focus({preventScroll:true});
}
function drawBoard(i){
 current=i;clearInterval(batch);batch=null;
 fill.disabled=false;fill.hidden=false;dl.hidden=true;$('download').removeAttribute('href');
 board.replaceChildren();const data=patterns[i][1].join('');
 const all=Array.from(data).map((k,j)=>k==='.'?null:j).filter(j=>j!==null);
 total=all.length;remaining=8;steps=Array.from({length:remaining},(_,j)=>all[Math.floor(total*(j+.5)/remaining)]);
 data.split('').forEach((k,j)=>{
  const missing=steps.includes(j);const el=document.createElement(missing?'button':'span');
  if(k!=='.') el.style.setProperty('--c',colors[k]);
  if(missing){
   el.className='empty';el.setAttribute('aria-label','放豆，第 '+(Math.floor(j/13)+1)+' 行第 '+(j%13+1)+' 格');
   el.onclick=()=>addBead(el);
  }else{if(k!=='.')el.className='bead';el.setAttribute('aria-hidden','true')}
  board.append(el);
 });
 count.textContent=(total-remaining)+' / '+total;hint.textContent='点按虚线空位，放入豆子';
}
group('patternTabs',drawBoard);
reset.onclick=()=>{audio.tap(0);drawBoard(current)};
fill.onclick=()=>{
 const focus=fill.matches(':focus-visible');
 fill.disabled=true;
 const step=()=>{
  const item=board.querySelector('.empty');if(item)addBead(item);
  if(!remaining){clearInterval(batch);batch=null;if(focus)dl.focus({preventScroll:true})}
 };
 if(reduced.matches){while(remaining)step()}else{batch=setInterval(step,105)}
};
})();
