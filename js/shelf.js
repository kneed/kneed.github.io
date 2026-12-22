// 书架：点书脊，在旁边显示当时的短评
{
  const note = document.querySelector('.note'), all = [...document.querySelectorAll('.sp')];
  const pick = b => {
    all.forEach(x => x.setAttribute('aria-pressed', x === b));
    note.replaceChildren();
    const add = (tag, text, href) => { const e = document.createElement(tag); e.textContent = text; if (href) e.href = href; note.append(e); };
    add('h2', b.dataset.n);
    add('small', b.dataset.m);
    add('p', b.dataset.x || '当时只记了书名，没有写短评。');
    if (b.dataset.u) add('a', '读完整的读书笔记', b.dataset.u);
  };
  all.forEach(b => b.addEventListener('click', () => pick(b)));
  if (all.length) pick(all[0]);
}
