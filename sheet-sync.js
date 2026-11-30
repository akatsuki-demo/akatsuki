/*
 * sheet-sync.js — Googleスプレッドシートの表で、ホームページの一部を書き換える
 *
 * お店の人は表の「内容」の列を書き換えるだけ。ページの作りには触れないので壊れない。
 *
 * 使い方
 *   1. 表は A列「項目」／B列「内容」。1行目は見出し。
 *   2. 表を「ファイル → 共有 → ウェブに公開 → カンマ区切り形式（.csv）」で公開し、URLを控える。
 *   3. ページで書き換えたい要素に data-sheet="項目名" を付ける（例：data-sheet="営業時間"）。
 *      中に書いてある文字が「表が読めなかったとき」の表示になる。
 *   4. <script src="sheet-sync.js" data-csv="公開したURL" defer></script>
 *
 * 決まり
 *   - 表の内容が空の項目は、data-sheet-hide-empty の付いた要素ごと隠す（お知らせ欄など）。
 *   - 空でない項目は textContent で入れる（HTMLは解釈しない＝表に何を書いても安全）。
 *     改行はそのまま改行として出す（要素に white-space: pre-line を当てておく）。
 *   - 表が読めなかったときは何も変えない（ページに最初から書いてある文字のまま）。
 *   - Googleの公開データは更新が数分遅れることがある。
 */
(function () {
  'use strict';

  // CSV を2次元配列にする（"" で囲んだ値・値の中の改行とカンマ・"" のエスケープに対応）
  function parseCSV(text) {
    var rows = [], row = [], cell = '', i = 0, q = false;
    text = String(text).replace(/^﻿/, '');
    while (i < text.length) {
      var c = text[i];
      if (q) {
        if (c === '"') {
          if (text[i + 1] === '"') { cell += '"'; i += 2; continue; }
          q = false; i++; continue;
        }
        cell += c; i++; continue;
      }
      if (c === '"') { q = true; i++; continue; }
      if (c === ',') { row.push(cell); cell = ''; i++; continue; }
      if (c === '\r') { i++; continue; }
      if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; i++; continue; }
      cell += c; i++;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  // 「項目」「内容」と書いてある見出しの位置を探し、その下を { 項目: 内容 } にする。
  // お店の人が表の途中から書き始めたり、行番号や列名まで打ち込んだりしても読めるように、
  // 見出しは表のどこにあってもよい（2026-09-22 の試運転で、実際に2列ずれて入力された）。
  // 見出しが見つからなければ、A列＝項目・B列＝内容・1行目＝見出しとみなす。
  function toMap(rows) {
    var hr = 0, kc = 0, vc = 1;
    search:
    for (var r = 0; r < rows.length; r++) {
      for (var c = 0; c < rows[r].length - 1; c++) {
        if ((rows[r][c] || '').trim() === '項目' && (rows[r][c + 1] || '').trim() === '内容') {
          hr = r; kc = c; vc = c + 1; break search;
        }
      }
    }
    var map = {};
    for (var i = hr + 1; i < rows.length; i++) {
      var k = (rows[i][kc] || '').trim();
      if (!k) continue;
      map[k] = (rows[i][vc] || '').replace(/\s+$/, '');
    }
    return map;
  }

  function apply(map, root) {
    var els = (root || document).querySelectorAll('[data-sheet]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], key = el.getAttribute('data-sheet');
      if (!(key in map)) continue;               // 表に無い項目は触らない
      var v = map[key];
      var box = el.closest('[data-sheet-box]');  // お知らせ欄の外枠なども一緒に出し入れする
      if (v === '') {
        if (el.hasAttribute('data-sheet-hide-empty')) { if (box) box.hidden = true; else el.hidden = true; }
        continue;
      }
      el.textContent = v;
      el.hidden = false;
      if (box) box.hidden = false;
    }
  }

  function load(url) {
    // キャッシュで古い表を読まないよう、毎回ちがうURLにする
    var u = url + (url.indexOf('?') < 0 ? '?' : '&') + '_=' + Date.now();
    return fetch(u, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (t) {
        // 公開されていない表はログイン画面のHTMLが返ってくる。CSVでなければ使わない
        if (/^\s*</.test(t)) throw new Error('not csv');
        return toMap(parseCSV(t));
      });
  }

  var me = document.currentScript;
  var api = { parseCSV: parseCSV, toMap: toMap, apply: apply, load: load };
  window.SheetSync = api;

  var url = me && me.getAttribute('data-csv');
  if (!url) return;
  function run() {
    load(url).then(function (map) { apply(map); document.documentElement.setAttribute('data-sheet-ok', ''); })
      .catch(function () { /* 読めなければ最初の文字のまま */ });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
