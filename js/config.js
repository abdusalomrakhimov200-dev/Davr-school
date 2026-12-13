(function (window) {
  'use strict';

  var DAVR = window.DAVR || (window.DAVR = {});

  DAVR.config = {
    schoolName: 'Davr Innovation School',
    city: "Qo'qon",
    addressUz: "Qo'qon shahri, Farobiy ko'chasi, 11-uy (11B)",
    addressRu: 'г. Коканд, ул. Фаробий, дом 11 (11Б)',
    landmarkUz: 'To\'laboy svetofori yaqinida, eski "Ipak Yo\'li" to\'yxonasi binosi',
    landmarkRu: 'Возле светофора Тулабой, здание бывшего зала «Ипак Йули»',
    hours: '08:00 – 15:50',
    email: 'davr_school@mail.com',
    phones: [
      { display: '+998 90 570-88-81', href: 'tel:+998905708881' },
      { display: '+998 91 570-88-81', href: 'tel:+998915708881' },
      { display: '+998 94 570-88-81', href: 'tel:+998945708881' }
    ],
    socials: {
      telegram: 'https://t.me/davr_school',
      instagram: 'https://www.instagram.com/davr_school/',
      facebook: 'https://www.facebook.com/davr.school/',
      tiktok: 'https://www.tiktok.com/@davr_school'
    },
    coordinates: {
      lat: 40.5557325,
      lng: 70.9476824
    },
    mapEmbedUrl: 'https://www.google.com/maps?q=40.5557325,70.9476824&z=17&output=embed',
    googleMapsUrl: 'https://www.google.com/maps?q=40.5557325,70.9476824',
    yandexMapsUrl: 'https://yandex.uz/maps/?pt=70.9476824,40.5557325&z=17&l=map',
    // Set this URL (e.g. Formspree or Google Apps Script endpoint) to submit admissions online.
    formEndpoint: '',
    // Populate with verified required document names when confirmed by school administration.
    requiredDocuments: [],
    // Add school-approved photos here. Architectural facility previews are included by default;
    // student photos must only be added with written parent/school consent.
    galleryItems: [
      {
        id: 'bino-01',
        category: 'bino',
        src: '',
        width: 900,
        height: 675,
        titleUz: "Maktab binosi — surat tez orada qo'shiladi",
        titleRu: 'Здание школы — фото скоро будет добавлено',
        altUz: "Davr Innovation School binosi surati tez orada qo'shiladi",
        altRu: 'Фотография здания Davr Innovation School скоро будет добавлена'
      },
      {
        id: 'dars-01',
        category: 'darslar',
        src: 'assets/img/dars-01.webp',
        width: 900,
        height: 675,
        titleUz: "Yorug' o'quv xonasi",
        titleRu: 'Светлый учебный класс',
        altUz: "Yorug' derazali zamonaviy sinf xonasi",
        altRu: 'Современный светлый учебный класс'
      },
      {
        id: 'tadbir-01',
        category: 'tadbirlar',
        src: 'assets/img/tadbir-01.webp',
        width: 900,
        height: 675,
        titleUz: 'Kutubxona va tadbirlar zali',
        titleRu: 'Библиотека и актовый зал',
        altUz: 'Maktab kutubxonasi va madaniy tadbirlar zali',
        altRu: 'Школьная библиотека и актовый зал'
      },
      {
        id: 'sport-01',
        category: 'sport',
        src: 'assets/img/sport-01.webp',
        width: 900,
        height: 675,
        titleUz: 'Dzyudo va sport zali',
        titleRu: 'Зал дзюдо и спорта',
        altUz: 'Tatami to\'shalgan yopiq sport va dzyudo zali',
        altRu: 'Крытый спортивный зал с татами для дзюдо'
      },
      {
        id: 'dars-soon',
        category: 'darslar',
        src: '',
        width: 900,
        height: 675,
        titleUz: "Surat tez orada qo'shiladi",
        titleRu: 'Фотография скоро будет добавлена',
        altUz: "Dars jarayonidan surat tez orada qo'shiladi",
        altRu: 'Фотография с урока скоро будет добавлена'
      },
      {
        id: 'tadbir-soon',
        category: 'tadbirlar',
        src: '',
        width: 900,
        height: 675,
        titleUz: "Surat tez orada qo'shiladi",
        titleRu: 'Фотография скоро будет добавлена',
        altUz: "Maktab tadbiridan surat tez orada qo'shiladi",
        altRu: 'Фотография со школьного мероприятия скоро будет добавлена'
      }
    ]
  };
})(window);
