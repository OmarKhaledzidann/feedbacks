// Loaded in <head> before the page paints, so direction and theme never flash.
(function () {
  var root = document.documentElement;
  var lang = new URLSearchParams(location.search).get('lang') || localStorage.getItem('lang') || (navigator.language.indexOf('ar') === 0 ? 'ar' : 'en');
  root.lang = lang === 'ar' ? 'ar' : 'en';
  root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  root.dataset.theme = localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
})();
