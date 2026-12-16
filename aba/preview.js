// Элементы публичной страницы без отправки заявок или подключения аналитики.
(() => {
  const one = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const host = one('#wine-config');
  const notice = one('#aba-note');
  let timer;
  function notify(message) {
    notice.textContent = message;
    notice.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => { notice.hidden = true; }, 2800);
  }

  new IntersectionObserver(([entry]) => {
    host.classList.toggle('past-card', !entry.isIntersecting && entry.boundingClientRect.top < 0);
  }, {rootMargin:'-60px 0px 0px'}).observe(host.shadowRoot.querySelector('.choices'));

  const form = one('#callback form');
  form.querySelector('.date-input').required = true;
  form.noValidate = true;
  form.addEventListener('submit', e => {
    e.preventDefault();
    notify('Это макет. Заявка не отправлена.');
  });
  const search = one('#aba-search');
  const field = search.querySelector('input');
  const results = search.querySelector('.local-results');
  const links = new Map();
  all('.catalogue-item,.service-card,.case-card,.card-with-onhover-slider').forEach(item => {
    const title = item.querySelector('.title,.text')?.textContent.trim();
    const link = item.querySelector('a') || item;
    if (title && link.href) links.set(title, link.href);
  });
  function findItems() {
    results.replaceChildren();
    for (const [title, url] of links) {
      if (!title.toLowerCase().includes(field.value.trim().toLowerCase())) continue;
      const a = document.createElement('a');
      a.textContent = title;
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      results.append(a);
    }
    if (!results.childElementCount) results.textContent = 'На этой странице совпадений нет';
  }
  field.addEventListener('input', findItems);
  search.querySelector('.close-search').onclick = () => search.close();
  const catalog = one('.catalogue-menu');
  const about = one('.about-us-navigation-block');
  function closeMenus() {
    catalog.classList.remove('show');
    about.classList.remove('show');
  }
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMenus();
  });
  document.addEventListener('click', async e => {
    const el = e.target.closest('.catalogue-menu-btn,.aboutus-menu-btn,.close-btn,.search-btn,.cart-link,.cart-item,.copy-btn,.aba-share,[data-src^="#"]');
    if (!el) return;
    e.preventDefault();
    closeMenus();
    if (el.matches('.catalogue-menu-btn')) catalog.classList.add('show');
    else if (el.matches('.aboutus-menu-btn')) about.classList.add('show');
    else if (el.matches('.cart-link,.cart-item')) {
      if (one('.cart-link .counter').textContent.trim() === '0') notify('Корзина пока пуста');
      else host.openOrder();
    } else if (el.matches('.search-btn')) {
      findItems();
      search.showModal();
      field.focus();
    } else if (el.matches('.copy-btn,.aba-share')) {
      const value = el.dataset.copyText || 'https://mrfox-tech.github.io/aba-kazino/';
      try {
        await navigator.clipboard.writeText(value);
        notify(el.dataset.copyText ? 'Скопировано' : 'Ссылка на макет скопирована');
      } catch { notify(value); }
    } else if (el.dataset.src) {
      one('#callback').scrollIntoView({block:'center',behavior:'smooth'});
    }
  });

  // Нативная прокрутка подборок мышью и касанием.
  all('.slider-wrapper').forEach(slider => {
    const track = slider.querySelector('.swiper');
    const slides = [...track.firstElementChild.children];
    const prev = slider.querySelector('.slider-prev');
    const next = slider.querySelector('.slider-next');
    const dots = slider.querySelector('.swiper-pagination');
    let step = 0;
    function move(i) {
      track.scrollTo({left:i * step,behavior:'smooth'});
    }
    function sync() {
      const index = Math.round(track.scrollLeft / step);
      prev.classList.toggle('swiper-button-disabled', track.scrollLeft < 2);
      next.classList.toggle('swiper-button-disabled', track.scrollLeft + track.clientWidth >= track.scrollWidth - 2);
      [...dots.children].forEach((dot,i) => dot.classList.toggle('swiper-pagination-bullet-active', i === index));
    }
    function layout() {
      step = slides[1].offsetLeft - slides[0].offsetLeft;
      const count = 1 + Math.round((track.scrollWidth - track.clientWidth) / step);
      dots.replaceChildren();
      for (let i = 0; i < count; i++) {
        const d = document.createElement('span');
        d.className = 'swiper-pagination-bullet';
        d.onclick = () => move(i);
        dots.append(d);
      }
      sync();
    }
    prev.onclick = () => move(Math.round(track.scrollLeft / step) - 1);
    next.onclick = () => move(Math.round(track.scrollLeft / step) + 1);
    [prev,next].forEach(btn => btn.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); btn.click(); }
    });
    track.addEventListener('scroll', sync, {passive:true});
    new ResizeObserver(layout).observe(track);
  });
})();
