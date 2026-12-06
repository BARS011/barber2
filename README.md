# QAYCHI & USTARA — Barber & SPA Club

Barbershop va SPA klubi uchun statik web-sayt. Sayt GitHub Pages’da qo‘shimcha server talab qilmasdan ishlaydi.

## GitHub Pages’ga joylash

1. Loyihani GitHub’da yangi repozitoriyga yuklang va asosiy branch nomini `main` qiling.
2. Repozitoriyda **Settings → Pages → Build and deployment → Source** orqali **GitHub Actions** ni tanlang.
3. `main` branch’ga yuborilgan har bir o‘zgarish `.github/workflows/pages.yml` orqali avtomatik deploy qilinadi. Ishga tushgan deploy holatini **Actions** bo‘limidan ko‘rish mumkin.
4. Deploy tugagach, sayt manzili **Settings → Pages** sahifasida ko‘rinadi.

Masalan, Git o‘rnatilgan terminalda repozitoriyga yuborish:

```bash
git init
git add .
git commit -m "Prepare barber website for GitHub Pages"
git branch -M main
git remote add origin https://github.com/<USERNAME>/<REPOSITORY>.git
git push -u origin main
```

GitHub Actions faqat sayt uchun kerakli `index.html`, `css/`, `js/` va `assets/` fayllarini deploy qiladi; repozitoriydagi boshqa fayl va papkalar saytga qo‘shilmaydi.

## Mahalliy ko‘rish

`index.html` faylini brauzerda oching yoki loyiha papkasida mahalliy HTTP server ishga tushiring.

## Muhim eslatma

Bu loyiha statik demo: kirish va bron ma’lumotlari brauzerning `localStorage` xotirasida saqlanadi. Haqiqiy SMS yuborish, onlayn to‘lov yoki serverga bron jo‘natish sozlanmagan. Ko‘rsatilgan demo SMS-kod sayt ichida beriladi; real foydalanuvchi ma’lumotlari yoki to‘lovlar uchun ishlatmang.
