/* Gimza Grill — всё содержимое сайта: меню, цены, точки, тексты.
 * Меню, цены, состав и фото взяты из каталога сообщества ВКонтакте https://vk.ru/market-164760094
 * (23 товара, выгрузка 13.12.2026). Поле vk — номер товара в каталоге ВК: vk.ru/market-164760094?w=product-164760094_<vk>.
 * Чтобы добавить блюдо — скопируйте строчку в items и поменяйте id, название и цену.
 *   price  — цена в рублях; variants — варианты (у каждого своя цена и, если есть, своё фото image);
 *   weight — вес/количество («320 г», «5 шт»), если указан в каталоге;
 *   comp   — состав списком (как в карточке ВК); desc — дополнительная строка описания;
 *   image  — главное фото; gallery — дополнительные фото (листаются в карточке товара, второе показывается при наведении).
 *            Фото из images/menu/ лежат парами: имя.webp (до 1200 px) и имя-sm.webp (640×480, для карточек).
 *            Если положите фото в другую папку — уменьшенная копия не нужна, возьмётся сам файл.
 *   badge  — пометка на карточке («Острое», «Популярный»…);
 *   hit    — место в блоке «Популярное» (1, 2, 3…). Сейчас — по пометке «Популярный товар» и просмотрам в ВК;
 *   hidden — true, чтобы скрыть блюдо;
 *   art    — иллюстрация, если фото нет (shawarma, doner, openShawarma, combo, burger, hotdog, sandwich, kebab, pizza, fries, wedges, shrimp, nuggets, drink).
 * promos — слайды баннера: { logo: true, image } — логотип целиком; { image, kicker, title, text, item } — фото блюда, цена берётся из item. */
window.GIMZA = {
  "brand": { "name": "Gimza", "accent": "Grill", "tagline": "Шаурма, донер и гриль в центре Ижевска" },
  "city": "Ижевск",
  "timeZone": "Europe/Samara",
  "phone": "",
  "orderEndpoint": "",
  "vk": "https://vk.ru/gimzagrill",
  "vkMarket": "https://vk.ru/market-164760094",
  "rating": { "value": 4.8, "count": 23, "source": "ВКонтакте", "url": "https://vk.ru/gimzagrill" },
  "yandexEda": "https://eda.yandex.ru/izhevsk/r/gimza_grill",
  "menuNote": "Меню, состав и цены — из каталога Gimza Grill ВКонтакте (декабрь 2026). В Яндекс Еде цены свои. Не является публичной офертой.",
  "points": [
    { "id": "kirova", "title": "Кирова, 105/1", "address": "ул. Кирова, 105/1, Ижевск", "open": "09:00", "close": "23:30", "hours": "Ежедневно 09:00–23:30" },
    { "id": "ploshchad", "title": "Центральная площадь", "address": "ул. Карла Маркса, 246в (Центральная площадь), Ижевск", "open": "09:30", "close": "22:30",
      "winter": { "months": [11, 12, 1, 2, 3], "open": "09:30", "close": "22:00" }, "hours": "Ежедневно 09:30–22:30, с ноября по март — до 22:00" }
  ],
  "promos": [
    { "logo": true, "image": "images/gimmza-hero.webp", "alt": "Gimmza — шаурма и гриль", "title": "Gimza Grill", "cta": "Смотреть меню", "link": "#menu" },
    { "image": "images/menu/hero-firm.webp", "kicker": "Самая просматриваемая", "title": "Шаурма фирменная", "text": "Шашлык из курицы, морковь по-корейски, маринованные огурцы, фирменный и чесночный соус.", "item": "shawarma-firm" },
    { "image": "images/menu/hero-open.webp", "kicker": "Свинина · курица · фалафель", "title": "Открытая шаурма", "text": "С картофелем по-деревенски, халапеньо, салатом айсберг и двумя фирменными соусами.", "item": "shawarma-open" },
    { "image": "images/menu/hero-kebab.webp", "kicker": "Шашлык и гриль", "title": "Шашлык стейками", "text": "Свинина или курица в булке донер с маринованным луком и фирменным белым соусом.", "item": "kebab-pork" },
    { "image": "images/menu/hero-fries.webp", "kicker": "Самовывоз", "title": "Две точки в центре", "text": "Кирова, 105/1 и Центральная площадь. Соберите заказ заранее — заберёте горячим.", "link": "#points", "cta": "Где мы" }
  ],
  "categories": [
    { "id": "shawarma", "title": "Шаурма" },
    { "id": "grill", "title": "Шашлык и гриль" },
    { "id": "burgers", "title": "Донер, бургер и хот-дог" },
    { "id": "sandwiches", "title": "Сэндвичи" },
    { "id": "pizza", "title": "Пицца" },
    { "id": "snacks", "title": "Картофель и закуски" }
  ],
  "items": [
    { "id": "shawarma-standart", "vk": 6608048, "cat": "shawarma", "title": "Шаурма из сочного шашлыка курицы, standart", "price": 330, "weight": "320 г", "badge": "Популярный", "hit": 1,
      "comp": ["Тортилья", "Сочный шашлык из куриного филе", "Лук маринованный", "Зелень: укроп", "Помидоры свежие", "Свежие огурцы", "Фирменный белый соус"],
      "image": "images/menu/shawarma-standart.webp", "gallery": ["images/menu/shawarma-standart-2.webp"] },
    { "id": "shawarma-boss", "vk": 6608042, "cat": "shawarma", "title": "Шаурма из сочного шашлыка курицы Like a boss", "price": 410, "badge": "Популярный", "hit": 2,
      "comp": ["Тортилья 2 шт", "Много сочного шашлыка из куриного филе", "Лук маринованный", "Зелень: укроп", "Помидоры свежие", "Свежие огурцы", "Фирменный белый соус"],
      "image": "images/menu/shawarma-boss.webp", "gallery": ["images/menu/shawarma-boss-2.webp"] },
    { "id": "shawarma-firm", "vk": 6608076, "cat": "shawarma", "title": "Шаурма фирменная", "price": 360, "hit": 3,
      "comp": ["Мясо курицы — шашлык", "Лук маринованный", "Морковь по-корейски", "Томаты", "Огурцы маринованные", "Фирменный и чесночный соус"],
      "desc": "Всё завёрнуто в тортильи.",
      "image": "images/menu/shawarma-firm.webp", "gallery": ["images/menu/shawarma-firm-2.webp"] },
    { "id": "shawarma-mini", "vk": 6608035, "cat": "shawarma", "title": "Шаурма Mini", "price": 240, "hit": 4,
      "comp": ["Нежный лаваш", "Филе грудки курицы", "Лук", "Томаты", "Свежие огурцы", "Мясо курицы", "Фирменный белый соус"],
      "image": "images/menu/shawarma-mini.webp", "gallery": ["images/menu/shawarma-mini-2.webp"] },
    { "id": "shawarma-cheese", "vk": 12841122, "cat": "shawarma", "title": "Сырная шаурма", "price": 360,
      "comp": ["Курица", "Картофель фри", "Маринованные огурцы", "Сырный соус Чеддер", "Тёртый сыр Чеддер"],
      "image": "images/menu/shawarma-cheese.webp" },
    { "id": "shawarma-salsa", "vk": 11520696, "cat": "shawarma", "title": "Сальса (очень острая)", "price": 360, "badge": "Острое",
      "comp": ["Курица", "Томаты", "Перец болгарский", "Лук маринованный", "Салат айсберг", "Фасоль", "Кукуруза", "Соус сальса", "Соус шрирача"],
      "image": "images/menu/shawarma-salsa.webp" },
    { "id": "shawarma-shrimp", "vk": 11520654, "cat": "shawarma", "title": "Шаурма с креветками", "price": 360,
      "comp": ["Креветки", "Томаты", "Салат айсберг", "Фирменный белый соус"],
      "image": "images/menu/shawarma-shrimp.webp" },
    { "id": "shawarma-marble", "vk": 13800520, "cat": "shawarma", "title": "Шаурма из мраморной говядины", "price": 390,
      "comp": ["Мраморная говядина", "Томаты", "Салат айсберг", "Маринованный лук", "Красный фирменный соус", "Фирменный белый соус"],
      "image": "images/menu/shawarma-marble.webp" },
    { "id": "shawarma-veg", "vk": 6608029, "cat": "shawarma", "title": "Шаурма вегетарианская", "price": 250, "hit": 7,
      "comp": ["Нежный лаваш", "Томаты", "Свежие огурцы", "Морковь по-корейски", "Нежный сыр", "Фирменный белый соус"],
      "image": "images/menu/shawarma-veg.webp" },
    { "id": "shawarma-open", "vk": 10554242, "cat": "shawarma", "title": "Открытая шаурма", "badge": "На выбор",
      "comp": ["Свинина, курица или фалафель", "Картофель по-деревенски", "Томаты", "Халапеньо", "Салат айсберг", "Лук маринованный", "Фирменный белый соус", "Фирменный красный соус", "Булка донер"],
      "image": "images/menu/shawarma-open-chicken.webp",
      "variants": [
        { "id": "pork", "title": "Свинина", "price": 480, "image": "images/menu/shawarma-open-pork.webp" },
        { "id": "chicken", "title": "Курица", "price": 480, "image": "images/menu/shawarma-open-chicken.webp" },
        { "id": "falafel", "title": "Фалафель", "price": 480, "image": "images/menu/shawarma-open-falafel.webp" }
      ] },

    { "id": "kebab-pork", "vk": 12857649, "cat": "grill", "title": "Шашлык стейками со свининой", "price": 650,
      "comp": ["Булка донер", "Шашлык стейками — свинина", "Маринованный лук", "Фирменный белый соус"],
      "image": "images/menu/kebab-pork.webp" },
    { "id": "kebab-chicken", "vk": 12857652, "cat": "grill", "title": "Шашлык стейками с курицей", "price": 650,
      "comp": ["Булка донер", "Шашлык стейками — курица", "Маринованный лук", "Фирменный белый соус"],
      "image": "images/menu/kebab-chicken.webp" },

    { "id": "doner", "vk": 10554226, "cat": "burgers", "title": "Донер", "price": 350, "hit": 8,
      "comp": ["Булка донер", "Огурцы свежие", "Томаты", "Лук маринованный", "Курица", "Соус"],
      "image": "images/menu/doner.webp" },
    { "id": "chicken-burger", "vk": 6608012, "cat": "burgers", "title": "Бургер с куриной котлетой", "price": 260,
      "comp": ["Булочка для бургера", "Лист салата айсберг", "Огурцы маринованные", "Помидоры свежие", "Котлета куриная с панировкой", "Сыр нежный", "Соус белый фирменный"],
      "image": "images/menu/burger.webp" },
    { "id": "hotdog", "vk": 6607987, "cat": "burgers", "title": "Хот-дог", "price": 200, "hit": 6,
      "comp": ["Мягчайшая булка для хот-дога", "Свежие томаты", "Маринованные огурцы", "Вкуснейшая сосиска", "Фирменный и красный соусы", "Горчица медовая", "Морковь по-корейски"],
      "image": "images/menu/hotdog.webp" },

    { "id": "sandwich-standard", "vk": 12840974, "cat": "sandwiches", "title": "Сэндвич Standard", "price": 300,
      "comp": ["Курица", "Маринованные огурцы", "Томаты", "Тёртый сыр Чеддер", "Фирменный белый соус"],
      "image": "images/menu/sandwich-standard.webp" },
    { "id": "sandwich-cheese", "vk": 12840884, "cat": "sandwiches", "title": "Сэндвич сырный", "price": 300,
      "comp": ["Курица", "Маринованные огурцы", "Сырный соус Чеддер", "Тёртый сыр Чеддер", "Фирменный белый соус"],
      "image": "images/menu/sandwich-cheese.webp" },
    { "id": "sandwich-spicy", "vk": 12840936, "cat": "sandwiches", "title": "Сэндвич острый", "price": 300, "badge": "Острое",
      "comp": ["Курица", "Маринованные огурцы", "Болгарский перец", "Красный фирменный соус", "Соус шрирача", "Соус сальса"],
      "image": "images/menu/sandwich-spicy.webp" },

    { "id": "closed-pizza", "vk": 6607879, "cat": "pizza", "title": "Закрытая пицца", "price": 280, "hit": 5,
      "comp": ["Пита — вкусная лепёшка", "Сочный шашлык из куриного филе", "Маринованные огурцы", "Свежие помидоры", "Сыр нежный", "Фирменный и красный соус"],
      "image": "images/menu/closed-pizza.webp" },

    { "id": "fries", "vk": 6607826, "cat": "snacks", "title": "Картофель фри", "price": 120,
      "comp": ["Маленькая — 100 г", "Большая — 200 г"],
      "image": "images/menu/fries.webp" },
    { "id": "wedges", "vk": 12857654, "cat": "snacks", "title": "Картофель по-деревенски", "price": 150,
      "image": "images/menu/wedges.webp" },
    { "id": "nuggets", "vk": 10554256, "cat": "snacks", "title": "Наггетсы", "price": 150, "weight": "5 шт",
      "image": "images/menu/nuggets.webp" },
    { "id": "shrimp-tempura", "vk": 11520642, "cat": "snacks", "title": "Креветки в панировке", "price": 300, "weight": "5 шт",
      "image": "images/menu/shrimp-tempura.webp" }
  ]
};
