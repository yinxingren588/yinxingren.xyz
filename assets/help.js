(() => {
  const root = document.querySelector('.hc');
  if (!root) return;
  const tabs = root.querySelectorAll('.hc-platform button');
  const downloads = root.querySelectorAll('.hc-app');
  function showPlatform(platform){
    tabs.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.platform===platform)));
    downloads.forEach(item=>item.hidden=item.querySelector('[data-os]').dataset.os!==platform);
  }
  const ua=navigator.userAgent;
  const appleTouch=/iPad|iPhone|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
  showPlatform(/Android/.test(ua)?'android':appleTouch?'ios':/Macintosh/.test(ua)?'macos':'windows');
  tabs.forEach(tab=>tab.addEventListener('click',()=>showPlatform(tab.dataset.platform)));

  const input = root.querySelector('#hc-query');
  const result = root.querySelector('.hc-result');
  const sections = Array.from(root.querySelectorAll('.hc-content section'));
  const links = Array.from(root.querySelectorAll('nav a'));
  const compact = text => text.toLowerCase().replace(/[\s，。？「」]/g,'');
  const aliases = new Map([
    ['安卓','android'],['苹果手机','ios'],['苹果电脑','macos'],['苹果','ios'],['iphone','ios'],['win','windows'],
    ['tg','telegram'],['折扣码','优惠码'],['促销码','优惠码'],['几折','优惠码'],['充值','支付'],['到期时间','到期'],
    ['奈飞','netflix'],['油管','youtube'],['网速','速度'],['人工智能','ai'],['加速器','线路'],['节点数量','节点'],
    ['连接不上','连接失败'],['重置流量','流量重置'],['流量刷新','流量重置'],['买断','一次性'],['抽奖次数','抽奖']
  ]);
  const textIndex = new Map(Array.from(root.querySelectorAll('details'), el => [el,compact(el.textContent)]));
  function highlight(){
    const visible = sections.filter(section => !section.hidden);
    const active = visible.filter(section => section.getBoundingClientRect().top <= 140).pop() || visible[0];
    links.forEach(link => {
      if (active && link.hash === '#' + active.id) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  function filter(value){
    input.value = value;
    const query = compact(value);
    const tokens=value.trim().split(/[\s,，、]/).map(compact).filter(Boolean).map(token=>aliases.get(token)||token);
    const isMatch = text => !query || (tokens.length>0 && tokens.every(token=>text.includes(token)));
    let count = 0;
    for(const [item,text] of textIndex) {
      item.hidden = !isMatch(text);
      if (!item.hidden) count++;
    }
    sections.forEach((section,i) => {
      if (i === 0) section.hidden = !isMatch(compact(section.textContent));
      else section.hidden = !section.querySelector('details:not([hidden])');
      links[i].hidden = section.hidden;
    });
    result.hidden = !query;
    const matches = [];
    if (count) matches.push(count + ' 条相关问答');
    if (!sections[0].hidden) matches.push('新手指南');
    result.querySelector('span').textContent = matches.length
      ? '找到' + matches.join('和') : '没有匹配的内容，请换个关键词或';
    result.querySelector('a').hidden = matches.length > 0;
    highlight();
  }
  input.addEventListener('input', () => filter(input.value));
  root.querySelectorAll('.hc-hot button').forEach(button => {
    button.addEventListener('click', () => filter(button.textContent));
  });
  result.querySelector('button').addEventListener('click', () => {
    filter('');
    input.focus();
  });
  root.querySelector('.hc-content a[href="#guide"]').addEventListener('click', () => filter(''));
  window.addEventListener('hashchange', () => {
    if(input.value && sections.some(section=>'#'+section.id===location.hash && section.hidden)){
      filter('');
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  });
  window.addEventListener('scroll', highlight, {passive:true});
  window.addEventListener('pageshow', () => filter(input.value));
})();
