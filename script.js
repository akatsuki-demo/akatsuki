/* パンと珈琲 暁
   JS がやることは二つだけ。立ち上がりと、いま焼けているものの印。
   どちらも無くて困らないようにしてある。 */

(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 立ち上がり ───────────────────────── */
  var targets = document.querySelectorAll('.reveal');

  function showAll() {
    for (var i = 0; i < targets.length; i++) targets[i].classList.add('is-in');
  }

  if (reduce || !('IntersectionObserver' in window)) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });

    for (var j = 0; j < targets.length; j++) io.observe(targets[j]);

    /* 読み込み時点で画面内にあるものは、観測を待たずに出す */
    requestAnimationFrame(function () {
      for (var k = 0; k < targets.length; k++) {
        if (targets[k].getBoundingClientRect().top < window.innerHeight) {
          targets[k].classList.add('is-in');
          io.unobserve(targets[k]);
        }
      }
    });
  }

  /* ── いま焼けているもの ─────────────────
     直近に窯から出た品を一つだけ拾う。開店前・閉店後は何も付けない。 */
  var OPEN = 5 * 60;      // 05:00
  var CLOSE = 14 * 60;    // 14:00
  var FRESH = 75;         // 焼き上がりから75分は「焼きたて」

  function minutesOf(hhmm) {
    var p = String(hhmm).split(':');
    return parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
  }

  /* 架空の店なので、閉店後に見に来た人にも印を見せられるよう
     ?t=07:10 のように時刻を指定できるようにしてある。 */
  function forcedTime() {
    var m = /[?&]t=(\d{1,2}):(\d{2})/.exec(location.search);
    return m ? parseInt(m[1], 10) * 60 + parseInt(m[2], 10) : null;
  }

  function markFresh() {
    var rows = document.querySelectorAll('.menu__row[data-out]');
    if (!rows.length) return;

    var now = new Date();
    var forced = forcedTime();
    var day = forced === null ? now.getDay() : 2;   // 0=日 1=月 が定休
    var mins = forced === null ? now.getHours() * 60 + now.getMinutes() : forced;

    for (var i = 0; i < rows.length; i++) rows[i].classList.remove('is-out');
    if (day === 0 || day === 1) return;
    if (mins < OPEN || mins >= CLOSE) return;

    var best = null, bestOut = -1;
    for (var n = 0; n < rows.length; n++) {
      var out = minutesOf(rows[n].getAttribute('data-out'));
      if (out <= mins && mins - out <= FRESH && out > bestOut) {
        best = rows[n];
        bestOut = out;
      }
    }
    if (best) best.classList.add('is-out');
  }

  markFresh();
  setInterval(markFresh, 60 * 1000);
})();
