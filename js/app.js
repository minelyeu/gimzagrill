/* Gimza Grill — интерактив: меню, карточка товара, корзина, карусель, часы работы точек, анимации. */
(function () {
  'use strict';
  const D = window.GIMZA, R = window.GimzaRender, Art = window.GimzaArt;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = R.esc, rub = R.rub;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* приватный режим */ } },
  };

  // ---------- плавное появление фото после загрузки ----------
  const shown = (img) => img.classList.add('ok');
  document.addEventListener('load', (e) => { if (e.target.classList && e.target.classList.contains('photo')) shown(e.target); }, true);
  document.addEventListener('error', (e) => { if (e.target.classList && e.target.classList.contains('photo')) shown(e.target); }, true);
  const settle = (root = document) => $$('img.photo', root).forEach((i) => { if (i.complete) shown(i); });

  // ---------- сборка страницы из content.js (перекрывает пререндер, если файл меню поменяли) ----------
  const P = R.page(D);
  $('#cats').innerHTML = P.nav; $('#menu').innerHTML = P.sections; $('#strip').innerHTML = P.strip;
  $('#slides').innerHTML = P.promos; $('#dots').innerHTML = P.dots; $('#points-list').innerHTML = P.points; $('#facts').innerHTML = P.facts;
  $('#menu-note').textContent = D.menuNote || '';
  $('#year').textContent = new Date().getFullYear();
  settle();
  const link = (sel, url) => { const a = $(sel); if (!a) return; const u = R.safeHref(url); a.hidden = !u; if (u) a.href = u; };
  ['#top-eda', '#cart-eda', '#foot-eda'].forEach((s) => link(s, D.yandexEda));
  ['#top-vk', '#foot-vk'].forEach((s) => link(s, D.vk));

  const items = new Map((D.items || []).filter((it) => it && it.id && !it.hidden).map((it) => [it.id, it]));
  const points = D.points || [];

  // ---------- появление при прокрутке ----------
  const io = 'IntersectionObserver' in window && !reduce
    ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -40px 0px', threshold: 0.12 })
    : null;
  $$('.reveal').forEach((el) => (io ? io.observe(el) : el.classList.add('in')));
  window.GimzaApp = true;

  // ---------- точки и часы работы ----------
  const toMin = (s) => { const [h, m] = String(s || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
  // время Ижевска (UTC+4), а не часового пояса посетителя
  let tzFmt = null;
  try { tzFmt = new Intl.DateTimeFormat('ru-RU', { timeZone: D.timeZone || 'Europe/Samara', hour: '2-digit', minute: '2-digit', month: 'numeric', hourCycle: 'h23' }); } catch { tzFmt = null; }
  function localParts(d) {
    if (!tzFmt) return { h: d.getHours(), m: d.getMinutes(), mon: d.getMonth() + 1 };
    const o = {}; for (const p of tzFmt.formatToParts(d)) o[p.type] = p.value;
    return { h: (+o.hour) % 24, m: +o.minute, mon: +o.month };
  }
  function hoursFor(p, t) {
    const w = p.winter && p.winter.months && p.winter.months.includes(t.mon) ? p.winter : p;
    return { open: w.open || p.open, close: w.close || p.close };
  }
  function status(p, d = new Date()) {
    const t = localParts(d), h = hoursFor(p, t), now = t.h * 60 + t.m, o = toMin(h.open), c = toMin(h.close);
    const open = c > o ? now >= o && now < c : now >= o || now < c; // c ≤ o — работает за полночь
    return open ? { open, text: `Открыто до ${h.close}` } : { open, text: `Закрыто · откроется в ${h.open}` };
  }
  let pointId = store.get('gimza-point', points[0] && points[0].id);
  if (!points.some((p) => p.id === pointId)) pointId = points[0] && points[0].id;
  const sel = $('#point-select');
  sel.innerHTML = points.map((p) => `<option value="${esc(p.id)}">${esc(p.title)}</option>`).join('');
  sel.value = pointId || '';
  sel.addEventListener('change', () => { pointId = sel.value; store.set('gimza-point', pointId); paintStatus(); renderCart(); });
  function paintStatus() {
    const p = points.find((x) => x.id === pointId);
    const top = $('#top-status');
    if (p) { const s = status(p); top.textContent = s.text; top.classList.toggle('open', s.open); }
    points.forEach((x) => { const el = $(`[data-status="${CSS.escape(x.id)}"]`); if (!el) return; const s = status(x); el.textContent = s.text; el.className = 'point-status ' + (s.open ? 'open' : 'closed'); });
  }
  paintStatus(); setInterval(paintStatus, 60000);

  // ---------- корзина ----------
  // ключ строки: id блюда + вариант; хранится в браузере
  // сохранённая корзина проверяется: блюдо и вариант должны существовать, количество — целое 1…99
  function cleanCart(raw) {
    if (!Array.isArray(raw)) return [];
    const out = [];
    for (const l of raw) {
      if (!l || typeof l !== 'object' || !items.has(l.id)) continue;
      const it = items.get(l.id), q = Number(l.qty), vs = Array.isArray(it.variants) ? it.variants : [];
      if (!Number.isInteger(q) || q < 1) continue;
      let v = l.v ?? null;
      if (vs.length) { if (!vs.some((x) => x.id === v)) { if (vs.length === 1) v = vs[0].id; else continue; } } else v = null;
      const ex = out.find((x) => x.id === l.id && x.v === v);
      if (ex) ex.qty = Math.min(99, ex.qty + q); else out.push({ id: l.id, v, qty: Math.min(99, q) });
    }
    return out;
  }
  let cart = cleanCart(store.get('gimza-cart', []));
  const variantOf = (it, vid) => (it.variants || []).find((v) => v.id === vid) || null;
  const linePrice = (l) => { const it = items.get(l.id), v = variantOf(it, l.v); return (v ? Number(v.price) : R.minPrice(it)) || 0; };
  const total = () => cart.reduce((s, l) => s + linePrice(l) * l.qty, 0);
  const count = () => cart.reduce((s, l) => s + l.qty, 0);
  const qtyOf = (id) => cart.filter((l) => l.id === id).reduce((s, l) => s + l.qty, 0);
  function addToCart(id, v, qty = 1) {
    const l = cart.find((x) => x.id === id && (x.v || null) === (v || null));
    if (l) l.qty = Math.min(99, l.qty + qty); else cart.push({ id, v: v || null, qty });
    saveCart();
  }
  function saveCart() { cart = cart.filter((l) => l.qty > 0); store.set('gimza-cart', cart); paintCartBtn(); paintCards(); }
  function paintCartBtn() {
    const n = count(), sum = total();
    $('#cart-count').textContent = n; $('#cart-sum').textContent = n ? rub(sum) : '';
    $('#cart-btn').classList.toggle('full', n > 0);
    $('#cart-btn').setAttribute('aria-label', n ? `Корзина: ${n} шт. на ${rub(sum)}` : 'Корзина пуста');
    const bar = $('#cartbar'); bar.hidden = false; bar.classList.toggle('show', n > 0); bar.inert = n === 0;
    $('#cartbar-sum').textContent = n ? `${n} шт · ${rub(sum)}` : '';
  }
  // на карточке: «В корзину» превращается в счётчик «− 2 +»; у блюд с вариантами — число на кнопке «Выбрать»
  function paintCards() {
    $$('.card').forEach((c) => {
      const id = c.dataset.id, n = qtyOf(id), q = $('.qty', c), add = $('.btn-add', c);
      c.classList.toggle('in-cart', n > 0);
      if (q) { q.hidden = n === 0; add.hidden = n > 0; $('output', q).textContent = n; }
      else if (add) { if (n) add.dataset.count = n; else delete add.dataset.count; }
    });
  }
  function bump() { const b = innerWidth <= 640 ? $('#cartbar') : $('#cart-btn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }

  // летящая в корзину картинка
  function fly(fromEl) {
    const target = innerWidth <= 640 ? $('#cartbar') : $('#cart-btn');
    if (reduce || !fromEl || !fromEl.animate) { bump(); return; }
    const a = fromEl.getBoundingClientRect(), r = target.getBoundingClientRect();
    const b = target.id === 'cartbar' ? { left: r.left, width: r.width, height: r.height, top: innerHeight - 16 - r.height } : r;
    if (!a.width) { bump(); return; }
    const f = fromEl.cloneNode(true); f.classList.add('flyer', 'ok'); f.removeAttribute('loading');
    Object.assign(f.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
    document.body.appendChild(f);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2), s = 40 / a.width;
    f.animate([
      { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1, borderRadius: '18px' },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 120}px) scale(${(1 + s) / 2}) rotate(-12deg)`, opacity: 1, offset: 0.55, borderRadius: '40%' },
      { transform: `translate(${dx}px, ${dy}px) scale(${s}) rotate(-24deg)`, opacity: 0.5, borderRadius: '50%' },
    ], { duration: 760, easing: 'cubic-bezier(.45,0,.3,1)' }).onfinish = () => { f.remove(); bump(); };
  }
  let toastT = 0;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1900); }

  // ---------- карточка товара ----------
  const dlg = $('#product');
  const pm = { it: null, v: null, qty: 1, opener: null, photo: null };
  function openProduct(id, opener) {
    const it = items.get(id); if (!it) return;
    const v0 = it.variants && it.variants[0] ? it.variants[0].id : null;
    Object.assign(pm, { it, v: v0, qty: 1, opener: opener || document.activeElement, photo: null });
    $('#p-title').textContent = it.title;
    $('#p-desc').textContent = it.desc || '';
    const comp = R.compOf(it);
    $('#p-comp').innerHTML = comp.length ? `<h3>Состав</h3><ul>${comp.map((c, i) => `<li style="--i:${i}">${esc(c)}</li>`).join('')}</ul>` : '';
    const pt = points.find((x) => x.id === pointId);
    $('#p-meta').innerHTML = pt ? `<span>Самовывоз</span><b>${esc(pt.title)}</b><i class="${status(pt).open ? 'open' : ''}">${esc(status(pt).text)}</i>` : '';
    const badge = $('#p-badge'); badge.hidden = !it.badge; badge.textContent = it.badge || ''; badge.className = `badge b-${R.badgeTone(it.badge)}`;
    $('#p-variants').innerHTML = R.hasVariants(it) ? it.variants.map((v) => `<button type="button" role="radio" data-v="${esc(v.id)}" aria-checked="${v.id === pm.v}" tabindex="${v.id === pm.v ? 0 : -1}">${esc(v.title)}${v.weight ? ` <small>${esc(v.weight)}</small>` : ''}</button>`).join('') : '';
    // миниатюры: у блюд с вариантами фото переключается вариантом, у остальных — листается
    const ph = it.variants && it.variants.some((v) => v.image) ? [] : R.photosOf(it);
    $('#p-thumbs').innerHTML = ph.length > 1 ? ph.map((u, i) => `<button type="button" data-photo="${esc(u)}" aria-label="Фото ${i + 1} из ${ph.length}" aria-pressed="${i === 0}">${R.img(u, { sizes: '80px', lazy: false })}</button>`).join('') : '';
    $('#p-art').innerHTML = '';
    paintProduct();
    settle($('#p-thumbs'));
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0; // фокус на «×» в первом кадре анимации шторки прокручивает окно вниз
    history.replaceState(null, '', '#item-' + id);
  }
  function showPhoto(u) {
    if (pm.photo === u) return; pm.photo = u;
    const box = $('#p-art'), olds = $$('.photo:not(.p-old), .art:not(.p-old)', box);
    box.insertAdjacentHTML('beforeend', u ? R.img(u, { big: true, lazy: false, alt: pm.it.title }) : Art.svg({ art: pm.it.art }));
    const nu = box.lastElementChild; nu.classList.add('p-new');
    if (nu.complete) shown(nu);
    olds.forEach((o) => { o.classList.add('p-old'); setTimeout(() => o.remove(), reduce ? 0 : 450); });
    $$('#p-thumbs [data-photo]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.photo === u)));
  }
  function paintProduct() {
    const it = pm.it, v = variantOf(it, pm.v), price = (v ? Number(v.price) : R.minPrice(it)) * pm.qty;
    $('#p-qty').textContent = pm.qty; $('#p-minus').disabled = pm.qty <= 1;
    $('#p-add').textContent = `В корзину · ${rub(price)}`;
    $('#p-w').textContent = (v && v.weight) || it.weight || '';
    $$('#p-variants button').forEach((b) => { const on = b.dataset.v === pm.v; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
    const keep = pm.photo && $$('#p-thumbs [data-photo]').some((b) => b.dataset.photo === pm.photo);
    showPhoto(keep ? pm.photo : R.mainImage(it, pm.v));
  }
  $('#p-thumbs').addEventListener('click', (e) => { const b = e.target.closest('[data-photo]'); if (b) showPhoto(b.dataset.photo); });
  $('#p-variants').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) { pm.v = b.dataset.v; paintProduct(); } });
  $('#p-variants').addEventListener('keydown', (e) => { // стрелки переключают вариант
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    const fwd = e.key === 'ArrowRight' || e.key === 'ArrowDown';
    const vs = pm.it.variants, i = vs.findIndex((v) => v.id === pm.v), n = vs[(i + (fwd ? 1 : vs.length - 1)) % vs.length];
    pm.v = n.id; paintProduct(); $(`#p-variants [data-v="${CSS.escape(n.id)}"]`).focus(); e.preventDefault();
  });
  $('#p-minus').addEventListener('click', () => { pm.qty = Math.max(1, pm.qty - 1); paintProduct(); });
  $('#p-plus').addEventListener('click', () => { pm.qty = Math.min(99, pm.qty + 1); paintProduct(); });
  $('#p-add').addEventListener('click', () => {
    addToCart(pm.it.id, pm.v, pm.qty);
    const v = variantOf(pm.it, pm.v);
    fly($('#p-art .photo:not(.p-old), #p-art .art'));
    toast(`${pm.it.title}${v ? ' · ' + v.title : ''} — в корзине`);
    dlg.close();
  });
  dlg.addEventListener('close', () => {
    if (location.hash.startsWith('#item-')) history.replaceState(null, '', location.pathname + location.search);
    const o = pm.opener, sl = o && o.closest && o.closest('.slide');
    const back = sl && !sl.classList.contains('on') ? $('.slide.on') : o;
    if (back && document.contains(back)) back.focus({ preventScroll: true });
  });

  // клики по меню: карточка, «В корзину», счётчик, слайды, полоса популярного
  let downOn = null;
  document.addEventListener('pointerdown', (e) => { downOn = e.target; });
  document.addEventListener('click', (e) => {
    const close = e.target.closest('[data-close]'); if (close) { close.closest('dialog').close(); return; }
    if (e.target instanceof HTMLDialogElement) { if (downOn === e.target) e.target.close(); return; } // клик по фону
    const dec = e.target.closest('[data-dec-item]');
    if (dec) {
      const id = dec.dataset.decItem, l = [...cart].reverse().find((x) => x.id === id);
      if (l) { l.qty--; saveCart(); }
      const card = dec.closest('.card');
      if (card && !qtyOf(id)) $('.btn-add', card).focus();
      return;
    }
    const add = e.target.closest('[data-add]');
    if (add) {
      const it = items.get(add.dataset.add); if (!it) return;
      if (R.hasVariants(it)) { openProduct(it.id, add); return; }
      const inStepper = !!add.closest('.qty'), card = add.closest('.card');
      addToCart(it.id, it.variants && it.variants[0] ? it.variants[0].id : null);
      if (inStepper) { bump(); return; }
      fly(card && card.querySelector('.photo, .art'));
      toast(`${it.title} — в корзине`);
      const q = card && $('.qty [data-add]', card); if (q) q.focus(); // фокус переезжает на «+» в счётчике
      return;
    }
    const open = e.target.closest('[data-open]');
    if (open && items.has(open.dataset.open)) { e.preventDefault(); openProduct(open.dataset.open, open); }
  });

  // ---------- «волна» от нажатия на кнопки ----------
  if (!reduce) {
    document.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('.btn-add, .btn-main, .cart-btn, .cartbar, .qty button, .seg button, .slide-cta, .btn-ghost');
      if (!b) return;
      const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, s = document.createElement('span');
      s.className = 'ripple'; Object.assign(s.style, { width: d + 'px', height: d + 'px', left: e.clientX - r.left - d / 2 + 'px', top: e.clientY - r.top - d / 2 + 'px' });
      b.appendChild(s); setTimeout(() => s.remove(), 650);
    });
  }

  // ---------- подсветка карточки за курсором ----------
  if (fine && !reduce) {
    document.addEventListener('pointermove', (e) => {
      const c = e.target.closest && e.target.closest('.card, .mini, .point, .how-steps li');
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });
  }

  // ---------- корзина: окно ----------
  const cdlg = $('#cart');
  function renderCart() {
    const body = $('#cart-body'), form = $('#cart-form');
    const note = $('#form-note'); note.textContent = ''; note.className = 'form-note'; // текст заказа устарел
    if (!cart.length) {
      body.innerHTML = `<div class="empty">${Art.svg({ art: 'fries' })}<b>Корзина пуста</b>Добавьте что-нибудь горячее из меню.</div>`;
      form.hidden = true; return;
    }
    form.hidden = false;
    body.innerHTML = cart.map((l, i) => {
      const it = items.get(l.id), v = variantOf(it, l.v);
      return `<div class="line">${R.visual(it, { variant: l.v, sizes: '72px', lazy: false })}<div><b>${esc(it.title)}</b><small>${v ? esc(v.title) + (v.weight ? ' ' + esc(v.weight) : '') + ' · ' : ''}${rub(linePrice(l))}</small></div>
        <div class="line-r"><b>${rub(linePrice(l) * l.qty)}</b><div class="stepper"><button type="button" data-dec="${i}" aria-label="Убрать одну: ${esc(it.title)}">−</button><output>${l.qty}</output><button type="button" data-inc="${i}" aria-label="Добавить ещё: ${esc(it.title)}">+</button></div></div></div>`;
    }).join('');
    settle(body);
    $('#cart-total').textContent = rub(total());
    const cp = $('#cart-points');
    cp.innerHTML = points.map((p) => `<label><input type="radio" name="point" value="${esc(p.id)}" ${p.id === pointId ? 'checked' : ''}><span>${esc(p.title)}<small>${esc(p.address)} · ${esc(status(p).text)}</small></span></label>`).join('');
  }
  $('#cart-body').addEventListener('click', (e) => {
    const inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
    if (!inc && !dec) return;
    const i = +(inc || dec).dataset[inc ? 'inc' : 'dec'];
    cart[i].qty = Math.max(0, Math.min(99, cart[i].qty + (inc ? 1 : -1)));
    const keepFocus = cart[i].qty > 0 ? (inc ? `[data-inc="${i}"]` : `[data-dec="${i}"]`) : null;
    saveCart(); renderCart();
    (keepFocus && $(keepFocus)) ? $(keepFocus).focus() : $('#cart .x').focus();
  });
  $('#cart-points').addEventListener('change', (e) => { if (e.target.name === 'point') { pointId = e.target.value; sel.value = pointId; store.set('gimza-point', pointId); paintStatus(); } });
  let cartOpener = null;
  const openCart = (e) => { cartOpener = e.currentTarget; $('#form-note').textContent = ''; renderCart(); cdlg.showModal(); };
  $('#cart-btn').addEventListener('click', openCart); $('#cartbar').addEventListener('click', openCart);
  cdlg.addEventListener('close', () => { if (cartOpener) cartOpener.focus({ preventScroll: true }); });

  // оформление: если указан orderEndpoint — отправляем заказ; иначе честно показываем текст заказа
  $('#cart-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target, note = $('#form-note');
    const name = f.elements.name, phone = f.elements.phone, consent = f.elements.consent;
    const okName = name.value.trim().length >= 2, okPhone = (phone.value.match(/\d/g) || []).length >= 10;
    name.setAttribute('aria-invalid', String(!okName)); phone.setAttribute('aria-invalid', String(!okPhone));
    note.className = 'form-note err';
    if (!okName) { note.textContent = 'Укажите имя.'; name.focus(); return; }
    if (!okPhone) { note.textContent = 'Проверьте номер телефона — нужно 10–11 цифр.'; phone.focus(); return; }
    if (!consent.checked) { note.textContent = 'Подтвердите согласие на обработку данных.'; consent.focus(); return; }
    const p = points.find((x) => x.id === pointId) || points[0];
    const order = {
      point: p && p.title, address: p && p.address, name: name.value.trim(), phone: phone.value.trim(), comment: f.elements.comment.value.trim(),
      items: cart.map((l) => { const it = items.get(l.id), v = variantOf(it, l.v); return { title: it.title + (v ? ` (${v.title})` : ''), qty: l.qty, price: linePrice(l) }; }),
      total: total(),
    };
    const text = [`Заказ на самовывоз — ${order.point} (${order.address})`, ...order.items.map((x) => `• ${x.title} × ${x.qty} = ${rub(x.price * x.qty)}`), `Итого: ${rub(order.total)}`,
      `${order.name}, ${order.phone}`, order.comment && `Комментарий: ${order.comment}`].filter(Boolean).join('\n');
    const endpoint = R.safeHref(D.orderEndpoint);
    if (endpoint && /^https?:/.test(endpoint)) {
      const btn = $('#cart-submit'), body = $('#cart-body'); btn.disabled = true; body.inert = true; note.className = 'form-note'; note.textContent = 'Отправляем…';
      try {
        const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(order) });
        if (!res.ok) throw new Error(res.status);
        cart = []; saveCart(); renderCart(); f.reset();
        body.innerHTML = `<div class="empty" role="status" tabindex="-1">${Art.svg({ art: 'shawarma' })}<b>Заказ принят!</b>Ждём вас: ${esc(order.point)}.</div>`;
        body.querySelector('.empty').focus();
      } catch { note.className = 'form-note err'; note.textContent = 'Не удалось отправить. Попробуйте ещё раз.'; }
      finally { btn.disabled = false; body.inert = false; }
      return;
    }
    // отправка с сайта пока не подключена
    note.className = 'form-note';
    note.innerHTML = '';
    const box = document.createElement('div'); box.className = 'order-done';
    box.innerHTML = `<span>Онлайн-оформление пока не подключено. Покажите этот заказ на точке${D.phone ? ` или позвоните: <a href="tel:${esc(D.phone.replace(/[^\d+]/g, ''))}">${esc(D.phone)}</a>` : ''}.</span><pre></pre><button class="btn-ghost" type="button">Скопировать заказ</button>`;
    box.querySelector('pre').textContent = text;
    box.querySelector('button').addEventListener('click', async (ev) => {
      try { await navigator.clipboard.writeText(text); ev.target.textContent = 'Скопировано ✓'; } catch { ev.target.textContent = 'Выделите текст и скопируйте'; }
    });
    note.appendChild(box);
  });

  // ---------- панель категорий: подсветка текущего раздела, полоса прогресса ----------
  const catbar = $('#catbar'), progress = $('#progress');
  new IntersectionObserver(([e]) => catbar.classList.toggle('stuck', !e.isIntersecting), { threshold: 0 }).observe($('.top'));
  const links = $$('#cats a');
  const secs = links.map((a) => document.getElementById('cat-' + a.dataset.cat)).filter(Boolean);
  function activeCat() {
    const y = catbar.getBoundingClientRect().bottom + 40;
    let cur = null; for (const s of secs) if (s.getBoundingClientRect().top <= y) cur = s;
    links.forEach((a) => {
      const on = !!cur && 'cat-' + a.dataset.cat === cur.id;
      if (on && !a.classList.contains('on')) {
        const strip = $('#cats'), ar = a.getBoundingClientRect(), sr = strip.getBoundingClientRect();
        strip.scrollTo({ left: strip.scrollLeft + ar.left - sr.left - (strip.clientWidth - ar.width) / 2, behavior: reduce ? 'auto' : 'smooth' });
      }
      a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  }
  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; activeCat(); }); } }, { passive: true });
  activeCat();

  // ---------- карусель ----------
  const slides = $$('.slide'), dots = $$('.dot');
  let cur = 0, timer = 0, paused = false, userPaused = false;
  const SLIDE_MS = 6500;
  document.documentElement.style.setProperty('--slide-ms', SLIDE_MS + 'ms');
  function go(i) {
    cur = (i + slides.length) % slides.length;
    slides.forEach((s, k) => { s.classList.toggle('on', k === cur); s.setAttribute('aria-hidden', String(k !== cur)); s.tabIndex = k === cur ? 0 : -1; });
    dots.forEach((d, k) => { d.classList.toggle('on', k === cur); d.setAttribute('aria-current', String(k === cur)); });
  }
  const hero = $('.hero');
  const paintPause = () => hero.classList.toggle('held', paused || userPaused || reduce);
  const auto = () => { clearInterval(timer); if (!reduce && slides.length > 1) timer = setInterval(() => { if (!paused && !userPaused && !document.hidden && !dlg.open && !cdlg.open) go(cur + 1); }, SLIDE_MS); };
  const restart = () => { auto(); dots.forEach((d) => { const i = $('i', d); if (i) { i.style.animation = 'none'; void i.offsetWidth; i.style.animation = ''; } }); };
  const pauseBtn = $('#pause');
  if (reduce || slides.length < 2) pauseBtn.hidden = true;
  pauseBtn.addEventListener('click', () => { userPaused = !userPaused; pauseBtn.setAttribute('aria-pressed', String(userPaused)); pauseBtn.setAttribute('aria-label', userPaused ? 'Продолжить прокрутку слайдов' : 'Остановить прокрутку слайдов'); pauseBtn.classList.toggle('paused', userPaused); paintPause(); });
  $('#prev').addEventListener('click', () => { go(cur - 1); restart(); });
  $('#next').addEventListener('click', () => { go(cur + 1); restart(); });
  $('#dots').addEventListener('click', (e) => { const d = e.target.closest('[data-slide]'); if (d) { go(+d.dataset.slide); restart(); } });
  hero.addEventListener('pointerenter', () => { paused = true; paintPause(); }); hero.addEventListener('pointerleave', () => { paused = false; paintPause(); });
  hero.addEventListener('focusin', () => { paused = true; paintPause(); }); hero.addEventListener('focusout', (e) => { paused = hero.contains(e.relatedTarget); paintPause(); });
  let sx = null;
  $('#slides').addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  $('#slides').addEventListener('touchend', (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 40) { go(cur + (dx < 0 ? 1 : -1)); restart(); } });
  go(0); auto(); paintPause();

  // ---------- искры над баннером ----------
  const cv = $('#embers'), cx = cv.getContext && cv.getContext('2d');
  if (cx && !reduce) {
    let W = 0, H = 0, sparks = [], raf = 0, visible = true;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const size = () => { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const spawn = () => ({ x: W * (0.35 + Math.random() * 0.65), y: H + 10, vx: (Math.random() - 0.5) * 0.4, vy: -(0.5 + Math.random() * 1.1), r: 1 + Math.random() * 2.2, life: 0, max: 160 + Math.random() * 160 });
    function frame() {
      cx.clearRect(0, 0, W, H);
      if (sparks.length < 34 && Math.random() < 0.5) sparks.push(spawn());
      sparks = sparks.filter((s) => s.life < s.max && s.y > -10);
      for (const s of sparks) {
        s.life++; s.x += s.vx + Math.sin((s.life + s.r * 40) / 22) * 0.35; s.y += s.vy;
        const k = 1 - s.life / s.max;
        cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 6.283);
        cx.fillStyle = `rgba(255,${150 + Math.round(70 * k)},60,${(0.85 * k).toFixed(3)})`; cx.shadowColor = 'rgba(255,120,40,.9)'; cx.shadowBlur = 8; cx.fill();
      }
      raf = requestAnimationFrame(frame);
    }
    const run = () => { cancelAnimationFrame(raf); if (visible && !document.hidden) raf = requestAnimationFrame(frame); };
    size(); addEventListener('resize', size);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(cv);
    document.addEventListener('visibilitychange', run);
  }

  addEventListener('storage', (e) => { if (e.key === 'gimza-cart') { cart = cleanCart(store.get('gimza-cart', [])); paintCartBtn(); paintCards(); if (cdlg.open) renderCart(); } });

  // ---------- старт ----------
  paintCartBtn(); paintCards();
  const m = location.hash.match(/^#item-([\w-]+)$/);
  if (m && items.has(m[1])) openProduct(m[1]);
})();
