// 全部文章：按分类（#tech / #reading / #life）、标签（?tag=）和关键词筛选。
// 标签只列当前分类里有的，数量也按当前分类算，所以分类和标签叠加不会筛出空结果
{
  const $$ = s => [...document.querySelectorAll(s)], find = document.querySelector('#find');
  const kinds = ['tech', 'reading', 'life'], items = $$('.yr li');
  const key = h => decodeURIComponent(new URL(h, location).pathname);
  let tag = new URLSearchParams(location.search).get('tag') || '', body = null;

  const broad = ['tech', '阅读', '生活'];   // 和上面的分类重复，平时不列；从文章页点进来时才显示
  const has = (l, t) => l.dataset.tags.split(',').includes(t);
  const save = () => history.replaceState(null, '', location.pathname + (tag ? '?tag=' + encodeURIComponent(tag) : '') + location.hash);

  const show = () => {
    const h = location.hash.slice(1), kind = kinds.includes(h) ? h : 'all', q = find.value.trim().toLowerCase();
    const pool = items.filter(l => kind === 'all' || l.dataset.k === kind);
    if (tag && !pool.some(l => has(l, tag))) { tag = ''; save(); }   // 换到没有这个标签的分类，就取消标签
    $$('.tags a').forEach(a => {
      const t = a.dataset.tag, n = pool.filter(l => has(l, t)).length;
      a.textContent = t + ' ' + n;
      a.hidden = !n || (broad.includes(t) && t !== tag);
    });
    let total = 0;
    $$('.yr').forEach(y => {
      let n = 0;
      y.querySelectorAll('li').forEach(l => {
        const a = l.querySelector('a');
        const ok = (kind === 'all' || l.dataset.k === kind) && (!tag || has(l, tag)) &&
          (!q || l.textContent.toLowerCase().includes(q) || (body && (body[key(a.href)] || '').includes(q)));
        l.hidden = !ok; n += ok;
      });
      y.hidden = !n; total += n;
    });
    document.querySelector('.none').hidden = total > 0;
    const mark = (a, on) => on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
    $$('.chips a').forEach(a => mark(a, a.hash === '#' + kind));
    $$('.tags a').forEach(a => mark(a, a.dataset.tag === tag));
  };

  // 正文索引比较大，点进搜索框才加载；加载失败就只搜标题
  const load = async () => {
    if (body) return;
    body = {};
    try {
      for (const p of await (await fetch('/search.json')).json()) body[key(p.url)] = (p.subtitle + ' ' + p.content).toLowerCase();
      show();
    } catch { body = null; }
  };
  find.addEventListener('focus', load);
  find.addEventListener('input', () => { load(); show(); });

  $$('.tags a').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    tag = a.dataset.tag === tag ? '' : a.dataset.tag;   // 再点一次取消
    save();
    show();
  }));
  const route = () => { show(); if (location.hash === '#search') find.focus(); };
  addEventListener('hashchange', route);
  route();
}
