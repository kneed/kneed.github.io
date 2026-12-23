// 文章页：生成目录并跟随滚动；照片多的文章把图片排成行
{
  const body = document.querySelector('[data-body]'), box = document.querySelector('.toc');

  if (box) {
    const all = [...body.querySelectorAll('h1,h2,h3,h4')].filter(h => h.id && h.textContent.trim());
    // 只取最高的两级标题
    const lv = [...new Set(all.map(h => +h.tagName[1]))].sort().slice(0, 2);
    const hs = all.filter(h => lv.includes(+h.tagName[1]));
    const long = hs.length > 14;
    let group = -1;
    const links = hs.map(h => {
      const a = document.createElement('a'), sub = +h.tagName[1] !== lv[0];
      if (!sub) group++;
      a.href = '#' + encodeURIComponent(h.id); a.textContent = h.textContent; a.className = sub ? 'sub' : ''; a.dataset.g = group;
      return a;
    });
    const nav = box.querySelector('nav'); nav.append(...links);
    const wide = matchMedia('(min-width:1101px)');
    const fit = () => { box.open = wide.matches; mark(); };
    let last = null;
    const mark = () => {
      let i = 0; hs.forEach((h, j) => { if (h.getBoundingClientRect().top < 130) i = j; });
      if (last === i + '' + wide.matches) return; last = i + '' + wide.matches;
      links.forEach((a, j) => {
        a.classList.toggle('on', j === i);
        // 目录太长时，二级标题只展开正在读的那一节
        a.hidden = long && wide.matches && a.classList.contains('sub') && a.dataset.g !== links[i].dataset.g;
      });
      const on = links[i];
      if (on && nav.scrollHeight > nav.clientHeight) nav.scrollTop = on.offsetTop - nav.clientHeight / 2;
    };
    addEventListener('scroll', mark, { passive: true });
    wide.addEventListener('change', fit); fit();
  }

  if (body && body.hasAttribute('data-photos')) {
    const single = e => e && e.tagName === 'P' && e.querySelector('img') && !e.textContent.trim();
    let row = null, tail = null;
    [...body.children].filter(single).forEach(p => {
      const head = p.previousElementSibling, cap = head && /^H[456]$/.test(head.tagName) ? head : null;
      const joined = row && (cap || p).previousElementSibling === row;
      if (!joined || row.children.length > 1) {
        row = document.createElement('div'); row.className = 'ph'; (cap || p).before(row);
      }
      p.querySelectorAll('img').forEach((img, n) => {
        const f = document.createElement('figure');
        const ratio = () => { if (img.naturalWidth) f.style.setProperty('--r', (img.naturalWidth / img.naturalHeight).toFixed(4)); };
        img.complete ? ratio() : img.addEventListener('load', ratio);
        f.append(img);
        if (cap && !n) {
          const c = document.createElement('figcaption'); c.textContent = cap.textContent.replace(/^\s*\d+\s*\.\s*/, '');
          img.alt = c.textContent; f.append(c);
        } else if (/\.(jpe?g|png|webp)$|^IMG_|^image/i.test(img.alt)) img.alt = '';
        row.append(f);
      });
      if (cap) cap.remove();
      p.remove();
    });
  }
}
