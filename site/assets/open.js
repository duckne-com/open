// Fills the page for the course in the address. The id goes into links, so only the exact
// shape of a miniapp id is accepted (the same one as mobile-shell src/navigation/courseLink.ts).
const id = /^\/courses\/([a-z0-9][a-z0-9-]*)\/?$/i.exec(location.pathname)?.[1].toLowerCase();
const english = !/^vi\b/i.test(navigator.language);
const web = 'https://www.duckne.com';
const byId = (name) => document.getElementById(name);

if (english) {
  document.documentElement.lang = 'en';
  document.title = 'Open in duckne';
  for (const el of document.querySelectorAll('[data-en]')) el.textContent = el.dataset.en;
  byId('get').href = `${web}/en/#download`;
}
byId('about').href = id ? `${web}/courses/${id}/${english ? '#en' : ''}` : `${web}${english ? '/en' : ''}/courses/`;

// Never opened by itself: the app opens only when someone taps. A computer has no app to open.
const phone = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
if (id && phone) {
  byId('open').href = `duckne://open/${id}`;
  byId('open').hidden = false;
}
