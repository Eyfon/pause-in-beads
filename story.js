(() => {
'use strict';
const $ = id => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const audio = window.BeadAudio;
const nav = $('nav');
const menu = $('menu');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '收起目录' : '打开目录');
  nav.classList.toggle('open', open);
}
menu.onclick = () => setMenu(!nav.classList.contains('open'));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setMenu(false);
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  if (a.hash.startsWith('#source')) $('sources').open = true;
  if (a.hash && a.hash !== '#top') audio.tap(2);
});
document.addEventListener('keydown', e => {
 if(e.key === 'Escape' && nav.classList.contains('open')){setMenu(false);menu.focus()}
});
document.addEventListener('focusin',e=>{
 if (nav.classList.contains('open') && !e.target.closest('.bar')) setMenu(false);
});
const sound = $('audio');
sound.onclick = () => {
  if(audio.enabled) audio.disable();
  else if(!audio.enable()){
    sound.querySelector('strong').textContent='不可用';sound.disabled=true;return;
  }
  sound.setAttribute('aria-pressed', String(audio.enabled));
  sound.querySelector('strong').textContent = audio.enabled?'开':'关';
};
const sections = [...document.querySelectorAll('.section')];
const progress = $('progress');
let frame,active=-1;
function onScroll() {
 frame=0;
 const pos=scrollY/Math.max(document.documentElement.scrollHeight-innerHeight,1);
 progress.style.transform='scaleX('+Math.min(1,Math.max(0,pos))+')';
 let now=-1;
 sections.forEach((s,i)=>{
   const box=s.getBoundingClientRect(),y=Math.min(innerHeight*.36,300);
   if(box.top<=y && box.bottom>y) now=i;
 });
 if(active!==now){
   [...nav.children].forEach((el,i)=>{if(i===now) el.setAttribute('aria-current','location');else el.removeAttribute('aria-current')});
   active=now;
 }
}
const schedule=()=>{if(!frame)frame=requestAnimationFrame(onScroll)};
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',schedule);
if('ResizeObserver' in window) new ResizeObserver(schedule).observe(document.body);
if(location.hash.startsWith('#source')) $('sources').open=true;
if(location.hash==='#top') scrollTo(0,0);
const scene=document.querySelector('.scene');
scene.addEventListener('pointermove',e=>{
 if(reduced.matches||e.pointerType!=='mouse')return;
 const r=scene.parentNode.getBoundingClientRect();
 scene.style.cssText='--yaw:'+((e.clientX-r.left)/r.width-.5)*6+'deg;--pitch:'+(.5-(e.clientY-r.top)/r.height)*5+'deg';
});
scene.addEventListener('pointerleave',()=>scene.style.cssText='');
function group(id, cb, first=0){
 const items=[...$(id).querySelectorAll('button')];
 items.forEach((button,i)=> button.onclick=()=>{
  if(button.getAttribute('aria-pressed')==='true')return;
  items.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
  audio.tap(i); cb(i);
 });
 cb(first);
}
function bars(target, rows, maximum, highlighted, unit=''){
 const box=$(target);
 box.innerHTML=rows.map(([label,n],i)=>
  '<div class="barRow '+(i===highlighted?'trackHot':'')+'"><span class="rowtext">'+label+'</span><div aria-hidden="true" class="track"><i style="--size:'+100*n/maximum+'%;--rank:'+i+'"></i></div><span class="rowval">'+n+unit+'</span></div>').join('');
}
const prices=[['串珠',20],['烤胶画',22],['拼豆',25],['石膏娃娃',25],['奶油胶',35],['流体熊',40],['羊毛毡',40],['漆扇',45],['流麻',45],['香薰蜡烛',45],['陶艺',70],['烘焙',80],['木作',100],['银饰',160],['烧玻璃',160]];
const interests=[['可爱萌物',95],['动漫游戏',68],['真人形象',61],['简约符号等',39],['国风风景等',5],['其他',2]];
const sizes=[['小型',53],['中型',58],['偏大',26]];
const market=[
 ['做一次手作，花多少钱？','元 / 次','调研组抽样的单次体验挂牌均价，每类 1 至 3 家门店。价格仅供横向比较。'],
 ['最爱拼什么？','人','137 人作答，可多选。可爱萌物包括小动物、食物和表情包等。'],
 ['最常拼多大的作品？','人','137 人作答。按问卷中的大致颗数分组，小型在 200 颗以内，中型 200 至 800 颗，偏大为 800 至 2,000 颗。']
];
let expanded=false;
function drawMarket(i){
 const [title,unit,note]=market[i];
 $('marketTitle').textContent=title;
 $('marketUnit').textContent=unit;
 $('marketNote').textContent=note;
 $('allCosts').hidden=i!==0;
 $('allCosts').setAttribute('aria-expanded',String(expanded));
 $('allCosts').textContent=expanded?'收起，查看常见 6 类':'查看全部 15 类';
 if(i===0){
   const rows=expanded?prices:[0,2,6,10,11,13].map(k=>prices[k]);
   bars('marketChart',rows,160,expanded?2:1);
 }else bars('marketChart',i===1?interests:sizes,137,i===1?0:1);
}
group('marketTabs',i=>{expanded=false;drawMarket(i)});
$('allCosts').onclick=()=>{
 const y=$('allCosts').getBoundingClientRect().top;
 expanded=!expanded; drawMarket(0);
 const top=$('allCosts').getBoundingClientRect().top;
 if(!expanded&&top<100) $('marketTabs').scrollIntoView({block:'center'});
 else if(expanded&&y<150) $('marketTabs').scrollIntoView({block:'start'});
 audio.tap(2);
};
const failures=[
 [['放错颜色或位置',73],['豆子撒落',66],['转移贴纸带起豆子',51],['缺色',43],['豆子高低不平',34],['立体搭建坍塌',25],['以上都没有',17]],
 [['烫不熟，容易散',62],['翘边卷曲',59],['过度熨烫糊掉',54],['局部受热不均',45],['粘纸拉丝',40],['烫黄烫焦',34],['串色晕染',29],['融合程度不一',20],['以上都没有',14]],
 [['打孔打裂或打歪',37],['变形、拼接错位',32],['冷却后开裂断裂',28],['水洗后变形散架',23],['以上都没有',59]]
];
group('failTabs',i=>bars('failChart',failures[i],113,0));
$('peopleGrid').innerHTML=Array.from({length:137},(_,i)=>'<i class="'+(i>=113?'no':'yes')+'"></i>').join('');
const survey=[
 [['享受图案慢慢成形',[1,6,17,40,73]],['摆豆时感到平静放松',[4,11,25,52,45]],['暂时减少刷社交平台的欲望',[5,13,26,69,24]],['暂时放下学习或工作的烦心事',[8,16,32,55,26]],['专注，不易被外界消息打扰',[12,28,37,40,20]]],
 [['亲手做出实物带来成就感',[0,3,7,32,95]],['烦躁、紧绷得到缓解',[5,8,21,15,88]],['看着成品有小小的掌控感',[2,9,24,56,46]]],
 [['长时间做不满意会感到挫败',[7,22,43,47,18]],['在意成品外观，会与他人比较',[14,31,44,36,12]],['完成后第一想法是发到社交平台',[18,34,42,32,11]]]
];
const motives=[['做出实体成品',95],['舒缓压力',93],['打发空闲时间',65],['获得专注',60],['送朋友礼物',55],['打卡与分享',24],['其他',3]];
group('moodTabs',i=>{
 const el=$('ratings');
 if(i===3){
   el.innerHTML='<div class="bars" id="motives"></div>';bars('motives',motives,137,0);
   $('ratingNote').textContent='137 人作答，可多选。数字为选择该动机的人数。';
   return;
 }
 el.innerHTML=survey[i].map(([label,counts],n)=>{
  const score=counts.reduce((acc,c,index)=>acc+c*(index+1),0)/137;
  return '<details class="rating"><summary><span class="ratinghead"><span>'+label+'</span><b>'+score.toFixed(2)+'</b></span><span class="track"><i style="--size:'+score*20+'%;--rank:'+n+'"></i></span></summary><div class="votes">'+counts.map((a,j)=>'<span>'+(j+1)+' 分<b>'+a+' 人</b></span>').join('')+'</div></details>';
 }).join('');
 $('ratingNote').textContent='137 人自评，满分 5 分。点开任意一行可查看 1 至 5 分的人数分布。';
});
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
 g.textAlign='center';g.fillStyle='#29241e';g.font='900 60px "PingFang SC","Microsoft YaHei",sans-serif';g.fillText('给生活拼个暂停键',540,1080);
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
const visible=entries=>entries.forEach(entry=>{
 if(!entry.isIntersecting)return;
 const el=entry.target;observe.unobserve(el);
 if(reduced.matches||!el.animate)return;
 el.animate([{transform:'translateY(22px)',opacity:.32},{transform:'none',opacity:1}],{duration:640,easing:'cubic-bezier(.25,.7,.2,1)'});
 if(el.classList.contains('people'))el.querySelectorAll('i').forEach((dot,i)=>dot.animate([{transform:'translate(0,-10px) scale(.6)',opacity:.3},{transform:'none',opacity:1}],{duration:280,delay:i*4,fill:'backwards'}));
 else el.querySelectorAll('.track i').forEach((t,i)=>t.animate([{transform:'scaleX(.05)'},{transform:'scaleX(1)'}],{duration:630,delay:i*25,easing:'ease-out',fill:'backwards'}));
});
if('IntersectionObserver' in window){
 var observe=new IntersectionObserver(visible,{threshold:.07});
 document.querySelectorAll('.reveal').forEach(el=>observe.observe(el));
}
schedule();
})();
