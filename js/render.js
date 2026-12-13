/* Gimza Grill — сборка разметки меню из content.js.
 * Чистые функции «данные → HTML-строка»: работают и в браузере, и в tools/build.mjs (пререндер для поисковиков). */
(function (root) {
  'use strict';
  const Art = root.GimzaArt;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rub = (n) => `${Number(n).toLocaleString('ru-RU').replace(/\s/g, '\u00a0')}\u00a0₽`; // неразрывные пробелы: «1 200 ₽» не рвётся
  const safeImg = (u) => { u = String(u || '').trim(); return /^(https?:\/\/|\.?\/?images\/)[^"'<>\s]+$/i.test(u) ? u : ''; };
  const safeHref = (u) => { u = String(u || '').trim(); return /^(https?:\/\/|#|tel:)[^"'<>\s]*$/i.test(u) ? u : ''; };
  const prices = (it) => (Array.isArray(it.variants) && it.variants.length ? it.variants.map((v) => Number(v.price) || 0) : [Number(it.price) || 0]);
  const minPrice = (it) => Math.min(...prices(it));
  const hasVariants = (it) => Array.isArray(it.variants) && it.variants.length > 1;
  const priceLabel = (it) => { const p = prices(it); return Math.min(...p) !== Math.max(...p) ? `от ${rub(Math.min(...p))}` : rub(p[0]); };
  const plural = (n, one, few, many) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many; };

  // фото: images/menu/имя.webp + уменьшенная копия имя-sm.webp (640 px) для карточек
  const smallOf = (u) => (/^\.?\/?images\/menu\/[^"'<>\s]+\.webp$/i.test(u) && !/-sm\.webp$/i.test(u) ? u.replace(/\.webp$/i, '-sm.webp') : '');
  function img(u, { cls = '', sizes = '(max-width: 640px) 50vw, (max-width: 1080px) 33vw, 300px', alt = '', lazy = true, big = false } = {}) {
    u = safeImg(u); if (!u) return '';
    const sm = smallOf(u);
    const src = big || !sm ? u : sm;
    const set = sm ? ` srcset="${esc(sm)} 640w, ${esc(u)} 1200w" sizes="${esc(sizes)}"` : '';
    return `<img class="photo ${cls}" src="${esc(src)}"${set} alt="${esc(alt)}" width="640" height="480"${lazy ? ' loading="lazy"' : ''} decoding="async">`;
  }
  const mainImage = (it, vid) => { const v = vid && (it.variants || []).find((x) => x.id === vid); return safeImg(v && v.image) || safeImg(it.image); };
  // все фото блюда: главное, дополнительные и фото вариантов — без повторов
  const photosOf = (it) => [...new Set([it.image, ...(Array.isArray(it.gallery) ? it.gallery : []), ...(it.variants || []).map((v) => v.image)].map(safeImg).filter(Boolean))];
  const visual = (it, o = {}) => { const u = mainImage(it, o.variant); return u ? img(u, o) : Art.svg({ art: it.art, sauce: it.sauce, size: it.size, kind: it.kind }); };

  // цвет пометки: острое/новинка — красная, популярное/гриль — золотая, остальное — угольная
  const badgeTone = (b) => { b = String(b || '').toLowerCase(); return /остр|нов/.test(b) ? 'hot' : /популяр|хит|грил|жар/.test(b) ? 'gold' : 'tag'; };
  const badgeHtml = (it) => (it.badge ? `<span class="badge b-${badgeTone(it.badge)}">${esc(it.badge)}</span>` : '');
  const weightOf = (it) => (hasVariants(it) ? it.variants.map((v) => v.weight).filter(Boolean).join(' / ') : (it.weight || (it.variants && it.variants[0] && it.variants[0].weight) || ''));
  const compOf = (it) => (Array.isArray(it.comp) ? it.comp.map((s) => String(s).trim()).filter(Boolean) : []);
  // состав одной строкой: «Курица, маринованные огурцы, …» (имена вроде «Чеддер» в середине строки не трогаем)
  const lower1 = (s) => (/^[А-ЯЁA-Z][а-яёa-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
  const summary = (it) => { const c = compOf(it); return c.length ? c.map((x, i) => (i ? lower1(x) : x)).join(', ') : String(it.desc || ''); };
  const plus = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

  function card(it, i) {
    const w = weightOf(it), alt = photosOf(it)[1], s = summary(it), pick = hasVariants(it);
    return `<article class="card reveal" style="--i:${i % 8}" data-id="${esc(it.id)}">
      <button class="card-open" type="button" data-open="${esc(it.id)}" aria-label="${esc(it.title)} — подробнее">
        <span class="card-art${alt && !it.variants ? ' has-alt' : ''}">${visual(it, { alt: it.title })}${alt && !it.variants ? img(alt, { cls: 'photo-alt' }) : ''}
          ${w ? `<span class="card-w">${esc(w)}</span>` : ''}<span class="card-more" aria-hidden="true">Подробнее</span></span>
      </button>
      ${badgeHtml(it)}
      <div class="card-body">
        <h3 class="card-title">${esc(it.title)}</h3>
        ${s ? `<p class="card-desc">${esc(s)}</p>` : ''}
        <div class="card-foot"><b class="price">${priceLabel(it)}</b>
          <button class="btn-add" type="button" data-add="${esc(it.id)}"${pick ? ' data-pick' : ''} aria-label="${esc(it.title)}: ${pick ? 'выбрать вариант' : 'в корзину'}">${pick ? '' : plus}<span>${pick ? 'Выбрать' : 'В корзину'}</span></button>
          ${pick ? '' : `<span class="qty" data-qty="${esc(it.id)}" hidden><button type="button" data-dec-item="${esc(it.id)}" aria-label="Убрать одну: ${esc(it.title)}">−</button><output>0</output><button type="button" data-add="${esc(it.id)}" aria-label="Добавить ещё: ${esc(it.title)}">+</button></span>`}</div>
      </div>
    </article>`;
  }

  function page(D) {
    const items = (D.items || []).filter((it) => it && it.id && it.title && !it.hidden);
    const cats = (D.categories || []).filter((c) => items.some((it) => it.cat === c.id));
    const nav = cats.map((c) => `<a href="#cat-${esc(c.id)}" data-cat="${esc(c.id)}">${esc(c.title)}</a>`).join('');
    const sections = cats.map((c) => {
      const list = items.filter((it) => it.cat === c.id);
      return `<section class="cat" id="cat-${esc(c.id)}" aria-labelledby="h-${esc(c.id)}">
        <header class="cat-head reveal"><h2 class="cat-title" id="h-${esc(c.id)}">${esc(c.title)}</h2><span class="cat-count">${list.length} ${plural(list.length, 'позиция', 'позиции', 'позиций')}</span></header>
        <div class="grid${list.length === 1 ? ' grid-one' : list.length === 2 ? ' grid-two' : ''}">${list.map(card).join('')}</div></section>`;
    }).join('');
    // «Популярное»: позиции с hit (по номеру), если таких нет — с пометкой
    const hits = items.filter((it) => it.hit).sort((a, b) => (Number(a.hit) || 99) - (Number(b.hit) || 99));
    const strip = (hits.length ? hits : items.filter((it) => it.badge)).slice(0, 10).map((it, i) => `<button class="mini reveal" style="--i:${i}" type="button" data-open="${esc(it.id)}">
        <span class="mini-art">${visual(it, { sizes: '260px' })}</span><span class="mini-txt"><b>${esc(it.title)}</b><span>${priceLabel(it)}</span></span></button>`).join('');
    const byId = new Map(items.map((it) => [it.id, it]));
    const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    const promos = (D.promos || []).map((p, i) => {
      const it = p.item && byId.get(p.item);
      const href = it ? `#item-${esc(p.item)}` : safeHref(p.link) || '#menu';
      const pic = safeImg(p.image), on = i === 0 ? ' on' : '', load = i === 0 ? 'fetchpriority="high"' : 'loading="lazy"';
      if (p.logo && pic) { // главное фото: логотип целиком на чёрном фоне + кнопка
        return `<a class="slide slide-logo${on}" href="${esc(href)}">
        <img class="slide-img" src="${esc(pic)}" alt="${esc(p.alt || p.title || '')}" width="1280" height="514" decoding="async" ${load}>
        <span class="slide-cta">${esc(p.cta || 'Смотреть меню')}${arrow}</span></a>`;
      }
      return `<a class="slide slide-dish${on}" href="${esc(href)}" ${it ? `data-open="${esc(p.item)}"` : ''}>
        ${pic ? `<img class="slide-bg" src="${esc(pic)}" alt="" width="1440" height="810" decoding="async" ${load}>` : `<span class="slide-art">${Art.svg({ art: p.art })}</span>`}
        <span class="slide-txt">${p.kicker ? `<span class="slide-k">${esc(p.kicker)}</span>` : ''}<span class="slide-t">${esc(p.title)}</span>${p.text ? `<span class="slide-p">${esc(p.text)}</span>` : ''}
        <span class="slide-row">${it ? `<b class="slide-price">${priceLabel(it)}</b>` : ''}<span class="slide-cta">${esc(p.cta || (it ? 'Хочу' : 'Смотреть'))}${arrow}</span></span></span></a>`;
    }).join('');
    const dots = (D.promos || []).map((p, i) => `<button type="button" class="dot${i === 0 ? ' on' : ''}" data-slide="${i}" aria-label="Слайд ${i + 1}: ${esc(p.title)}"><i></i></button>`).join('');
    const points = (D.points || []).map((p, i) => `<article class="point reveal" style="--i:${i}" data-point="${esc(p.id)}">
        <div class="point-pin" aria-hidden="true">${Art.logo('pin')}</div>
        <h3>${esc(p.title)}</h3><p class="point-addr">${esc(p.address)}</p><p class="point-hours">${esc(p.hours)}</p>
        <p class="point-status" data-status="${esc(p.id)}"></p>
        <a class="btn-ghost" href="https://yandex.ru/maps/?text=${encodeURIComponent(p.address)}" target="_blank" rel="noopener">Построить маршрут${arrow}</a></article>`).join('');
    // короткие факты под баннером — считаются из данных
    const shawarma = items.filter((it) => it.cat === 'shawarma');
    const r = D.rating, rUrl = r && safeHref(r.url);
    const facts = [
      r && r.value ? `<li class="fact reveal" style="--i:0">${rUrl ? `<a href="${esc(rUrl)}" target="_blank" rel="noopener">` : '<span>'}<b>${esc(String(r.value).replace('.', ','))}<i aria-hidden="true">★</i></b><span>${esc(r.count)} ${plural(Number(r.count) || 0, 'отзыв', 'отзыва', 'отзывов')} ${esc(r.source ? (/^в/i.test(r.source) ? '' : 'в ') + r.source : '')}</span>${rUrl ? '</a>' : '</span>'}</li>` : '',
      `<li class="fact reveal" style="--i:1"><span><b>${items.length}</b><span>${plural(items.length, 'позиция', 'позиции', 'позиций')} в меню</span></span></li>`,
      shawarma.length ? `<li class="fact reveal" style="--i:2"><span><b>${rub(Math.min(...shawarma.map(minPrice)))}</b><span>шаурма — от</span></span></li>` : '',
      (D.points || []).length ? `<li class="fact reveal" style="--i:3"><a href="#points"><b>${D.points.length}</b><span>${plural(D.points.length, 'точка', 'точки', 'точек')} самовывоза в центре</span></a></li>` : '',
    ].join('');
    return { nav, sections, strip, promos, dots, points, facts };
  }

  // периоды «лето/зима» для расписания с зимними месяцами: текущий и следующий сезон от даты сборки
  function seasonal(p, now) {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const spec = (o, c, from, to) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: days, opens: o, closes: c, ...(from ? { validFrom: from, validThrough: to } : {}) });
    const ms = p.winter && Array.isArray(p.winter.months) ? p.winter.months : [];
    if (!ms.length) return [spec(p.open, p.close)];
    const wo = p.winter.open || p.open, wc = p.winter.close || p.close, isW = (m) => ms.includes(m);
    const pad = (n) => String(n).padStart(2, '0'), last = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
    const iso = (y, m, dd) => `${y}-${pad(m)}-${pad(dd)}`;
    let y = now.getFullYear(), m = now.getMonth() + 1; const cur = isW(m);
    for (let i = 0; i < 12; i++) { let pm = m - 1, py = y; if (pm < 1) { pm = 12; py--; } if (isW(pm) !== cur) break; m = pm; y = py; } // начало текущего сезона
    const runs = []; let start = [y, m], season = cur;
    for (let i = 0; i < 30 && runs.length < 2; i++) {
      let nm = m + 1, ny = y; if (nm > 12) { nm = 1; ny++; }
      if (isW(nm) !== season) { runs.push({ w: season, from: start, to: [y, m] }); start = [ny, nm]; season = isW(nm); }
      m = nm; y = ny;
    }
    if (!runs.length) return [spec(wo, wc)];
    return runs.map((r) => spec(r.w ? wo : p.open, r.w ? wc : p.close, iso(r.from[0], r.from[1], 1), iso(r.to[0], r.to[1], last(r.to[0], r.to[1]))));
  }

  // Schema.org: ресторан + меню (для Яндекса и Google)
  function jsonld(D, now = new Date()) {
    const items = (D.items || []).filter((it) => it && it.id && !it.hidden);
    const describe = (it) => [compOf(it).length ? `Состав: ${compOf(it).map(lower1).join(', ')}.` : '', it.weight ? `${it.weight}.` : '', it.desc || ''].filter(Boolean).join(' ');
    const menu = {
      '@type': 'Menu', name: 'Меню',
      hasMenuSection: (D.categories || []).filter((c) => items.some((it) => it.cat === c.id)).map((c) => ({
        '@type': 'MenuSection', name: c.title,
        hasMenuItem: items.filter((it) => it.cat === c.id).map((it) => ({
          '@type': 'MenuItem', name: it.title, ...(describe(it) ? { description: describe(it) } : {}),
          offers: hasVariants(it)
            ? it.variants.map((v) => ({ '@type': 'Offer', name: v.weight ? `${v.title}, ${v.weight}` : v.title, price: String(v.price), priceCurrency: 'RUB' }))
            : { '@type': 'Offer', price: String(minPrice(it)), priceCurrency: 'RUB' },
        })),
      })),
    };
    const brand = `${(D.brand || {}).name || ''} ${(D.brand || {}).accent || ''}`.trim();
    const same = [D.vk, D.yandexEda].map(safeHref).filter((u) => /^https?:/.test(u));
    return (D.points || []).map((p) => ({
      '@context': 'https://schema.org', '@type': 'FastFoodRestaurant', name: `${brand} — ${p.title}`,
      servesCuisine: ['Шаурма', 'Фастфуд'], priceRange: '₽',
      address: { '@type': 'PostalAddress', streetAddress: p.address.replace(/,\s*Ижевск$/, ''), addressLocality: D.city || 'Ижевск', addressCountry: 'RU' },
      openingHoursSpecification: seasonal(p, now),
      ...(D.phone ? { telephone: D.phone } : {}),
      ...(same.length ? { sameAs: same } : {}),
      hasMenu: menu,
    }));
  }

  root.GimzaRender = { page, jsonld, esc, rub, prices, minPrice, hasVariants, priceLabel, visual, img, mainImage, photosOf, compOf, safeHref, badgeTone, weightOf, plural };
})(typeof window !== 'undefined' ? window : globalThis);
