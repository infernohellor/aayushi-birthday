/* Shared illustrations for the website and the poster:
   ribbon bow, heart, wavy vintage frame and the piped heart cake. */
(function () {
  "use strict";

  var HEART = "M0 3.2C0 1.4 1.4 0 3.1 0 4.2 0 5.2.6 5.7 1.5 6.2.6 7.2 0 8.3 0 10 0 11.4 1.4 11.4 3.2 11.4 6.6 5.7 10 5.7 10S0 6.6 0 3.2Z";

  // Wavy vintage frame in a 1000 × 1400 box (stretched to fit the card)
  var FRAME = "M150 92 C330 130 420 52 500 70 C580 52 670 130 850 92 " +
    "C905 230 952 330 912 520 C872 700 952 860 912 1000 C872 1140 908 1240 850 1308 " +
    "C670 1270 580 1348 500 1330 C420 1348 330 1270 150 1308 " +
    "C92 1240 128 1140 88 1000 C48 860 128 700 88 520 C48 330 95 230 150 92 Z";

  // Defs: bow + heart symbols. Bow colours come from --bow / --bow-dark / --bow-hi.
  var DEFS =
    '<defs>' +
      '<symbol id="heart" viewBox="0 0 11.4 10"><path d="' + HEART + '"/></symbol>' +
      '<symbol id="bow" viewBox="0 0 200 170">' +
        '<g style="fill:var(--bow,#8f1d2c);stroke:var(--bow-dark,#5e0f1b)" stroke-width="2" stroke-linejoin="round">' +
          // tails
          '<path d="M94 68 C84 98 66 124 46 160 L64 152 L70 166 C86 130 98 102 104 72 Z"/>' +
          '<path d="M106 68 C116 98 134 124 154 160 L136 152 L130 166 C114 130 102 102 96 72 Z"/>' +
          // loops
          '<path d="M100 62 C78 26 30 8 20 34 C10 62 46 90 100 66 Z"/>' +
          '<path d="M100 62 C122 26 170 8 180 34 C190 62 154 90 100 66 Z"/>' +
        '</g>' +
        // inner folds / highlights
        '<g fill="none" style="stroke:var(--bow-hi,#c6485b)" stroke-width="2.4" stroke-linecap="round" opacity=".85">' +
          '<path d="M92 60 C74 40 46 30 34 40"/><path d="M108 60 C126 40 154 30 166 40"/>' +
          '<path d="M90 70 C70 78 46 76 34 62"/><path d="M110 70 C130 78 154 76 166 62"/>' +
        '</g>' +
        '<rect x="90" y="52" width="20" height="22" rx="8" style="fill:var(--bow,#8f1d2c);stroke:var(--bow-dark,#5e0f1b)" stroke-width="2"/>' +
        '<path d="M95 57 Q100 54 105 57" fill="none" style="stroke:var(--bow-hi,#c6485b)" stroke-width="2" stroke-linecap="round"/>' +
      '</symbol>' +
      '<linearGradient id="bead" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#b4304a"/><stop offset=".55" stop-color="#8a1a2e"/><stop offset="1" stop-color="#5c0d1a"/>' +
      '</linearGradient>' +
      '<linearGradient id="cakeBody" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0" stop-color="#f3e7df"/><stop offset=".35" stop-color="#fffaf6"/><stop offset="1" stop-color="#eadbd2"/>' +
      '</linearGradient>' +
      '<linearGradient id="flameG" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#fff8d6"/><stop offset=".45" stop-color="#ffc35c"/><stop offset="1" stop-color="#ff7d5a"/>' +
      '</linearGradient>' +
      '<radialGradient id="flameGlow">' +
        '<stop offset="0" stop-color="#ffd98a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<linearGradient id="standG" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#f6c9cf"/><stop offset="1" stop-color="#eaa9b3"/>' +
      '</linearGradient>' +
    '</defs>';

  function bead(cx, cy, rot, s) {
    s = s || 1;
    return '<g transform="translate(' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ') rotate(' + rot.toFixed(1) + ') scale(' + s + ')">' +
      '<ellipse rx="13" ry="10" fill="url(#bead)"/>' +
      '<path d="M-8 -3 Q0 -9 8 -3" fill="none" stroke="#d9667a" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>' +
      '<path d="M-9 2 Q0 -3 9 2" fill="none" stroke="#5c0d1a" stroke-width="1.2" opacity=".6"/>' +
      '</g>';
  }
  function ring(cx, cy, rx, ry, n, front, s) {
    var out = "";
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2;
      var isFront = Math.sin(a) > 0;
      if (isFront !== front) continue;
      out += bead(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, Math.cos(a) * 25, s);
    }
    return out;
  }

  function candles() {
    return [126, 150, 174].map(function (x, i) {
      var top = i === 1 ? 60 : 68;
      return '<g class="candle">' +
        '<rect x="' + (x - 4.5) + '" y="' + top + '" width="9" height="' + (116 - top) + '" rx="2.5" fill="#fbf6f0" stroke="#e3a3ad"/>' +
        '<path d="M' + (x - 4.5) + ' ' + (top + 10) + ' l9 -5 M' + (x - 4.5) + ' ' + (top + 22) + ' l9 -5 M' + (x - 4.5) + ' ' + (top + 34) + ' l9 -5 M' + (x - 4.5) + ' ' + (top + 46) + ' l9 -5" stroke="#e58f9b" stroke-width="2.6"/>' +
        '<line x1="' + x + '" y1="' + top + '" x2="' + x + '" y2="' + (top - 6) + '" stroke="#3a2629" stroke-width="1.6" stroke-linecap="round"/>' +
        '<g class="flame" data-x="' + x + '" data-y="' + (top - 6) + '">' +
          '<ellipse cx="' + x + '" cy="' + (top - 16) + '" rx="13" ry="17" fill="url(#flameGlow)"/>' +
          '<path d="M' + x + ' ' + (top - 30) + ' C' + (x + 7) + ' ' + (top - 20) + ' ' + (x + 6) + ' ' + (top - 9) + ' ' + x + ' ' + (top - 6) + ' C' + (x - 6) + ' ' + (top - 9) + ' ' + (x - 7) + ' ' + (top - 20) + ' ' + x + ' ' + (top - 30) + 'Z" fill="url(#flameG)"/>' +
        '</g></g>';
    }).join("");
  }

  // Cake in a 300 × 330 box
  function cake() {
    var hearts = [[92, 150], [130, 140], [176, 146], [210, 158], [108, 180], [150, 172], [194, 186],
                  [86, 208], [128, 206], [170, 212], [214, 214], [148, 232], [104, 236], [190, 238]];
    var h = hearts.map(function (p, i) {
      var r = (i % 3 - 1) * 12;
      return '<use href="#heart" x="' + (p[0] - 5) + '" y="' + (p[1] - 4) + '" width="10" height="9" fill="#9b2137" transform="rotate(' + r + ' ' + p[0] + ' ' + p[1] + ')"/>';
    }).join("");

    var scallop = "";
    for (var i = 0; i <= 26; i++) {
      var a = Math.PI * (i / 26);
      scallop += '<circle cx="' + (150 + Math.cos(a) * 138).toFixed(1) + '" cy="' + (262 + Math.sin(a) * 30).toFixed(1) + '" r="9" fill="#f2bcc4"/>';
    }

    return '' +
      // stand
      '<ellipse cx="150" cy="318" rx="66" ry="11" fill="#e8a3ad"/>' +
      '<path d="M128 266 C132 296 112 306 98 316 L202 316 C188 306 168 296 172 266 Z" fill="url(#standG)"/>' +
      '<path d="M141 270 C141 292 132 304 124 312" stroke="#fbe3e6" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>' +
      scallop +
      '<ellipse cx="150" cy="260" rx="140" ry="30" fill="#f6d2d7" stroke="#eab2bb" stroke-width="1.5"/>' +
      '<ellipse cx="150" cy="256" rx="118" ry="21" fill="#f9dfe2"/>' +
      // cake body
      '<path d="M70 118 L70 246 A80 18 0 0 0 230 246 L230 118 Z" fill="url(#cakeBody)"/>' +
      h +
      // top
      '<ellipse cx="150" cy="118" rx="80" ry="20" fill="#f0a6b1"/>' +
      '<ellipse cx="150" cy="116" rx="62" ry="13" fill="#f6bcc5"/>' +
      ring(150, 118, 80, 20, 18, false, 0.95) +
      candles() +
      ring(150, 118, 80, 20, 18, true, 1) +
      ring(150, 246, 82, 18, 16, true, 1.05) +
      // pink bows on the cake
      '<use href="#bow" x="38" y="96" width="54" height="46" style="--bow:#f3aab5;--bow-dark:#d98a98;--bow-hi:#fbd3d9" transform="rotate(-28 65 119)"/>' +
      '<use href="#bow" x="206" y="102" width="54" height="46" style="--bow:#f3aab5;--bow-dark:#d98a98;--bow-hi:#fbd3d9" transform="rotate(26 233 125)"/>' +
      '<use href="#bow" x="122" y="156" width="56" height="48" style="--bow:#f3aab5;--bow-dark:#d98a98;--bow-hi:#fbd3d9"/>';
  }

  window.Art = { DEFS: DEFS, FRAME: FRAME, HEART: HEART, cake: cake };
})();
