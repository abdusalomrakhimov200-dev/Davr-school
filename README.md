# Davr Innovation School — Rasmiy veb-sayt

Qo'qon shahridagi 0–11 sinfli xususiy maktab uchun tezkor, bog'liqliklarsiz (plain HTML5, CSS3, vanilla JS) statik veb-sayt.

## Mahalliy ko'rib chiqish

1. **To'g'ridan-to'g'ri ochish:** `index.html` faylini brauzerda (`file://`) oching.
2. **PowerShell server orqali (tavsiya etiladi, PWA va yangiliklar JSON bilan):**
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts/serve.ps1
   ```
   So'ng brauzerda `http://localhost:4180/` manzilini oching.

## Rasmlarni almashtirish

- Maktab binosi, sinflar va tadbirlar rasmlari `assets/img/` papkasida joylashgan (`bino-01.webp`, `dars-01.webp`, `tadbir-01.webp`, `sport-01.webp`).
- Yangi surat qo'shish uchun faylni `assets/img/` papkasiga joylang va `js/config.js` ichidagi `DAVR.config.galleryItems` ro'yxatini yangilang.
- **Muhim:** O'quvchilar suratlari faqat ota-onalar va maktab ma'muriyatining yozma roziligi bilan joylanishi kerak.

## Telefon, manzil va hujjatlar ro'yxatini tahrirlash

Barcha aloqa ma'lumotlari `js/config.js` faylida jamlangan:
- `phones` — telefon raqamlari
- `email`, `socials` — elektron pochta va ijtimoiy tarmoqlar
- `coordinates` — Google/Yandex xarita koordinatalari (`40.5557325, 70.9476824`)
- `requiredDocuments` — qabul uchun kerakli hujjatlar ro'yxati (hozir bo'sh; to'ldirilganda `qabul.html` sahifasida avtomatik chiqadi)

## Qabul arizasini onlayn yuborishga ulash

Hozir `qabul.html` formasi xabarni pochta dasturida (`mailto:davr_school@mail.com`) ochadi hamda matnni Telegramga nusxalash imkonini beradi.
Onlayn yuborishni yoqish uchun Formspree yoki Google Apps Script manzilini `js/config.js` ichidagi `formEndpoint` qatoriga yozing:
```js
formEndpoint: 'https://formspree.io/f/SIZNING_KOD'
```

## Yangilik qo'shish

`data/news.json` fayliga quyidagi ko'rinishda obyekt qo'shing:
```json
[
  {
    "id": "olimpiada-22-noyabr",
    "date": "2026-11-22",
    "tag": "Natija",
    "title": "Mental arifmetika olimpiadasi g'oliblari",
    "excerpt": "O'quvchilarimiz viloyat bosqichida 21 ta sovrinli o'rinni qo'lga kiritdi.",
    "body": "To'liq matn...",
    "image": "assets/img/tadbir-01.webp"
  }
]
```

## Internetga joylashtirish (Deploy)

Sayt oddiy statik fayllardan iborat bo'lgani uchun istalgan bepul xostingga yig'ish (build) qadamisiz joylashtiriladi:
- **GitHub Pages:** Repozitoriy sozlamalaridan `Pages -> Deploy from branch (main / root)` tanlang.
- **Netlify / Cloudflare Pages:** Papkani to'g'ridan-to'g'ri yuklang (`Build command` bo'sh qoldiriladi, `Publish directory` = `.`).

## Maktab ma'muriyati bilan tasdiqlanishi kerak bo'lgan bandlar

1. Yakuniy domen nomi (`https://davrschool.uz` o'rniga haqiqiy domen, `canonical`, `robots.txt` va `sitemap.xml` da).
2. Xarita koordinatasi (`40.5557325, 70.9476824` — Google Maps dagi aniq nuqta bilan solishtirish).
3. Dars haftasi (5 kunlik yoki 6 kunlik — shanba kuni `index.html` JSON-LD va `talim.html` jadvalda).
4. `talim.html` dagi haftalik kun tartibi jadvali (`hidden` holatda saqlangan).
5. `qabul.html` uchun kerakli hujjatlar ro'yxati (`js/config.js -> requiredDocuments`).
6. Direktor Aripova Gulnorahon surati hamda o'quvchilar suratlari (rozilik asosida).
