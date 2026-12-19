(() => {
'use strict';
const $=id=>document.getElementById(id);
const {survey,failures,motives,topics,prices}=window.ReportData;
const audio=window.BeadAudio, icon=window.pxArt;
const img=k=>'<i class="pixel" aria-hidden="true">'+icon(k)+'</i>';
const calm=matchMedia('(prefers-reduced-motion:reduce)');
document.querySelectorAll('[data-px]').forEach(node=>node.innerHTML=icon(node.dataset.px));
const nav=$('nav'), menu=$('menu');
function toggle(open){
 nav.classList.toggle('open',open);
 menu.setAttribute('aria-expanded',String(open));
 menu.setAttribute('aria-label',open?'收起目录':'打开目录');
}
menu.onclick=()=>toggle(!nav.classList.contains('open'));
document.addEventListener('click',e=>{
 if(!menu.contains(e.target))toggle(false);
 const a=e.target.closest('a[href^="#"]');
 if(!a)return;
 if(a.classList.contains('ref'))$('sources').open=true;
 audio.tap(1);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}});
document.addEventListener('focusin',e=>{if(!e.target.closest('.bar'))toggle(false)});
if(location.hash.match(/^#s\d/))$('sources').open=true;
$('audio').onclick=()=>{
 if(audio.enabled)audio.disable();
 else if(!audio.enable()){$('audio').querySelector('b').textContent='不可用';return}
 $('audio').setAttribute('aria-pressed',String(audio.enabled));
 $('audio').querySelector('b').textContent=audio.enabled?'开':'关';
};
const parts=[...document.querySelectorAll('.part')];
let active=-2,scheduled=0;
function update(){
 scheduled=0;
 const max=document.documentElement.scrollHeight-innerHeight;
 $('progress').style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/Math.max(max,1)))+')';
 const n=parts.reduce((a,el,i)=>el.getBoundingClientRect().top<Math.min(innerHeight*.38,330)?i:a,-1);
 if(n===active)return;
 active=n;
 [...nav.children].forEach((a,i)=>{if(i===n)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
function schedule(){if(!scheduled)scheduled=requestAnimationFrame(update)}
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',schedule);
if(window.ResizeObserver)new ResizeObserver(schedule).observe(document.body);
function group(id,show,start=0){
 const list=[...$(id).querySelectorAll('button')];
 const select=n=>{list.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));show(n)};
 list.forEach((b,i)=>b.onclick=()=>{select(i);audio.tap(i)});
 select(start);
}
function flip(el,i){
 el.onclick=()=>{
   const back=el.getAttribute('aria-pressed')!=='true';
   el.setAttribute('aria-pressed',String(back));
   el.querySelector('.front').setAttribute('aria-hidden',String(back));
   el.querySelector('.back').setAttribute('aria-hidden',String(!back));
   audio.tap(i);
 };
}
function bars(rows,maximum,hot=0,fmt=n=>n+' 人',cls=''){
 return '<div class="bars '+cls+'">'+rows.map(([name,n],i)=>'<div class="barRow '+(i===hot?'hot':'')+'"><span>'+name+'</span><span class="track" aria-hidden="true"><i style="--val:'+(100*n/maximum)+'%;--idx:'+i+'"></i></span><b>'+fmt(n)+'</b></div>').join('')+'</div>';
}
group('choice',i=>{
 $('introReply').textContent=[
 '下一条视频，手指一划就到。两小时过去，屏幕里的人和事换了又换。有人却愿意把同样长的一段时间，花在一幅小小的拼豆上。',
 '剧集里的人物，在两小时里可以走过半生。关掉屏幕，也有人挑出最喜欢的一个角色，花两小时把它拼出来。',
 '两小时，够不够拼好一只巴掌大的小猫？我们问了 137 位拼豆玩家，想知道他们为什么愿意把时间交给一颗颗小豆子。'
 ][i];
},2);
const weibo=[['拼豆',23724],['手帐',18562],['毛线编织',3114],['插花',2176],['钩针',2175],['十字绣',1529],['积木',1060],['刺绣',952],['缠花',750]];
const redbook=[['拼豆',258.6,8195.3],['我染上了拼豆',161.6,4350.8],['小红书拼豆大赛',36.1,1062.5],['拼豆实用主义',43.4,1449.3]];
function combo(){
 const dots=redbook.map((r,i)=>[78+96*i,212-186*r[2]/9000]);
 let x='<h4>拼豆话题有多少次浏览和讨论？</h4><div class="series"><span>浏览量（亿次）</span><span>讨论量（万次）</span></div>';
 x+='<svg viewBox="0 0 444 241" class="combo" role="img" aria-label="4个话题的浏览量柱图和讨论量折线图，具体数值在下方表格">'+
 [0,1,2,3].map(i=>'<path stroke="currentColor" opacity=".15" d="M34 '+(212-62*i)+'h369"/><text x="29" text-anchor="end" y="'+(217-62*i)+'">'+(i*100)+'</text><text x="411" y="'+(217-62*i)+'">'+(i*3000)+'</text>').join('')+
 dots.map(([cx],i)=>'<rect x="'+(cx-23)+'" y="'+(212-redbook[i][1]*.62)+'" width="46" height="'+(redbook[i][1]*.62)+'" fill="#ffad54"/><text text-anchor="middle" x="'+cx+'" y="235">0'+(i+1)+'</text>').join('')+
 '<polyline points="'+dots.map(a=>a.join(',')).join(' ')+'" fill="none" stroke="#6555b2" stroke-width="3"/>'+dots.map(([cx,cy])=>'<rect x="'+(cx-5)+'" y="'+(cy-5)+'" width="10" height="10" fill="#6555b2"/>').join('')+'</svg>';
 return x+'<table class="topics"><thead><tr><th>话题</th><th>浏览（亿）</th><th>讨论（万）</th></tr></thead><tbody>'+redbook.map(([label,n,m],i)=>'<tr><td>0'+(i+1)+'　#'+label+'</td><td>'+n+'</td><td>'+m+'</td></tr>').join('')+'</tbody></table><p class="note">横轴为 4 个独立话题，连线辅助比较。不同话题可能重复覆盖同一内容，不能相加。采集日期未记录。</p>';
}
group('socialTabs',i=>{
 $('platform').innerHTML=i?combo():'<h4>微博手作超话热度排行</h4>'+bars(weibo,23724,0,n=>n.toLocaleString('en-US'),'shortBars')+'<p class="note">调研组记录的 11 月平台热度值，未注明年份。热度是平台指标，不等于发帖数或人数。</p>';
});
const stats=[
 ['shop','2.91','亿元','电商销售额','魔镜洞察统计，2025 年主流电商平台的拼豆销售额同比增长 896.46%。这一数值不包含全部线下门店的收入。'],
 ['house','1,601','家','相关企业','截至 2026 年 5 月 27 日，企查查记录的国内现存拼豆相关企业共有 1,601 家。统计对象是企业，一家企业可能开多家店。'],
 ['phone','9,018','%','春节团购订单增幅','抖音生活服务数据显示，2026 年春节期间，Z 世代购买拼豆团购的订单量同比增长 9,018%。这项统计只涉及该平台和这段假期。']
];
$('stats').innerHTML=stats.map(([k,n,u,title,note])=>'<button class="flip" aria-pressed="false"><span class="front">'+img(k)+'<strong>'+n+'<small>'+u+'</small></strong><b>'+title+'</b><span class="fliphint">翻面</span></span><span class="back" aria-hidden="true"><b>'+title+'</b>'+note+'<span class="fliphint">翻回</span></span></button>').join('');
[...$('stats').children].forEach(flip);
const profile=[
 ['Z 世代与千禧一代','93.41',[['Z 世代',52.46],['千禧一代',40.95],['α 世代',4.58],['X 世代',1.43],['婴儿潮世代',.58]],'按资料中的代际划分，1995 至 2009 年出生的 Z 世代占了一半以上。'],
 ['上班族与自由职业者','93.41',[['上班族与自由职业者',93.41],['其他职业',6.59]],'艾媒公开摘要将上班族和自由职业者合并列为消费主力，此处仅展示可核实的合计占比。'],
 ['二线与新一线城市','70.99',[['二线城市',43.62],['新一线城市',27.37],['一线城市',15.43],['三线城市',9.26],['四线及以下',4.32]],'超过七成受访消费者生活在二线或新一线城市，其中二线城市人数占比最高。']
];
group('profileTabs',i=>{
 const [label,percent,values,detail]=profile[i];
 $('peopleCopy').innerHTML='<p class="metric">'+img(['penguin','cup','house'][i])+'<strong>'+percent+'%</strong></p><p>'+label+'在这组消费者中的合计占比</p>';
 $('profile').innerHTML=bars(values,100,0,x=>x.toFixed(2)+'%',i===1?'workBars':'')+'<p>'+detail+'</p>';
});
const topicIcons=['penguin','star','game','heart','cat','pencil','flower','cup','pencil','gift','penguin','cat','flower','box','star','lamp','palette','tv','bird','sprout','heart'];
let page=0;
function loadCloud(n){
 page=(n+3)%3;
 const start=page*7;
 $('cloudCount').textContent=(page+1)+' / 3';
 $('cloud').innerHTML=topics.slice(start,start+7).map(([name],i)=>'<button style="--i:'+i+'">'+name.split('（')[0]+'</button>').join('');
 group('cloud',i=>{
  const [title,values]=topics[start+i];
  $('orbitCore').innerHTML=img(topicIcons[start+i]);
  $('idea').innerHTML='<h4>'+title+'</h4><p>'+values+'</p>';
 });
}
$('prevCloud').onclick=()=>{loadCloud(page-1);audio.tap(1)};
$('nextCloud').onclick=()=>{loadCloud(page+1);audio.tap(3)};
loadCloud(0);
const cross=[[137,68,61,95,39,5,2],[1,1,0,0,0,0,0],[128,63,56,91,37,5,2],[7,4,4,3,2,0,0],[1,0,1,1,0,0,0]];
function drawLikes(){
 const [base,...values]=cross[$('ageFilter').selectedIndex];
 const rows=['动漫游戏','真人形象','可爱萌物','简约符号等','国风风景等','其他'].map((name,i)=>[name,values[i]]);
 $('likes').innerHTML=bars(rows,base,values.indexOf(Math.max(...values)),x=>x+' 人 · '+(x/base*100).toFixed(1)+'%','longBars');
 $('likesNote').textContent='本组 '+base+' 人，可多选，百分比按本组人数计算。'+(base<10?'本组样本极少，不宜推断同龄人的偏好。':'');
}
$('ageFilter').onchange=drawLikes;drawLikes();
let ordered=false;
function drawPrices(){
 const list=ordered?[...prices].sort((a,b)=>a[1]-b[1]):prices;
 $('priceGrid').innerHTML='<table class="costTable"><thead><tr><th>手作项目</th><th colspan="2">体验均价（元）</th><th>绘画<br>审美</th><th>难以<br>返工</th><th>专业<br>操作</th></tr></thead><tbody>'+list.map(([name,n,...flags])=>'<tr class="'+(name==='拼豆'?'hot':'')+'"><th>'+name+'</th><td><div class="track"><i style="--val:'+n/160*100+'%"></i></div></td><td>'+n+'</td>'+flags.map(f=>'<td aria-label="'+(f?'存在':'无')+'"><span class="square '+(f?'yes':'')+'"></span></td>').join('')+'</tr>').join('')+'</tbody></table>';
}
$('costOrder').onclick=()=>{ordered=!ordered;drawPrices();$('costOrder').textContent=ordered?'恢复原顺序':'按价格排序';audio.tap(5)};
drawPrices();
const sizes=[['200 颗以内','约 30 分钟内','迷你挂件、小冰箱贴','10 cm² 以内'],['200–800 颗','约 30–120 分钟','钥匙扣、杯垫','约 10–80 cm²'],['800–2,000 颗','约 2–4 小时','小立牌、小幅场景画','约 80–200 cm²'],['2,000 颗以上','4 小时以上','大幅挂画，复杂款可达十几小时','200 cm² 以上']];
function duration(){
 const i=Number($('sizeRange').value);
 const [qty,time,what,area]=sizes[i];
 $('scaleText').innerHTML='<strong>'+time+'</strong><span>'+qty+'，'+area+'</span><p>'+what+'</p>';
 $('sizeRange').setAttribute('aria-valuetext',qty+'，'+time);
 $('sizeBars').innerHTML=bars([['小型',53],['中型',58],['偏大',26]],137,i,n=>n+' 人 · '+(100*n/137).toFixed(1)+'%','longBars')+'<p class="note">小型约 200 颗以内，中型 200 至 800 颗，偏大 800 至 2,000 颗。问卷未单列更大尺寸。</p>';
}
$('sizeRange').oninput=()=>{duration();audio.tap(3)};
duration();
$('peopleGrid').innerHTML=Array.from({length:137},(_,i)=>'<i class="'+(i<113?'yes':'no')+'"></i>').join('');
group('failTabs',i=>{
 $('failPoint').textContent=['摆豆时，73 人曾经放错颜色或位置。','62 人遇过豆子没烫熟、一碰就散。','37 人打孔时把作品打裂，或打歪了。'][i];
 $('failChart').innerHTML=bars(failures[i],113,0,n=>n+' 人','failureBars');
});
$('motives').innerHTML=bars(motives,137,0,n=>n+' 人 · '+(100*n/137).toFixed(1)+'%','longBars motives');
function ratings(id,i){
 $(id).innerHTML=survey[i].map(([name,counts],k)=>{
  const n=counts.reduce((s,c,j)=>s+c*(j+1),0)/137;
  return '<details class="rating"><summary><span>'+name+'</span><b>'+n.toFixed(2)+'</b><span class="track"><i style="--val:'+20*n+'%;--idx:'+k+'"></i></span></summary><div class="votes">'+counts.map((c,j)=>'<span>'+(j+1)+' 分<b>'+c+' 人</b></span>').join('')+'</div></details>';
 }).join('');
}
group('feelTabs',i=>ratings('scores',i));ratings('pressure',2);
const words=[
 ['成就感',15,'太累了！！！！！但是很有成就感'],
 ['喜欢',10,'我很喜欢玩拼豆'],
 ['时间',8,'开心，觉得时间被记录了。看到成品可以回忆自己当时的想法感受'],
 ['成品',7,'特别的期待最后的成品，最后做出来虽然有一点小瑕疵，但是也很有成就感'],
 ['开心',6,'和朋友去的呀 特别开心的一个下午！'],
 ['幸福',4,'可以在平凡的生活中感受到满足感，感觉非常幸福'],
 ['过程',4,'在拼的过程中非常享受'],
 ['慢慢',3,'慢慢拼的过程让人静下心来，虽然有点费耐心，但看到成品会很满足。'],
 ['很累',3,'很累，但是挺有意义的'],
 ['解压',3,'解压、好玩，拼自己喜欢的角色很有成就感'],
 ['上瘾',2,'特别上瘾，想拼10000个']
];
$('terms').innerHTML=words.map(([w,n])=>'<button>'+w+'<b>'+n+'</b></button>').join('');
group('terms',i=>$('voice').textContent='“'+words[i][2]+'”');
const roles=[
 ['体验型玩家','cup','偶尔和朋友相约，挑一张容易完成的图，给忙碌的一周留一个安静的下午。'],
 ['复刻爱好者','heart','把喜欢的动漫、游戏人物或舞台造型，按照现成图纸做成挂件和徽章。'],
 ['图纸创作者','pencil','一格格画出轮廓，调整色号和细节，再把原创图纸发到社区里交换。'],
 ['立体结构玩家','box','把一个立体物件拆成若干平面，考虑接口和受力，最后把烫好的零件拼起来。'],
 ['接单手作人','shop','接收定制需求，从选图、备料、报价到包装寄出，把手作变成一份工作。']
];
$('roles').innerHTML=roles.map(([r,k])=>'<button>'+img(k)+r+'</button>').join('');
group('roles',i=>$('roleText').textContent=roles[i][2]);
const history=[
 ['1962','pencil','一块图案板的专利','Gunnar Knutsson 在瑞典申请与作业治疗有关的图案板制作方法专利。1967 年，专利获批。',6],
 ['1971','palette','管珠遇上钉板','后来推出 Hama 品牌的丹麦厂商开始销售 Midi 豆和钉板。那时，作品还需要用胶水固定。',7],
 ['1979','iron','熨斗代替胶水','厂商推出熨烫定型的方法，让相邻的塑料豆在受热后连在一起。',7],
 ['1981','gift','走进更多家庭','美国品牌 Perler 开始经营拼豆。钉板、管珠和熨烫，成了许多家庭熟悉的手工组合。',7],
 ['2004','house','一间家庭作坊','在浙江金华，明创拼豆的前身还是一间家庭作坊。2013 年公司正式成立，早期产品主要销往海外。',8],
 ['2024','tv','从剧集走到电商平台','年底，《永夜星河》带起拼豆复刻热潮。12 月，淘宝天猫正式建立拼豆商品类目。',2],
 ['2025','star','进入年度十大商品','拼豆入选淘宝年度十大商品。喜欢同一张图纸的陌生人，开始在网上交流色号、尺寸和烫法。',4],
 ['2026','shop','从线上图纸到线下门店','春节假期，拼豆体验团购受到年轻消费者欢迎。有人第一次走进手作店，也有人已经在研究立体结构和特殊烫法。',4]
];
$('years').innerHTML=history.map(([year])=>'<button>'+year+'</button>').join('');
group('years',i=>{
 const [year,k,title,story,source]=history[i];
 $('era').innerHTML=img(k)+'<div><h4>'+year+' 年　'+title+'</h4><p>'+story+'<a class="ref" href="#s'+source+'">['+source+']</a></p></div>';
});
const trends=[
 ['簇绒','2021 年下半年至 2022 年下半年','00012100000000'],
 ['流体熊','2021 年底至 2022 年中','00012000000000'],
 ['奶油胶','2021 至 2023 年','00112121000000'],
 ['石膏娃娃','2022 至 2024 年','00001111110000'],
 ['漆扇','2024 年春至 2024 年下半年','00000000210000'],
 ['友谊串珠','2023 至 2024 年','00000011220000'],
 ['拼豆','2024 年底至 2026 年，调研时仍在持续','00000000012211'],
 ['扭扭棒','2022 至 2024 年','00001111110000'],
 ['香薰蜡烛','2020 至 2022 年','11211000000000']
];
$('trends').innerHTML='<div class="yearsRow"><span></span>'+Array.from({length:7},(_,i)=>'<b>'+(2020+i)+'</b>').join('')+'</div>'+trends.map(([t,desc,series])=>'<button aria-label="'+t+'，'+desc+'"><span>'+t+'</span>'+[...series].map(v=>'<i class="phase'+v+'"></i>').join('')+'</button>').join('');
group('trends',i=>$('trendInfo').textContent=trends[i][0]+'　'+trends[i][1],6);
document.querySelectorAll('.notes a').forEach(a=>{a.target='_blank';a.rel='noopener'});
if(window.IntersectionObserver&&!calm.matches){
 const obs=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(!e.isIntersecting)return;
  obs.unobserve(e.target);
  if(!e.target.animate)return;
  e.target.animate([{transform:'translateY(19px)',opacity:.26},{transform:'none',opacity:1}],{duration:550,easing:'ease-out'});
  e.target.querySelectorAll('.track i').forEach((b,i)=>b.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:540,delay:i*34,easing:'ease-out',fill:'backwards'}));
 }),{threshold:.05});
 document.querySelectorAll('.chart,.cards,.wideHeading,.studio,.roles,.chapter,#peopleGrid').forEach(el=>obs.observe(el));
}
schedule();
})();
