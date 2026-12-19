(() => {
  'use strict';
  const root = document.getElementById('gallery');
  if (!root) return;
  const imgList = [
    'finishes/1.webp', 'finishes/2.webp', 'finishes/3.webp', 'finishes/4.webp',
    'finishes/5.webp', 'finishes/6.webp', 'finishes/7.webp', 'finishes/8.webp',
    'finishes/9.webp', 'finishes/10.webp', 'finishes/11.webp'
  ];
  const styles = [
    ['亮面烫', '像镜子一样反光，颜色通透。', '小件上的宝石高光很抢眼，精细处容易烫糊。', '红色糖葫芦上的镜面高光', '#ffd7c6', '#fc5344', '#ad2846'],
    ['雾面烫', '光线落在细腻的雾面上，反光很弱。', '适合保留五官、礼物包装等小细节。', '戴着蓝色派对帽的小企鹅', '#c6ebf4', '#5e99ed', '#4053a3'],
    ['哑光烫', '基础烫法，能看清一颗颗豆子的痕迹。', '适用的图案和尺寸很广，新手也容易上手。', '招财小羊身上保留的圆形豆粒', '#ffe49a', '#ffad29', '#c55528'],
    ['澡巾烫', '细小颗粒均匀铺开，像一层磨砂。', '适合复古小动物，细密的面部线条可能变模糊。', '小兔子表面的磨砂质感', '#f4dce8', '#e78294', '#994270'],
    ['褶皱烘焙纸烫', '揉出不同的折痕，每一张纹路都不重样。', '适合表现岩石和背景，极小图案容易丢失细节。', '咖啡豆袋表面的不规则折痕', '#ffd9a8', '#db8852', '#944131'],
    ['灯芯绒烫', '一排排细条纹，像灯芯绒布料。', '适合拼衣服或布艺，图案太小会看不清条纹。', '红蓝格纹杯垫上的细条纹', '#e9dcff', '#ae87e3', '#734999'],
    ['蒸笼布烫', '经纬交错，留下整齐的方格。', '适合华夫格或织物背景，大图更显纹理。', '蓝底小狗图案表面的网格', '#c4ebde', '#43c6ac', '#197e80'],
    ['粗闪格力特', '大片亮闪错落分布，光感强烈。', '大面积背景很出彩，小图的细节容易被盖住。', '玫瑰花束上闪亮的大颗粒', '#fbd3e3', '#f75591', '#a52771'],
    ['细闪格力特', '星星点点的细闪，光泽更含蓄。', '适合点缀小细节，也可以用在精细图案上。', '戴厨师帽的小熊和细闪光点', '#ffefb5', '#f99d4c', '#bd522a'],
    ['仙杜瑞拉烫', '丝绒底上有像水波一样的流光。', '适合表现天空和海浪，精细的五官容易被干扰。', '蓝橙色画面上的波光纹路', '#d1e1ff', '#8b7bef', '#624296'],
    ['毛巾烫', '蓬松的绒感，让轮廓看起来更柔软。', '适合毛茸茸的小动物，深色部分可能有些发灰。', '围着格子围巾的白色兔子', '#e0efc7', '#8ac27e', '#497455']
  ];
  const icon = path => '<svg aria-hidden="true" viewBox="0 0 18 18" width="18" height="18" fill="currentColor"><path d="' + path + '"/></svg>';
  const chevron = icon('M5 2h3v2h2v2h2v2h2v3h-2v2h-2v2H8v2H5v-3h2v-2h2v-2h2V9H9V7H7V5H5Z');
  const heart = icon('M3 2h4v2h4V2h4v2h2v6h-2v2h-2v2h-2v2H7v-2H5v-2H3v-2H1V4h2Z');
  const flip = icon('M3 3h9V1h2v2h2v2h2v2h-2v2h-2V7h-2V6H3v4H0V6h1V4h2ZM15 15H6v2H4v-2H2v-2H0v-2h2V9h2v2h2v1h9V8h3v4h-1v2h-2Z');
  const glass = icon('M3 1h7v2H3zM1 3h2v7H1zM3 10h7v2H3zm7-7h2v7h-2zm1 8h3v2h2v2h2v3h-3v-2h-2v-2h-2zM6 4h1v2h2v1H7v2H6V7H4V6h2Z');
  const sparkle = icon('M8 1h2v5h2v2h5v2h-5v2h-2v5H8v-5H6v-2H1V8h5V6h2Z');
  const pad = n => String(n).padStart(2, '0');
  root.innerHTML = `
    <div class="glTools">
      <span class="glHelp">左右滑动，点卡片看实拍</span>
      <div class="glPager">
        <button type="button" class="glPrev" aria-label="上一张烫法卡">${chevron}</button>
        <span class="glIndex"></span>
        <button type="button" class="glNext" aria-label="下一张烫法卡">${chevron}</button>
      </div>
    </div>
    <div class="glList" role="region" tabindex="0" aria-label="十一种烫法，左右滑动或用方向键切换"></div>
    <p class="glChoice" role="status"></p>
    <dialog class="glDialog" aria-label="烫法实拍大图">
      <div><strong></strong><button type="button" aria-label="关闭大图" autofocus>×</button></div>
      <img alt="">
    </dialog>`;
  const get = selector => root.querySelector(selector);
  const list = get('.glList'), prev = get('.glPrev'), next = get('.glNext'), dialog = get('.glDialog');
  const tap = n => window.BeadAudio?.tap(n);
  let liked = -1;
  const favs = [], cards = [];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  styles.forEach(([name, about, use, alt, bg, color, shadow], i) => {
    const card = document.createElement('div');
    card.className = 'glCard';
    card.style.cssText = '--glBG:' + bg + ';--glMain:' + color + ';--glDark:' + shadow;
    card.innerHTML = `
      <button type="button" class="glFlipper" aria-pressed="false" aria-label="${name}，${about}${use} 点击看实拍">
        <span class="glFaces">
          <span class="glFace glFront">
            <span class="glPicture glTexture${i + 1}" aria-hidden="true">
              <span class="glStamp">${pad(i + 1)}</span>${sparkle}${sparkle}
              <span class="glToken"><span class="glPixel"></span></span>
            </span>
            <span class="glCopy">
              <strong>${name}</strong>
              <span>${about}${use}</span>
            </span>
          </span>
          <span class="glFace glBack">
            <img loading="lazy" decoding="async" src="${imgList[i]}" alt="${alt}">
            <strong>${name}</strong>
          </span>
        </span>
        <span class="glTurn">${flip}<span>看实拍</span></span>
      </button>
      <button type="button" aria-label="选中${name}" aria-pressed="false" class="glLike">${heart}<span>选这款</span></button>
      <button type="button" aria-label="放大${name}实拍图" class="glOpen" hidden>${glass}放大</button>`;
    list.append(card);
    cards.push(card);
    const flipper = card.querySelector('.glFlipper'), like = card.querySelector('.glLike'), open = card.querySelector('.glOpen');
    favs.push(like);
    flipper.onclick = () => {
      const back = card.classList.toggle('glFlipped');
      flipper.setAttribute('aria-pressed', String(back));
      flipper.setAttribute('aria-label', back ? name + '实拍，' + alt + '，点击翻回介绍' : name + '，' + about + use + ' 点击看实拍');
      card.querySelector('.glTurn span').textContent = back ? '看介绍' : '看实拍';
      open.hidden = !back;
      tap(i);
    };
    like.onclick = () => {
      liked = liked === i ? -1 : i;
      favs.forEach((fav, j) => {
        fav.setAttribute('aria-pressed', String(j === liked));
        fav.setAttribute('aria-label', j === liked ? '取消选择' + styles[j][0] : '选中' + styles[j][0]);
        fav.querySelector('span').textContent = j === liked ? '已选中' : '选这款';
      });
      get('.glChoice').textContent = liked < 0 ? '' : '你选择了' + name + '。' + use;
      tap(i + 3);
    };
    open.onclick = () => {
      const picture = dialog.querySelector('img');
      picture.alt = alt;
      picture.src = imgList[i];
      dialog.querySelector('strong').textContent = name;
      dialog.showModal();
    };
  });
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.addEventListener('click', e => {
    const r = dialog.getBoundingClientRect();
    if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
  const spacing = () => cards[1].offsetLeft - cards[0].offsetLeft;
  const first = () => Math.round(list.scrollLeft / spacing());
  function go(dir) {
    list.scrollTo({left: (first() + dir) * spacing(), behavior: reduced.matches ? 'instant' : 'smooth'});
    tap(1);
  }
  function progress() {
    prev.disabled = list.scrollLeft <= 1;
    next.disabled = list.scrollWidth - list.clientWidth - list.scrollLeft <= 2;
    const visible = Math.max(1, Math.round(list.clientWidth / spacing()));
    const last = next.disabled ? cards.length : Math.min(cards.length, first() + visible);
    const start = next.disabled ? last - visible + 1 : first() + 1;
    get('.glIndex').textContent = pad(start) + (last === start ? '' : '–' + pad(last)) + ' / 11';
  }
  list.addEventListener('scroll', progress, {passive:true});
  list.addEventListener('keydown', e => {
    if(e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      if (e.target === list) go(e.key === 'ArrowRight' ? 1 : -1);
      else {
        const index = cards.indexOf(e.target.closest('.glCard')) + (e.key === 'ArrowRight' ? 1 : -1);
        const dest = cards[index];
        if (dest) {
          dest.querySelector('.glFlipper').focus({preventScroll:true});
          list.scrollTo({left: index * spacing(), behavior: reduced.matches ? 'instant' : 'smooth'});
        }
      }
    }
  });
  prev.onclick = () => go(-1);
  next.onclick = () => go(1);
  if ('ResizeObserver' in window) new ResizeObserver(progress).observe(list);
  else window.addEventListener('resize', progress);
  progress();
})();
