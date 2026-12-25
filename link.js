// The page of a link: a recipe (/r/) or an invitation to be friends (/i/). It asks the app's server for the little there is to show –
// the recipe's name and the author's nickname, or the nickname of who invited – and shows them as text. Without an answer the page
// works the same, without them.
(function () {
  'use strict';
  var dev = location.pathname.indexOf('/dev/') === 0;
  var project = dev ? 'jarbizz-dev' : 'jarbizz';
  var app = dev ? 'app.jarbizz.dev' : 'app.jarbizz';
  var invite = document.body.getAttribute('data-kind') === 'invite';
  var id = new URLSearchParams(location.search).get('id') || '';
  if (!/^[A-Za-z0-9-]{8,64}$/.test(id)) id = '';
  var byId = function (x) { return document.getElementById(x); };

  // An invitation that ended (or a broken link): one sentence instead of it. The download part stays.
  function inactive() {
    ['active-title', 'author', 'active-about', 'open'].forEach(function (x) { byId(x).hidden = true; });
    byId('inactive').hidden = false;
  }

  // "פתיחה באפליקציה": on Android – the app itself, and the store when it is not installed. Elsewhere – the download part below.
  if (/Android/i.test(navigator.userAgent)) {
    byId('open').href = 'intent://' + location.host + (dev ? '/dev' : '') + (invite ? '/i/' : '/r/') + (id ? '?id=' + id : '') +
      '#Intent;scheme=https;package=' + app + ';S.browser_fallback_url=' + encodeURIComponent(byId('play').href) + ';end';
  }

  if (!id) { if (invite) inactive(); return; }
  if (!window.fetch) return;
  var stop = window.AbortController ? new AbortController() : null;
  if (stop) setTimeout(function () { stop.abort(); }, 8000);
  fetch('https://europe-west1-' + project + '.cloudfunctions.net/' + (invite ? 'inviteCardOf' : 'recipeCardOf') + '?id=' + id,
    { credentials: 'omit', referrerPolicy: 'no-referrer', signal: stop ? stop.signal : undefined })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (a) {
      if (!a) return;
      var card = invite ? a.invite : a.recipe;
      if (invite && card === null) { inactive(); return; }
      if (!card || typeof card.nickname !== 'string' || (!invite && typeof card.name !== 'string')) return;
      if (!invite) { byId('name').textContent = card.name; byId('name').hidden = false; }
      byId('nickname').textContent = card.nickname;
      byId('letter').textContent = (Array.from(card.nickname)[0] || '').toUpperCase();
      byId('author').hidden = false;
    })
    .catch(function () { /* the page stays without the names */ });
})();
