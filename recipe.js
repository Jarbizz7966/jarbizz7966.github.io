// The page of a recipe link. It asks the app's server for two things only – the recipe's name and the author's nickname – and shows
// them as text. Without an answer the page works the same, without the name.
(function () {
  'use strict';
  var dev = location.pathname.indexOf('/dev/') === 0;
  var project = dev ? 'jarbizz-dev' : 'jarbizz';
  var app = dev ? 'app.jarbizz.dev' : 'app.jarbizz';
  var id = new URLSearchParams(location.search).get('id') || '';
  if (!/^[A-Za-z0-9-]{8,64}$/.test(id)) id = '';
  var byId = function (x) { return document.getElementById(x); };

  // "פתיחה באפליקציה": on Android – the app itself, and the store when it is not installed. Elsewhere – the download part below.
  if (/Android/i.test(navigator.userAgent)) {
    byId('open').href = 'intent://' + location.host + (dev ? '/dev' : '') + '/r/' + (id ? '?id=' + id : '') +
      '#Intent;scheme=https;package=' + app + ';S.browser_fallback_url=' + encodeURIComponent(byId('play').href) + ';end';
  }

  if (!id || !window.fetch) return;
  var stop = window.AbortController ? new AbortController() : null;
  if (stop) setTimeout(function () { stop.abort(); }, 8000);
  fetch('https://europe-west1-' + project + '.cloudfunctions.net/recipeCardOf?id=' + id,
    { credentials: 'omit', referrerPolicy: 'no-referrer', signal: stop ? stop.signal : undefined })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (a) {
      var r = a && a.recipe;
      if (!r || typeof r.name !== 'string' || typeof r.nickname !== 'string') return;
      byId('name').textContent = r.name;
      byId('nickname').textContent = r.nickname;
      byId('letter').textContent = (Array.from(r.nickname)[0] || '').toUpperCase();
      byId('name').hidden = byId('author').hidden = false;
    })
    .catch(function () { /* the page stays without the name */ });
})();
