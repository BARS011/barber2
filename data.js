// ============================================================================
// QAYCHI & USTARA — BARBER CLUB | VERIFIED CATALOG & CLUB DATA
// Barcha 56 ta soch turmagi, 18 ta SPA/massaj xizmatlari, 4 ta usta va sharhlar
// ============================================================================

const rawHairCatalog = [
  // FADE & TAPER (14 styles)
  { id: 'mid-skin-fade', name: 'Mid Skin Fade + Quiff', cat: 'fade', catLabel: 'Fade & Taper', price: 100000, mins: 50, top: '6–8 sm yuqoriga ko‘tarilgan', side: '0.0 mm Mid Skin Fade', back: 'Silliq yarim aylana Skin Fade', face: 'Oval, Kvadrat', sideImg: 'side_skin_fade.jpg', backImg: 'back_skin_fade.jpg', featured: true },
  { id: 'low-taper-fade', name: 'Low Taper Fade + Natural Top', cat: 'fade', catLabel: 'Fade & Taper', price: 85000, mins: 45, top: '5–7 sm tabiiy hajm', side: '0.5 mm Chakka Low Taper', back: 'Bo‘yin qismida pastki Taper', face: 'Barcha yuz shakllari', sideImg: 'side_scissor_taper.jpg', backImg: 'back_clipper_taper.jpg', featured: false },
  { id: 'high-bald-fade', name: 'High Bald Fade', cat: 'fade', catLabel: 'Fade & Taper', price: 105000, mins: 50, top: '4–6 sm qisqa tekstura', side: '0.0 mm Baland ustara Fade', back: 'Yuqori chegara 0.0 mm Fade', face: 'Dumaloq, Oval', sideImg: 'side_skin_fade.jpg', backImg: 'back_high_fade.jpg', featured: true },
  { id: 'drop-fade-textured', name: 'Drop Fade + Textured Top', cat: 'fade', catLabel: 'Fade & Taper', price: 100000, mins: 50, top: '5–7 sm qaychi tekstura', side: 'Quloq orqasidan pastga tushuvchi Fade', back: 'V-shaklidagi pasayuvchi ensa', face: 'Oval, Uchburchak', sideImg: 'side_crop_fade.jpg', backImg: 'back_curly_fade.jpg', featured: false },
  { id: 'burst-fade-mohawk', name: 'Burst Fade Mohawk', cat: 'fade', catLabel: 'Fade & Taper', price: 110000, mins: 55, top: '7–9 sm markaziy hajm', side: 'Quloq atrofida yarim doira Burst Fade', back: 'Markazda uzun qoldirilgan ensa', face: 'Kvadrat, Oval', sideImg: 'side_mullet_burst.jpg', backImg: 'back_high_fade.jpg', featured: false },
  { id: 'temple-fade-brooklyn', name: 'Temple Fade (Brooklyn Fade)', cat: 'fade', catLabel: 'Fade & Taper', price: 90000, mins: 45, top: '5–6 sm tabiiy qatlam', side: 'Faqat chakka burchagida 0.0 mm Fade', back: 'Toza tabiiy ensa konturi', face: 'Cho‘zinchoq, Oval', sideImg: 'side_scissor_taper.jpg', backImg: 'back_clipper_taper.jpg', featured: false },
  { id: 'shadow-fade-cut', name: 'Shadow Fade + Short Crop', cat: 'fade', catLabel: 'Fade & Taper', price: 95000, mins: 45, top: '3–4 sm mayin qisqa', side: '1.5 mm dan 6 mm gacha soya o‘tish', back: 'Yumshoq soyali ensa o‘tishi', face: 'Barcha yuz shakllari', sideImg: 'side_crop_fade.jpg', backImg: 'back_crop_fade.jpg', featured: false },
  { id: 'razor-fade-combover', name: 'Razor Fade + Comb Over', cat: 'fade', catLabel: 'Fade & Taper', price: 110000, mins: 55, top: '7–8 sm yon tomonga taralgan', side: '0.0 mm ustara bilan tozalangan', back: 'Silliq ustara gradient ensa', face: 'Kvadrat, Oval', sideImg: 'side_combover_fade.jpg', backImg: 'back_skin_fade.jpg', featured: true },
  { id: 'drop-temple-fade', name: 'Drop Temple Fade', cat: 'fade', catLabel: 'Fade & Taper', price: 95000, mins: 45, top: '6 sm tabiiy hajm', side: 'Chakkadan pastga egilgan taper', back: 'Pastki bo‘yin chizig‘i taper', face: 'Oval, Yuraksimon', sideImg: 'side_scissor_taper.jpg', backImg: 'back_clipper_taper.jpg', featured: false },
  { id: 'scissor-taper-cut', name: 'Scissor Taper (Faqat Qaychi)', cat: 'fade', catLabel: 'Fade & Taper', price: 115000, mins: 55, top: '6–8 sm faqat qaychi ishlovi', side: 'Mashinkasiz qaychi bilan taper', back: 'Tabiiy yumshoq qaychi ensa', face: 'Barcha yuz shakllari', sideImg: 'side_scissor_taper.jpg', backImg: 'back_scissor_taper.jpg', featured: false },
  { id: 'high-and-tight', name: 'High & Tight Military Fade', cat: 'fade', catLabel: 'Fade & Taper', price: 85000, mins: 40, top: '1.5–2.5 sm kalta tepa', side: '0.0 mm yuqori mashinka', back: 'To‘liq ochilgan 0.0 mm ensa', face: 'Kvadrat, Oval', sideImg: 'side_buzz_taper.jpg', backImg: 'back_high_fade.jpg', featured: false },
  { id: 'v-shape-back-taper', name: 'V-Shape Back Taper Fade', cat: 'fade', catLabel: 'Fade & Taper', price: 100000, mins: 50, top: '5–7 sm teksturali tepa', side: 'Mid Fade silliq o‘tish', back: 'Orqa ensada o‘tkir V-burchak', face: 'Oval, Dumaloq', sideImg: 'side_skin_fade.jpg', backImg: 'back_skin_fade.jpg', featured: false },
  { id: 'box-fade-geometric', name: 'Geometric Box Fade', cat: 'fade', catLabel: 'Fade & Taper', price: 105000, mins: 50, top: '4–5 sm tekis platforma', side: 'To‘g‘ri burchakli baland Fade', back: 'Kvadrat chiziqli ensa konturi', face: 'Dumaloq, Oval', sideImg: 'side_skin_fade.jpg', backImg: 'back_high_fade.jpg', featured: false },
  { id: 'low-skin-fade-lineup', name: 'Low Skin Fade + Razor Line Up', cat: 'fade', catLabel: 'Fade & Taper', price: 95000, mins: 45, top: '4–6 sm silliq tepa', side: 'Pastki 0.0 mm Skin Fade', back: 'Bo‘yin ustida 0.0 mm chegara', face: 'Kvadrat, Oval', sideImg: 'side_skin_fade.jpg', backImg: 'back_clipper_taper.jpg', featured: false },

  // CROP & FRINGE (10 styles)
  { id: 'textured-crop', name: 'Textured Crop + Mid Fade', cat: 'crop', catLabel: 'Crop & Fringe', price: 90000, mins: 45, top: '4–5 sm choppy tekstura', side: '0.5–3 mm Mid Fade', back: 'Yarim aylana silliq taper', face: 'Oval, Kvadrat', sideImg: 'side_crop_fade.jpg', backImg: 'back_crop_fade.jpg', featured: true },
  { id: 'french-crop', name: 'Classic French Crop', cat: 'crop', catLabel: 'Crop & Fringe', price: 95000, mins: 45, top: '3.5–4.5 sm oldinga taralgan', side: 'Low-Mid Taper Fade', back: 'Toza va silliq ensa chizig‘i', face: 'Cho‘zinchoq, Oval', sideImg: 'side_crop_fade.jpg', backImg: 'back_crop_fade.jpg', featured: false },
  { id: 'caesar-cut', name: 'Modern Caesar Cut', cat: 'crop', catLabel: 'Crop & Fringe', price: 85000, mins: 40, top: '2.5–3.5 sm to‘g‘ri cholka', side: '1.5–4 mm qisqa yon', back: 'To‘g‘ri chiziqli ensa konturi', face: 'Oval, Yuraksimon', sideImg: 'side_buzz_taper.jpg', backImg: 'back_clipper_taper.jpg', featured: false },
  { id: 'edgar-cut', name: 'Edgar Cut (Takuache)', cat: 'crop', catLabel: 'Crop & Fringe', price: 100000, mins: 50, top: '4–5 sm o‘tkir tekis cholka', side: '0.0 mm High Skin Fade', back: 'Yuqori Skin Fade ensa', face: 'Oval, Uchburchak', sideImg: 'side_skin_fade.jpg', backImg: 'back_high_fade.jpg', featured: false },
  { id: 'textured-fringe', name: 'Textured Fringe + Drop Fade', cat: 'crop', catLabel: 'Crop & Fringe', price: 100000, mins: 50, top: '6–7 sm peshonaga tushuvchi', side: 'Drop Fade silliq o‘tish', back: 'Pastga tushuvchi taper ensa', face: 'Cho‘zinchoq, Kvadrat', sideImg: 'side_crop_fade.jpg', backImg: 'back_crop_fade.jpg', featured: false },
  { id: 'angular-fringe', name: 'Angular Fringe (Burchakli Cholka)', cat: 'crop', catLabel: 'Crop & Fringe', price: 105000, mins: 50, top: '5–8 sm qiya kesilgan old', side: 'Mid Taper Fade', back: 'Silliq konusli ensa', face: 'Dumaloq, Kvadrat', sideImg: 'side_crop_fade.jpg', backImg: 'back_crop_fade.jpg', featured: false },
  { id: 'asymmetrical-crop', name: 'Asymmetrical Crop', cat: 'crop', catLabel: 'Crop & Fringe', price: 105000, mins: 50, top: '4–7 sm assimetrik qatlam', side: 'Bir tomoni balandroq Fade', back: 'Diagonal taper ensa', face: 'Oval, Dumaloq', sideImg: 'side_crop_fade.jpg', backImg: 'back_crop_fade.jpg', featured: false },
  { id: 'messy-crop-top', name: 'Messy Textured Crop', cat: 'crop', catLabel: 'Crop & Fringe', price: 95000, mins: 45, top: '5–6 sm erkin tekstura', side: 'Mid Shadow Fade', back: 'Tabiiy taper ensa', face: 'Barcha yuz shakllari', sideImg: 'side_crop_fade.jpg', backImg: 'back_crop_fade.jpg', featured: false },
  { id: 'short-spiky-crop', name: 'Short Spiky Textured Cut', cat: 'crop', catLabel: 'Crop & Fringe', price: 90000, mins: 45, top: '3.5–5 sm uchli tekstura', side: '1–4 mm Taper Fade', back: 'Qisqa toza ensa', face: 'Dumaloq, Oval', sideImg: 'side_skin_fade.jpg', backImg: 'back_clipper_taper.jpg', featured: false },
  { id: 'blunt-fringe-fade', name: 'Blunt Fringe + Skin Fade', cat: 'crop', catLabel: 'Crop & Fringe', price: 100000, mins: 50, top: '4.5 sm tekis kesilgan old', side: '0.0 mm Mid Skin Fade', back: 'Silliq Skin Fade ensa', face: 'Cho‘zinchoq, Oval', sideImg: 'side_skin_fade.jpg', backImg: 'back_skin_fade.jpg', featured: false },

  // KLASSIK & POMPADOUR (10 styles)
  { id: 'classic-pompadour', name: 'Classic Executive Pompadour', cat: 'klassik', catLabel: 'Klassik & Pompadour', price: 115000, mins: 55, top: '8–10 sm orqaga hajmli taralgan', side: '3–9 mm Classic Taper', back: 'Klassik tabiiy ensa chizig‘i', face: 'Barcha yuz shakllari', sideImg: 'side_combover_fade.jpg', backImg: 'back_top_part.jpg', featured: true },
  { id: 'modern-quiff', name: 'Modern Volume Quiff', cat: 'klassik', catLabel: 'Klassik & Pompadour', price: 105000, mins: 50, top: '7–9 sm old kokil ko‘tarilgan', side: 'Mid Taper Fade', back: 'Silliq konusli ensa', face: 'Dumaloq, Kvadrat', sideImg: 'side_hardpart_fade.jpg', backImg: 'back_scissor_taper.jpg', featured: false },
  { id: 'classic-side-part', name: 'Classic Side Part (Yon chiziq)', cat: 'klassik', catLabel: 'Klassik & Pompadour', price: 95000, mins: 45, top: '6–8 sm yonga silliq taralgan', side: '3–6 mm qaychi va mashinka', back: 'Toza klassik ensa', face: 'Barcha yuz shakllari', sideImg: 'side_hardpart_fade.jpg', backImg: 'back_top_part.jpg', featured: false },
  { id: 'hard-part-combover', name: 'Hard Part Comb Over', cat: 'klassik', catLabel: 'Klassik & Pompadour', price: 105000, mins: 50, top: '7–8 sm ustara chiziqli', side: '0.5–4 mm Mid Fade', back: 'Silliq taper ensa', face: 'Kvadrat, Oval', sideImg: 'side_hardpart_fade.jpg', backImg: 'back_skin_fade.jpg', featured: false },
  { id: 'slick-back-undercut', name: 'Slick Back Undercut', cat: 'klassik', catLabel: 'Klassik & Pompadour', price: 110000, mins: 50, top: '9–11 sm to‘liq orqaga taralgan', side: '2–3 mm Disconnected Undercut', back: 'Toza undercut ensa', face: 'Oval, Kvadrat', sideImg: 'side_combover_fade.jpg', backImg: 'back_high_fade.jpg', featured: false },
  { id: 'ivy-league-cut', name: 'Ivy League (Harvard Cut)', cat: 'klassik', catLabel: 'Klassik & Pompadour', price: 95000, mins: 45, top: '4–5 sm yon tomonga taralgan', side: '3–6 mm klassik taper', back: 'Tabiiy tartibli ensa', face: 'Barcha yuz shakllari', sideImg: 'side_scissor_taper.jpg', backImg: 'back_scissor_taper.jpg', featured: false },
  { id: 'crew-cut-classic', name: 'Classic Crew Cut', cat: 'klassik', catLabel: 'Klassik & Pompadour', price: 85000, mins: 40, top: '2.5–4 sm oldi biroz uzunroq', side: '1.5–4 mm Taper', back: 'Toza konusli ensa', face: 'Kvadrat, Oval', sideImg: 'side_buzz_taper.jpg', backImg: 'back_clipper_taper.jpg', featured: false },
  { id: 'executive-contour', name: 'Executive Business Contour', cat: 'klassik', catLabel: 'Klassik & Pompadour', price: 110000, mins: 50, top: '6–7 sm rasmiy uslub', side: 'Qaychi bilan silliq terilgan', back: 'Klassik bo‘yin konturi', face: 'Barcha yuz shakllari', sideImg: 'side_scissor_taper.jpg', backImg: 'back_top_part.jpg', featured: false },
  { id: 'layered-pompadour', name: 'Textured Layered Pompadour', cat: 'klassik', catLabel: 'Klassik & Pompadour', price: 115000, mins: 55, top: '8–10 sm qatlamli hajm', side: 'Mid Skin Fade', back: 'Silliq taper ensa', face: 'Oval, Dumaloq', sideImg: 'side_combover_fade.jpg', backImg: 'back_skin_fade.jpg', featured: false },
  { id: 'brush-up-classic', name: 'Brushed Up + Taper Sides', cat: 'klassik', catLabel: 'Klassik & Pompadour', price: 95000, mins: 45, top: '5–7 sm yuqoriga taralgan', side: 'Low-Mid Taper', back: 'Tabiiy toza ensa', face: 'Dumaloq, Oval', sideImg: 'side_hardpart_fade.jpg', backImg: 'back_clipper_taper.jpg', featured: false },

  // UZUN & JINGALAK (10 styles)
  { id: 'middle-part-curtains', name: 'Middle Part Curtains (O‘rtadan)', cat: 'uzun', catLabel: 'Uzun & Jingalak', price: 110000, mins: 50, top: '10–13 sm o‘rtadan ochilgan', side: '6–9 mm qaychi qatlami', back: 'Pastki taper va uzun qatlam', face: 'Oval, Yuraksimon', sideImg: 'side_twoblock.jpg', backImg: 'back_scissor_taper.jpg', featured: false },
  { id: 'curly-top-fade', name: 'Curly Top + Mid Skin Fade', cat: 'uzun', catLabel: 'Uzun & Jingalak', price: 105000, mins: 50, top: '6–9 sm tabiiy jingalak', side: '0.0 mm Mid Skin Fade', back: 'Silliq Skin Fade ensa', face: 'Oval, Kvadrat', sideImg: 'side_crop_fade.jpg', backImg: 'back_curly_fade.jpg', featured: true },
  { id: 'curly-fringe-taper', name: 'Curly Fringe + Low Taper', cat: 'uzun', catLabel: 'Uzun & Jingalak', price: 100000, mins: 50, top: '7–9 sm peshonaga jingalak', side: 'Chakka va quloq Low Taper', back: 'Pastki bo‘yin taper', face: 'Cho‘zinchoq, Oval', sideImg: 'side_crop_fade.jpg', backImg: 'back_curly_fade.jpg', featured: false },
  { id: 'long-layered-flow', name: 'Long Layered Bro Flow', cat: 'uzun', catLabel: 'Uzun & Jingalak', price: 120000, mins: 60, top: '13–16 sm orqaga erkin oquvchi', side: 'Quloq usti qaychi qatlami', back: 'U-shaklidagi uzun qatlam ensa', face: 'Oval, Kvadrat', sideImg: 'side_twoblock.jpg', backImg: 'back_scissor_taper.jpg', featured: false },
  { id: 'wolf-cut-men', name: 'Modern Men Wolf Cut', cat: 'uzun', catLabel: 'Uzun & Jingalak', price: 120000, mins: 60, top: '10–14 sm ko‘p qatlamli hajm', side: 'Yuz atrofi qatlamli framing', back: 'Bo‘yinga tushuvchi qatlamli ensa', face: 'Oval, Cho‘zinchoq', sideImg: 'side_mullet_burst.jpg', backImg: 'back_scissor_taper.jpg', featured: false },
  { id: 'man-bun-taper', name: 'Man Bun + Tapered Sides', cat: 'uzun', catLabel: 'Uzun & Jingalak', price: 115000, mins: 55, top: '18+ sm orqaga yig‘iladigan', side: 'Pastki chakka va ensa taper', back: 'Toza bo‘yin konturi', face: 'Oval, Kvadrat', sideImg: 'side_manbun.jpg', backImg: 'back_manbun.jpg', featured: false },
  { id: 'samurai-top-knot', name: 'Samurai Top Knot Undercut', cat: 'uzun', catLabel: 'Uzun & Jingalak', price: 120000, mins: 55, top: '16+ sm tepaga bog‘lanadigan', side: '1.5–3 mm to‘liq Undercut', back: 'To‘liq ochilgan Undercut ensa', face: 'Kvadrat, Oval', sideImg: 'side_manbun.jpg', backImg: 'back_manbun.jpg', featured: false },
  { id: 'tapered-afro', name: 'Tapered Afro + Line Up', cat: 'uzun', catLabel: 'Uzun & Jingalak', price: 105000, mins: 50, top: '5–8 sm zich jingalak shakl', side: 'Chakka va quloq Taper Fade', back: 'Pastki V-taper ensa', face: 'Barcha yuz shakllari', sideImg: 'side_skin_fade.jpg', backImg: 'back_curly_fade.jpg', featured: false },
  { id: 'waves-360-fade', name: '360 Waves + High Taper', cat: 'uzun', catLabel: 'Uzun & Jingalak', price: 100000, mins: 45, top: '1.5–2 sm to‘lqinli tekstura', side: '0.0 mm Taper + o‘tkir burchak', back: 'Toza taper ensa', face: 'Oval, Kvadrat', sideImg: 'side_skin_fade.jpg', backImg: 'back_clipper_taper.jpg', featured: false },
  { id: 'surfer-shag-cut', name: 'Textured Surfer Shag', cat: 'uzun', catLabel: 'Uzun & Jingalak', price: 115000, mins: 55, top: '11–14 sm yengil to‘lqinli', side: 'Qaychi bilan tabiiy qatlam', back: 'Yumshoq uzun ensa', face: 'Oval, Yuraksimon', sideImg: 'side_twoblock.jpg', backImg: 'back_scissor_taper.jpg', featured: false },

  // KREATIV, MULLET & SOQOL (12 styles)
  { id: 'modern-mullet-fade', name: 'Modern Burst Fade Mullet', cat: 'kreativ', catLabel: 'Kreativ, Mullet & Soqol', price: 115000, mins: 55, top: '6–8 sm teksturali tepa', side: 'Quloq atrofida Burst Fade', back: 'Uzun qoldirilgan Mullet ensa', face: 'Oval, Kvadrat', sideImg: 'side_mullet_burst.jpg', backImg: 'back_curly_fade.jpg', featured: true },
  { id: 'tapered-mullet', name: 'Clean Tapered Mullet', cat: 'kreativ', catLabel: 'Kreativ, Mullet & Soqol', price: 110000, mins: 50, top: '5–7 sm yengil tekstura', side: 'Chakka Taper Fade', back: 'Bo‘yingacha silliq tushuvchi ensa', face: 'Oval, Dumaloq', sideImg: 'side_mullet_burst.jpg', backImg: 'back_clipper_taper.jpg', featured: false },
  { id: 'buzz-beard-lineup', name: 'Buzz Cut & Beard Lineup', cat: 'kreativ', catLabel: 'Kreativ, Mullet & Soqol', price: 120000, mins: 60, top: '6–9 mm bir tekis kalta', side: '0.0 mm High Fade + Soqol ulanishi', back: 'O‘tkir burchakli kontur ensa', face: 'Kvadrat, Oval', sideImg: 'side_buzz_taper.jpg', backImg: 'back_high_fade.jpg', featured: false },
  { id: 'skin-fade-beard-sculpt', name: 'Skin Fade + Royal Beard Sculpt', cat: 'kreativ', catLabel: 'Kreativ, Mullet & Soqol', price: 135000, mins: 65, top: '6–8 sm zamonaviy tepa', side: '0.0 mm Fade + soqol gradienti', back: 'Silliq Skin Fade ensa', face: 'Barcha yuz shakllari', sideImg: 'side_combover_fade.jpg', backImg: 'back_skin_fade.jpg', featured: false },
  { id: 'faux-hawk-fade', name: 'Faux Hawk (Irokez) + Fade', cat: 'kreativ', catLabel: 'Kreativ, Mullet & Soqol', price: 105000, mins: 50, top: '6–8 sm markazga jamlangan', side: 'Mid-High Fade yonlar', back: 'Markaziy uchli ensa', face: 'Dumaloq, Oval', sideImg: 'side_mullet_burst.jpg', backImg: 'back_high_fade.jpg', featured: false },
  { id: 'disconnected-undercut', name: 'Disconnected Undercut', cat: 'kreativ', catLabel: 'Kreativ, Mullet & Soqol', price: 105000, mins: 50, top: '9–11 sm uzun tepa', side: 'Keskin chegarali 1.5 mm yon', back: 'To‘liq ochilgan 1.5 mm ensa', face: 'Oval, Kvadrat', sideImg: 'side_combover_fade.jpg', backImg: 'back_high_fade.jpg', featured: false },
  { id: 'hair-tattoo-design', name: 'Freestyle Razor Hair Design', cat: 'kreativ', catLabel: 'Kreativ, Mullet & Soqol', price: 125000, mins: 60, top: '5–7 sm tekstura', side: 'Ustara bilan badiiy chiziq (naqsh)', back: 'Geometrik chiziqli ensa', face: 'Barcha yuz shakllari', sideImg: 'side_design.jpg', backImg: 'back_skin_fade.jpg', featured: false },
  { id: 'flat-top-classic', name: 'Flat Top (Tekis Platforma)', cat: 'kreativ', catLabel: 'Kreativ, Mullet & Soqol', price: 110000, mins: 55, top: '4–5 sm gorizontal tekis', side: '0.0 mm vertikal High Fade', back: 'To‘g‘ri burchakli tekis ensa', face: 'Dumaloq, Oval', sideImg: 'side_skin_fade.jpg', backImg: 'back_high_fade.jpg', featured: false },
  { id: 'two-block-korean', name: 'Korean Two-Block Cut', cat: 'kreativ', catLabel: 'Kreativ, Mullet & Soqol', price: 110000, mins: 50, top: '8–10 sm yengil peshona cholka', side: '6 mm qisqa pastki blok', back: 'Qatlamli ikki blokli ensa', face: 'Oval, Yuraksimon', sideImg: 'side_twoblock.jpg', backImg: 'back_scissor_taper.jpg', featured: false },
  { id: 'messy-quiff-beard', name: 'Messy Quiff + Full Beard', cat: 'kreativ', catLabel: 'Kreativ, Mullet & Soqol', price: 130000, mins: 65, top: '7–8 sm erkin hajm', side: 'Mid Taper + zich soqol', back: 'Silliq konusli ensa', face: 'Kvadrat, Cho‘zinchoq', sideImg: 'side_hardpart_fade.jpg', backImg: 'back_curly_fade.jpg', featured: false },
  { id: 'textured-side-swept', name: 'Textured Side Swept + Fade', cat: 'kreativ', catLabel: 'Kreativ, Mullet & Soqol', price: 100000, mins: 50, top: '7–9 sm yonga erkin tashlangan', side: 'Low-Mid Skin Fade', back: 'Yumshoq gradient ensa', face: 'Barcha yuz shakllari', sideImg: 'side_scissor_taper.jpg', backImg: 'back_top_part.jpg', featured: false },
  { id: 's-curl-fade', name: 'S-Curl Textured Fade', cat: 'kreativ', catLabel: 'Kreativ, Mullet & Soqol', price: 110000, mins: 50, top: '5–7 sm to‘lqinli S-tekstura', side: 'Mid Skin Fade', back: 'Toza taper ensa', face: 'Oval, Kvadrat', sideImg: 'side_crop_fade.jpg', backImg: 'back_curly_fade.jpg', featured: false }
];

const hairstylesData = rawHairCatalog.map((item, idx) => {
  const numStr = String(idx + 1).padStart(2, '0');
  const frontImg = `./assets/images/hairstyles/${numStr}.jpg`;
  const sideImg = `./assets/images/angles/${item.sideImg}`;
  const backImg = `./assets/images/angles/${item.backImg}`;

  return {
    id: item.id,
    number: idx + 1,
    name: item.name,
    category: item.cat,
    categoryLabel: item.catLabel,
    price: item.price,
    duration: `${item.mins} daqiqa`,
    mins: item.mins,
    featured: item.featured,
    specs: {
      top: item.top,
      side: item.side,
      back: item.back,
      face: item.face
    },
    desc: `${item.name} — ustki qismi ${item.top}, yon tomoni ${item.side} va orqa ensa qismi ${item.back} texnikasida bajariladigan professional turmak.`,
    angles: {
      front: {
        label: 'Oldi ko‘rinishi',
        img: frontImg,
        note: `Old qism: ${item.top}. Yuz shakliga (${item.face}) mos proporsiya.`
      },
      side: {
        label: 'Yon tomon (Fade)',
        img: sideImg,
        note: `Yon tomon: ${item.side}. Chakka chizig‘i va silliq gradient.`
      },
      back: {
        label: 'Orqa tomon (Ensa)',
        img: backImg,
        note: `Orqa qism: ${item.back}. Bo‘yin va ensa konturi tozaligi.`
      }
    }
  };
});

// -------------------- 2. EXPANDED SERVICES (18 ITEMS) --------------------
const servicesData = [
  // Bosh & Yelka Massaji (4)
  {
    id: 'head-temple-massage',
    category: 'massage',
    catLabel: 'Massaj & Relaks',
    name: 'Bosh va Chakka Nuqtali Relaks Massaji',
    desc: 'Charchoq va bosh og‘rig‘ini ketkazuvchi, qon aylanishini yaxshilovchi 20 daqiqalik chuqur bosh terisi va chakka massaji.',
    price: 55000,
    mins: 20,
    duration: '20 daqiqa',
    icon: 'fa-hands'
  },
  {
    id: 'neck-shoulder-hotstone',
    category: 'massage',
    catLabel: 'Massaj & Relaks',
    name: 'Bo‘yin va Yelka Massaji (Issiq toshlar bilan)',
    desc: 'Kompyuter va rulda ko‘p o‘tiradigan erkaklar uchun bo‘yin va yelka mushaklarini bo‘shashtiruvchi issiq bazalt toshli massaj.',
    price: 75000,
    mins: 25,
    duration: '25 daqiqa',
    icon: 'fa-fire-flame-curved'
  },
  {
    id: 'aroma-anti-stress-massage',
    category: 'massage',
    catLabel: 'Massaj & Relaks',
    name: 'Efir Moyli Stressga Qarshi Bosh & Yuz Massaji',
    desc: 'Evkalipt va sandal daraxti moylari yordamida yuz, peshona, bo‘yin va bosh qismini tinchlantiruvchi SPA massaj.',
    price: 65000,
    mins: 25,
    duration: '25 daqiqa',
    icon: 'fa-spa'
  },
  {
    id: 'express-chair-massage',
    category: 'massage',
    catLabel: 'Massaj & Relaks',
    name: 'Ekspress Yelka va Qo‘l Massaji (Soch olishdan so‘ng)',
    desc: 'Sartarosh kursisida o‘tirgan holda yelka, bel yuqori qismi va kaftlarni tetiklashtiruvchi massaj.',
    price: 45000,
    mins: 15,
    duration: '15 daqiqa',
    icon: 'fa-hand-sparkles'
  },

  // Yuzni Tozalash & Kosmetologiya (4)
  {
    id: 'deep-steam-facial',
    category: 'facial',
    catLabel: 'Yuzni Tozalash & SPA',
    name: 'Bug‘li Chuqur Yuz Tozalash va Skrab',
    desc: 'Ozonli issiq bug‘ yordamida teri teshiklarini ochish, qora nuqtalarni tozalash, mineral skrab va tinchlantiruvchi krem.',
    price: 85000,
    mins: 30,
    duration: '30 daqiqa',
    icon: 'fa-droplet'
  },
  {
    id: 'black-mask-detox',
    category: 'facial',
    catLabel: 'Yuzni Tozalash & SPA',
    name: 'Black Mask (Bambuk ko‘miri bilan yuz tozalash)',
    desc: 'Issiq sochiq kompresi, qora ko‘mirli plyonka-niqob orqali terini yog‘ va kirlardan tozalash hamda namlantiruvchi tonik.',
    price: 60000,
    mins: 25,
    duration: '25 daqiqa',
    icon: 'fa-mask'
  },
  {
    id: 'gold-collagen-facial',
    category: 'facial',
    catLabel: 'Yuzni Tozalash & SPA',
    name: '24K Gold Collagen Yuz Parvarishi',
    desc: 'Yuz terisini yoshartiruvchi, charchoq izlarini yo‘qotuvchi oltin kollagen niqobi va vitaminli zardob (serum) terapiyasi.',
    price: 95000,
    mins: 30,
    duration: '30 daqiqa',
    icon: 'fa-gem'
  },
  {
    id: 'eye-patch-refresh',
    category: 'facial',
    catLabel: 'Yuzni Tozalash & SPA',
    name: 'Ko‘z Osti Gidro-Patchlari va Sovuq Kompress',
    desc: 'Ko‘z ostidagi shish va qorayishni ketkazuvchi kofeinli patchlar va muzdek kriyo-roller bilan yuz tetikligi.',
    price: 40000,
    mins: 15,
    duration: '15 daqiqa',
    icon: 'fa-eye'
  },

  // Soqol & Ustara (3)
  {
    id: 'royal-hot-towel-shave',
    category: 'beard',
    catLabel: 'Soqol & Ustara',
    name: 'Qirollik Soqol Olish (Royal Hot Towel Shave)',
    desc: 'Efir moyli bug‘li issiq sochiq, xavfli ustara bilan silliq qirish, sovuq kompress va balzam parvarishi.',
    price: 70000,
    mins: 35,
    duration: '35 daqiqa',
    icon: 'fa-fire'
  },
  {
    id: 'beard-sculpting-oil',
    category: 'beard',
    catLabel: 'Soqol & Ustara',
    name: 'Soqol va Mo‘ylov Modellashtirish + Yog‘ Parvarishi',
    desc: 'Yuz tuzilishiga mos soqol shaklini chiqarish, ustara kantovka va tabiiy argan soqol yog‘i bilan parvarish.',
    price: 60000,
    mins: 30,
    duration: '30 daqiqa',
    icon: 'fa-user-check'
  },
  {
    id: 'wax-nose-ears-brows',
    category: 'beard',
    catLabel: 'Soqol & Ustara',
    name: 'Qosh Tekislash & Burun/Quloq Waxing',
    desc: 'Erkaklar qosh shaklini tabiiy tartibga keltirish hamda ortiqcha tuklarni og‘riqsiz issiq mum (wax) bilan tozalash.',
    price: 35000,
    mins: 15,
    duration: '15 daqiqa',
    icon: 'fa-wand-magic-sparkles'
  },

  // Soch & Styling (4)
  {
    id: 'camo-gray-hair',
    category: 'haircut',
    catLabel: 'Soch & Styling',
    name: 'Oq Sochlarni Tabiiy Yashirish (Gray Camouflage)',
    desc: '15 daqiqa ichida oqargan soch va soqolga tabiiy to‘q tus beruvchi maxsus erkaklar bo‘yog‘i (sun’iy ko‘rinmaydi).',
    price: 95000,
    mins: 30,
    duration: '30 daqiqa',
    icon: 'fa-palette'
  },
  {
    id: 'keratin-hair-spa',
    category: 'haircut',
    catLabel: 'Soch & Styling',
    name: 'Soch Ildizini Mustahkamlovchi Keratin SPA',
    desc: 'Quruq va qattiq sochlarni yumshatuvchi, bosh terisini oziqlantiruvchi keratin niqobi va bug‘li parvarish.',
    price: 80000,
    mins: 25,
    duration: '25 daqiqa',
    icon: 'fa-leaf'
  },
  {
    id: 'kids-barber-cut',
    category: 'haircut',
    catLabel: 'Soch & Styling',
    name: 'Bolalar Soch Turmagi (4–12 yosh)',
    desc: 'Yosh mehmonlarimiz uchun zamonaviy Fade yoki klassik soch turmagi va styling.',
    price: 65000,
    mins: 35,
    duration: '35 daqiqa',
    icon: 'fa-child'
  },
  {
    id: 'evening-hair-styling',
    category: 'haircut',
    catLabel: 'Soch & Styling',
    name: 'Tadbir va To‘ylar Uchun Bosh Yuvish + Styling',
    desc: 'Bosh yuvish, fen bilan hajm berish va kun bo‘yi shaklini saqlovchi premium pomada/pudra bilan ukladka.',
    price: 45000,
    mins: 20,
    duration: '20 daqiqa',
    icon: 'fa-wind'
  },

  // VIP Komplekslar (3)
  {
    id: 'vip-king-package',
    category: 'vip',
    catLabel: 'VIP Kompleks',
    name: 'VIP "QIROL" To‘liq Kompleksi (4-in-1)',
    desc: 'Istalgan soch turmagi + Qirollik soqol dizayni + Bug‘li yuz tozalash (Black Mask) + Bosh va yelka massaji.',
    price: 220000,
    mins: 105,
    duration: '105 daqiqa',
    icon: 'fa-crown'
  },
  {
    id: 'groom-vip-day',
    category: 'vip',
    catLabel: 'VIP Kompleks',
    name: 'Kuyov Bola VIP Paketi',
    desc: 'Eksklyuziv soch turmagi + Soqol va kantovka + 24K Gold yuz parvarishi + Relaks massaj + Qosh va waxing.',
    price: 260000,
    mins: 120,
    duration: '120 daqiqa',
    icon: 'fa-ring'
  },
  {
    id: 'father-and-son-vip',
    category: 'vip',
    catLabel: 'VIP Kompleks',
    name: 'Ota va O‘g‘il Klub Paketi',
    desc: 'Ota uchun soch + soqol parvarishi va farzand uchun zamonaviy soch turmagi bir vaqtda.',
    price: 165000,
    mins: 65,
    duration: '65 daqiqa',
    icon: 'fa-people-roof'
  }
];

// -------------------- 3. MASTER BARBERS (LOCAL VERIFIED PORTRAITS) --------------------
const barbersData = [
  {
    id: 'jasur',
    name: 'Jasur Karimov',
    role: 'Klub Asoschisi & Top Barber',
    exp: '9 yillik tajriba',
    rating: '4.99',
    reviews: 540,
    hours: '10:00 — 21:00',
    workStart: 10,
    workEnd: 20,
    languages: 'O‘zbek, Rus, Ingliz',
    badges: ['Skin Fade Pro', 'VIP Mentor'],
    specialty: 'Skin Fade, Textured Crop, murakkab geometrik chiziqlar va VIP komplekslar ustasi.',
    image: './assets/images/barbers/jasur.jpg'
  },
  {
    id: 'sardor',
    name: 'Sardor Alimov',
    role: 'Fade Master & Senior Barber',
    exp: '7 yillik tajriba',
    rating: '4.96',
    reviews: 410,
    hours: '10:00 — 20:00',
    workStart: 10,
    workEnd: 19,
    languages: 'O‘zbek, Rus',
    badges: ['Mid/High Fade', 'Modern Mullet'],
    specialty: 'Mid/High Fade, Modern Mullet, Quiff va zamonaviy Yevropa uslublari mutaxassisi.',
    image: './assets/images/barbers/sardor.jpg'
  },
  {
    id: 'bekzod',
    name: 'Bekzod To‘rayev',
    role: 'Beard, Razor & Men SPA Specialist',
    exp: '6 yillik tajriba',
    rating: '4.97',
    reviews: 350,
    hours: '11:00 — 21:00',
    workStart: 11,
    workEnd: 20,
    languages: 'O‘zbek, Rus',
    badges: ['Royal Shave', 'Hot Stone SPA'],
    specialty: 'Xavfli ustara bilan soqol dizayni, bug‘li yuz tozalash va issiq toshli yelka massaji ustasi.',
    image: './assets/images/barbers/bekzod.jpg'
  },
  {
    id: 'doston',
    name: 'Doston Rahimov',
    role: 'Classic Stylist & Scalp SPA Master',
    exp: '5 yillik tajriba',
    rating: '4.93',
    reviews: 275,
    hours: '10:00 — 19:00',
    workStart: 10,
    workEnd: 18,
    languages: 'O‘zbek, Ingliz',
    badges: ['Scissor Master', 'Pompadour'],
    specialty: 'Klassik Pompadour, Curtain Bangs, qaychi texnikasi va bosh relaks massaji mutaxassisi.',
    image: './assets/images/barbers/doston.jpg'
  }
];

// -------------------- 4. CLIENT REVIEWS --------------------
const reviewsData = [
  {
    name: 'Javohir Rustamov',
    service: 'Mid Skin Fade + Black Mask',
    barber: 'Jasur Karimov',
    rating: 5,
    text: 'Taras Shevchenkoda bunday atmosfera va toza fade ishini birinchi marta ko‘rdim. Karta orqali bron qilib bordim, bir daqiqa ham kutmadim!'
  },
  {
    name: 'Temur Xolmatov',
    service: 'VIP "QIROL" Kompleksi',
    barber: 'Bekzod To‘rayev',
    rating: 5,
    text: 'Ishdan keyin bosh massaji va issiq sochiqli soqol olish haqiqiy dam olish bo‘ldi. Asboblarning barchasi ko‘z oldingizda steril paketdan ochiladi.'
  },
  {
    name: 'Shohruh Mirzayev',
    service: 'Classic Executive Pompadour',
    barber: 'Doston Rahimov',
    rating: 5,
    text: 'To‘yimdan oldin katalogdan 3 rakursda ko‘rib Pompadour tanlagandim — natija rasmdan ham zo‘r chiqdi. Klub jamoasiga rahmat!'
  }
];
