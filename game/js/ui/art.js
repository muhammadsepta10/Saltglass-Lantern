// All the art in the game, drawn here as SVG strings: enemy silhouettes, the lantern keeper,
// card illustrations, icons, and the sea backdrops. No image files, no web fonts.
// Palette: deep navy water, sea-glass teal, pale foam, amber lantern light, coral for danger.
(function () {
  var C = { navy: '#0a1a2f', deep: '#10324f', mid: '#16385c', teal: '#2f9c91', glass: '#5ec9b8', foam: '#b5eee0',
    amber: '#ffb84a', amberDark: '#d98a1f', amber3: '#ffe0a1', coral: '#e8685c', coralDark: '#8d2f33', lilac: '#9a8ce6', bone: '#d9e6e8', ink: '#06101f' };

  function svg(viewBox, body) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + viewBox + '" preserveAspectRatio="xMidYMid meet">' + body + '</svg>';
  }

  /** A pair of glowing eyes. */
  function eyes(x1, x2, y, r, color) {
    var c = color || C.amber;
    return '<circle cx="' + x1 + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/><circle cx="' + x2 + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>' +
      '<circle cx="' + x1 + '" cy="' + y + '" r="' + (r * 2) + '" fill="' + c + '" opacity="0.18"/><circle cx="' + x2 + '" cy="' + y + '" r="' + (r * 2) + '" fill="' + c + '" opacity="0.18"/>';
  }

  // ---------------------------------------------------------------- enemies (220 x 190)
  var ENEMY = {
    crab: function () {
      return svg('0 0 220 190',
        '<g stroke="' + C.coralDark + '" stroke-width="7" stroke-linecap="round" fill="none">' +
        '<path d="M52 120 L24 138 L16 162"/><path d="M60 132 L38 156 L36 178"/><path d="M168 120 L196 138 L204 162"/><path d="M160 132 L182 156 L184 178"/></g>' +
        '<path d="M44 96 C20 78 22 40 46 38 C60 38 62 54 56 62 C70 66 74 80 66 94 Z" fill="' + C.coral + '"/>' +
        '<path d="M176 96 C200 78 198 40 174 38 C160 38 158 54 164 62 C150 66 146 80 154 94 Z" fill="' + C.coral + '"/>' +
        '<ellipse cx="110" cy="112" rx="66" ry="44" fill="' + C.teal + '"/><ellipse cx="110" cy="104" rx="56" ry="32" fill="' + C.glass + '" opacity="0.35"/>' +
        '<g fill="' + C.foam + '" opacity="0.8"><circle cx="82" cy="98" r="5"/><circle cx="138" cy="94" r="4"/><circle cx="116" cy="124" r="5"/><circle cx="92" cy="128" r="3.5"/></g>' +
        '<path d="M94 76 L90 52 M126 76 L130 52" stroke="' + C.deep + '" stroke-width="5"/>' + eyes(90, 130, 48, 7));
    },
    gull: function () {
      return svg('0 0 220 190',
        '<path d="M110 96 C70 60 24 62 6 84 C30 78 52 90 66 112 C84 108 98 104 110 96 Z" fill="' + C.bone + '"/>' +
        '<path d="M110 96 C150 60 196 62 214 84 C190 78 168 90 154 112 C136 108 122 104 110 96 Z" fill="' + C.bone + '"/>' +
        '<path d="M6 84 C30 78 52 90 66 112 L58 118 C46 100 26 92 6 84 Z M214 84 C190 78 168 90 154 112 L162 118 C174 100 194 92 214 84 Z" fill="' + C.deep + '" opacity="0.55"/>' +
        '<ellipse cx="110" cy="116" rx="30" ry="40" fill="' + C.bone + '"/><ellipse cx="110" cy="132" rx="22" ry="24" fill="' + C.foam + '" opacity="0.7"/>' +
        '<circle cx="110" cy="70" r="22" fill="' + C.bone + '"/><path d="M110 70 L136 78 L112 88 Z" fill="' + C.amber + '"/>' + eyes(102, 118, 64, 3.6, C.coral) +
        '<path d="M96 154 L90 176 M124 154 L130 176" stroke="' + C.amberDark + '" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M148 150 L186 166 L182 176 L142 164 Z" fill="#6b4a2c"/><path d="M158 154 L162 170" stroke="#3a2a1a" stroke-width="2"/>');
    },
    kelp: function () {
      return svg('0 0 220 190',
        '<g fill="#1c7a5c"><path d="M70 186 C40 130 90 100 56 20 C100 70 80 120 98 186 Z"/><path d="M96 186 C80 120 120 90 100 12 C140 70 118 124 124 186 Z"/>' +
        '<path d="M126 186 C122 124 170 100 150 18 C196 74 148 130 158 186 Z"/><path d="M150 186 C170 140 200 120 206 74 C210 130 180 150 178 186 Z"/></g>' +
        '<g fill="#2fae82" opacity="0.7"><path d="M84 186 C60 140 100 110 80 50 C112 90 100 130 108 186 Z"/><path d="M136 186 C140 140 176 120 170 60 C190 100 160 140 168 186 Z"/></g>' +
        '<ellipse cx="112" cy="124" rx="34" ry="30" fill="#0f4a3a"/>' + eyes(100, 124, 120, 6, C.amber) + '<path d="M98 140 Q112 150 126 140" stroke="' + C.amber + '" stroke-width="3" fill="none"/>');
    },
    hound: function () {
      return svg('0 0 220 190',
        '<path d="M30 150 L26 90 L40 74 L60 80 L78 62 L100 58 L120 66 L170 70 L196 96 L198 150 L184 150 L178 124 L150 126 L146 150 L130 150 L124 128 L84 128 L78 150 L62 150 L58 124 L44 150 Z" fill="#4c4a58"/>' +
        '<path d="M26 90 L12 74 L34 80 Z M56 62 L58 40 L72 62 Z" fill="#4c4a58"/><path d="M120 66 L126 46 L138 68 Z M150 70 L158 52 L166 74 Z" fill="#6a6878"/>' +
        '<path d="M26 112 L10 120 L18 128 L32 124 Z" fill="#2b2a35"/><path d="M14 122 L18 134 L24 124 Z M24 124 L28 134 L32 124 Z" fill="' + C.bone + '"/>' + eyes(48, 66, 92, 4.6) +
        '<g fill="' + C.glass + '" opacity="0.55"><circle cx="110" cy="100" r="6"/><circle cx="146" cy="104" r="5"/><circle cx="128" cy="86" r="4"/><circle cx="168" cy="116" r="4"/></g>' +
        '<path d="M70 150 Q60 172 78 178 M180 150 Q196 170 176 178" stroke="#4c4a58" stroke-width="6" fill="none" stroke-linecap="round"/>');
    },
    siren: function () {
      return svg('0 0 220 190',
        '<path d="M110 186 C60 170 40 120 56 70 C70 30 150 30 164 70 C180 120 160 170 110 186 Z" fill="' + C.lilac + '" opacity="0.9"/>' +
        '<path d="M56 70 C30 60 20 30 30 10 C46 30 60 40 72 44 Z M164 70 C190 60 200 30 190 10 C174 30 160 40 148 44 Z" fill="' + C.teal + '"/>' +
        '<path d="M110 30 L96 4 L110 14 L124 4 Z" fill="' + C.glass + '"/>' +
        '<g fill="' + C.foam + '" opacity="0.5"><path d="M70 110 q10 -14 20 0 q10 14 20 0 q10 -14 20 0 q10 14 20 0 q-10 40 -40 40 q-30 0 -40 -40 Z"/></g>' +
        '<ellipse cx="110" cy="92" rx="24" ry="30" fill="' + C.ink + '"/><ellipse cx="110" cy="100" rx="13" ry="18" fill="#3b1830"/>' + eyes(88, 132, 62, 6, C.foam) +
        '<g fill="none" stroke="' + C.glass + '" stroke-width="3" opacity="0.7"><path d="M170 100 q14 -18 0 -36"/><path d="M182 108 q22 -26 0 -52"/><path d="M50 100 q-14 -18 0 -36"/><path d="M38 108 q-22 -26 0 -52"/></g>');
    },
    lamp: function () {
      return svg('0 0 220 190',
        '<path d="M110 22 C108 40 96 40 96 58" stroke="' + C.deep + '" stroke-width="5" fill="none"/>' +
        '<circle cx="96" cy="62" r="40" fill="' + C.amber + '" opacity="0.18"/><circle cx="96" cy="62" r="20" fill="' + C.amber + '" opacity="0.4"/><circle cx="96" cy="62" r="10" fill="' + C.amber3 + '"/>' +
        '<path d="M34 120 C34 84 80 80 128 90 C168 98 196 112 208 124 C196 142 168 152 128 152 C80 160 34 156 34 120 Z" fill="#2a5f86"/>' +
        '<path d="M208 124 L196 100 L178 112 Z M208 124 L198 150 L180 138 Z" fill="#21486a"/><path d="M60 100 C80 92 100 94 118 100" stroke="' + C.glass + '" stroke-width="4" fill="none" opacity="0.6"/>' +
        '<path d="M34 122 L52 118 L58 130 L66 118 L74 132 L82 120 L90 134 L96 124" stroke="' + C.bone + '" stroke-width="3" fill="' + C.bone + '" stroke-linejoin="round"/>' +
        '<circle cx="62" cy="106" r="11" fill="' + C.foam + '"/><circle cx="62" cy="106" r="5" fill="' + C.ink + '"/>');
    },
    brute: function () {
      return svg('0 0 220 190',
        '<path d="M28 186 L24 112 C20 70 60 48 110 48 C160 48 200 70 196 112 L192 186 Z" fill="#5a6f80"/>' +
        '<path d="M16 120 C0 104 6 76 30 80 L40 126 Z M204 120 C220 104 214 76 190 80 L180 126 Z" fill="#475b6c"/>' +
        '<g fill="' + C.foam + '" opacity="0.85"><circle cx="58" cy="90" r="9"/><circle cx="82" cy="70" r="7"/><circle cx="150" cy="76" r="9"/><circle cx="176" cy="104" r="7"/><circle cx="44" cy="136" r="8"/><circle cx="170" cy="150" r="9"/><circle cx="68" cy="164" r="7"/><circle cx="124" cy="166" r="8"/></g>' +
        '<g fill="#2e3f4d"><circle cx="58" cy="90" r="4"/><circle cx="150" cy="76" r="4"/><circle cx="170" cy="150" r="4"/><circle cx="44" cy="136" r="3.5"/></g>' +
        '<path d="M70 108 L96 100 M150 108 L124 100" stroke="' + C.ink + '" stroke-width="7" stroke-linecap="round"/>' + eyes(88, 132, 116, 7, C.coral) +
        '<path d="M84 150 L100 142 L110 152 L120 142 L136 150" stroke="' + C.bone + '" stroke-width="4" fill="none" stroke-linejoin="round"/>');
    },
    warden: function () {
      return svg('0 0 220 190',
        '<path d="M184 18 L184 180" stroke="#7b8c93" stroke-width="7"/><path d="M168 30 Q184 -4 200 30 M168 38 L200 38" stroke="#7b8c93" stroke-width="6" fill="none"/>' +
        '<path d="M50 186 L56 96 C56 64 164 64 164 96 L170 186 Z" fill="#26485f"/>' +
        '<path d="M26 112 C26 80 70 76 76 100 L70 130 L34 130 Z M194 112 C194 80 150 76 144 100 L150 130 L186 130 Z" fill="#5d7684"/>' +
        '<path d="M110 22 C78 22 70 52 74 82 L146 82 C150 52 142 22 110 22 Z" fill="#6c8794"/><path d="M110 22 L110 60" stroke="' + C.deep + '" stroke-width="5"/>' +
        '<path d="M78 56 L142 56 L140 78 L80 78 Z" fill="' + C.ink + '"/>' + eyes(98, 122, 67, 5, C.glass) +
        '<g fill="' + C.glass + '" opacity="0.5"><circle cx="88" cy="134" r="5"/><circle cx="130" cy="150" r="4"/><circle cx="108" cy="168" r="5"/></g><path d="M64 100 L156 100" stroke="#8da6b0" stroke-width="5"/>');
    },
    matriarch: function () {
      return svg('0 0 220 190',
        '<g fill="' + C.coral + '"><path d="M110 120 L96 54 L82 20 L96 20 L106 52 L116 8 L128 8 L124 54 L140 30 L152 36 L130 80 Z"/>' +
        '<path d="M80 128 L36 82 L28 46 L42 44 L56 76 L74 54 L84 62 L70 94 Z"/><path d="M146 128 L190 76 L200 40 L186 40 L172 68 L156 50 L146 58 L158 92 Z"/></g>' +
        '<g fill="#ff9a8f" opacity="0.65"><path d="M106 52 L116 8 L120 8 L112 56 Z"/><path d="M56 76 L42 44 L46 44 L60 72 Z"/></g>' +
        '<path d="M44 186 C40 130 70 106 110 106 C150 106 180 130 176 186 Z" fill="#9c3f48"/><ellipse cx="110" cy="136" rx="34" ry="30" fill="#2d1d28"/>' + eyes(98, 122, 130, 6, C.amber) +
        '<g fill="' + C.foam + '"><circle cx="64" cy="156" r="5"/><circle cx="154" cy="162" r="6"/><circle cx="110" cy="172" r="4"/></g>');
    },
    bellringer: function () {
      return svg('0 0 220 190',
        '<path d="M110 10 L110 34" stroke="#8da6b0" stroke-width="6"/><circle cx="110" cy="10" r="8" fill="#8da6b0"/>' +
        '<path d="M110 26 C60 26 52 96 36 150 L184 150 C168 96 160 26 110 26 Z" fill="#8fb1b8" opacity="0.92"/>' +
        '<path d="M110 26 C84 30 76 70 66 150 L84 150 C92 90 96 50 110 26 Z" fill="#c1dce0" opacity="0.7"/>' +
        '<path d="M30 150 L190 150 L184 164 L170 154 L156 172 L140 156 L124 176 L110 158 L96 176 L80 156 L64 172 L50 154 L36 164 Z" fill="#8fb1b8" opacity="0.92"/>' +
        '<ellipse cx="86" cy="92" rx="11" ry="15" fill="' + C.ink + '"/><ellipse cx="134" cy="92" rx="11" ry="15" fill="' + C.ink + '"/>' + eyes(86, 134, 94, 4, C.glass) +
        '<ellipse cx="110" cy="124" rx="16" ry="10" fill="' + C.ink + '"/><circle cx="110" cy="176" r="9" fill="#6c8794"/>');
    },
    undertow: function () {
      return svg('0 0 220 190',
        '<g fill="none" stroke-linecap="round">' +
        '<ellipse cx="110" cy="100" rx="104" ry="80" stroke="' + C.deep + '" stroke-width="10"/><ellipse cx="110" cy="100" rx="86" ry="64" stroke="' + C.mid + '" stroke-width="10"/>' +
        '<ellipse cx="110" cy="100" rx="66" ry="48" stroke="' + C.teal + '" stroke-width="8" opacity="0.8"/><ellipse cx="110" cy="100" rx="46" ry="32" stroke="' + C.glass + '" stroke-width="6" opacity="0.8"/></g>' +
        '<path d="M110 100 m-30 0 a30 22 0 1 1 30 22 a14 10 0 1 0 -14 -10" stroke="' + C.foam + '" stroke-width="4" fill="none" opacity="0.8"/>' +
        '<ellipse cx="110" cy="100" rx="30" ry="22" fill="' + C.ink + '"/><circle cx="110" cy="100" r="15" fill="' + C.amber + '"/><circle cx="110" cy="100" r="7" fill="' + C.ink + '"/><circle cx="110" cy="100" r="40" fill="' + C.amber + '" opacity="0.14"/>' +
        '<g fill="' + C.glass + '" opacity="0.85"><path d="M14 40 q-10 30 12 44 l8 -6 q-14 -14 -4 -34 Z"/><path d="M206 40 q10 30 -12 44 l-8 -6 q14 -14 4 -34 Z"/><path d="M30 164 q30 -4 40 -26 l6 8 q-14 30 -42 30 Z"/><path d="M190 164 q-30 -4 -40 -26 l-6 8 q14 30 42 30 Z"/></g>');
    }
  };
  // ---------------------------------------------------------------- the keeper (260 x 330)
  function keeper() {
    return svg('-10 0 300 330',
      '<ellipse cx="120" cy="316" rx="80" ry="12" fill="#000" opacity="0.35"/>' +
      '<path d="M60 316 L76 168 C80 130 160 130 164 168 L184 316 Z" fill="#17496a"/><path d="M74 316 L88 190 L100 316 Z M140 316 L150 190 L168 316 Z" fill="#0d2d46"/>' +
      '<path d="M86 160 C86 110 154 110 154 160 L146 176 L94 176 Z" fill="#1d5f7e"/>' +
      '<ellipse cx="120" cy="124" rx="34" ry="38" fill="#12384f"/><path d="M82 128 C82 78 158 78 158 128 C150 100 90 100 82 128 Z" fill="#1d5f7e"/>' +
      '<ellipse cx="120" cy="132" rx="22" ry="24" fill="#3a2a1e" opacity="0.9"/>' + eyes(111, 129, 132, 3.4, C.amber) +
      '<path d="M156 176 L204 188" stroke="#17496a" stroke-width="16" stroke-linecap="round"/>' +
      '<path d="M206 118 L206 322" stroke="#7a5a34" stroke-width="7" stroke-linecap="round"/>' +
      '<circle cx="206" cy="214" r="64" fill="' + C.amber + '" opacity="0.10"/><circle cx="206" cy="214" r="38" fill="' + C.amber + '" opacity="0.16"/>' +
      '<path d="M190 188 L222 188 L226 230 L186 230 Z" fill="#3a2a1e"/><path d="M194 194 L218 194 L220 226 L192 226 Z" fill="' + C.amber + '"/><path d="M200 200 L212 200 L210 220 L202 220 Z" fill="' + C.amber3 + '"/>' +
      '<path d="M192 188 Q206 168 220 188" stroke="#7a5a34" stroke-width="5" fill="none"/><path d="M186 230 L226 230 L222 238 L190 238 Z" fill="#7a5a34"/>');
  }

  // ---------------------------------------------------------------- card art (174 x 104)
  var MOTIF = {
    wave: function (c) { return '<path d="M20 70 q14 -34 36 -10 q14 -34 36 -10 q14 -34 36 -10 q14 -20 26 0" stroke="' + c + '" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M20 88 q20 -16 40 0 t40 0 t40 0" stroke="' + c + '" stroke-width="4" fill="none" opacity="0.5"/>'; },
    hook: function (c) { return '<path d="M96 14 L96 62 C96 90 56 92 56 66 M50 60 L60 72 L68 58" stroke="' + c + '" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="96" cy="12" r="6" fill="' + c + '"/>'; },
    shell: function (c) { return '<path d="M87 88 C40 86 36 36 87 18 C138 36 134 86 87 88 Z" fill="none" stroke="' + c + '" stroke-width="6"/><path d="M87 88 L87 20 M87 88 L58 34 M87 88 L116 34 M87 88 L44 56 M87 88 L130 56" stroke="' + c + '" stroke-width="3" opacity="0.7"/>'; },
    drop: function (c) { return '<path d="M87 14 C60 48 52 62 62 76 C72 92 102 92 112 76 C122 62 114 48 87 14 Z" fill="' + c + '" opacity="0.85"/><path d="M130 52 C122 66 122 72 130 78 C138 72 138 66 130 52 Z M40 56 C34 66 34 70 40 74 C46 70 46 66 40 56 Z" fill="' + c + '" opacity="0.5"/>'; },
    lantern: function (c) { return '<circle cx="87" cy="54" r="40" fill="' + c + '" opacity="0.15"/><path d="M72 30 L102 30 L106 80 L68 80 Z" fill="none" stroke="' + c + '" stroke-width="5"/><path d="M76 40 L98 40 L100 72 L74 72 Z" fill="' + c + '" opacity="0.8"/><path d="M76 30 Q87 8 98 30 M66 80 L108 80" stroke="' + c + '" stroke-width="5" fill="none"/>'; },
    anchor: function (c) { return '<circle cx="87" cy="22" r="8" fill="none" stroke="' + c + '" stroke-width="5"/><path d="M87 30 L87 88 M66 44 L108 44 M42 64 C46 92 128 92 132 64 M42 64 L36 76 M132 64 L138 76" stroke="' + c + '" stroke-width="6" fill="none" stroke-linecap="round"/>'; },
    pearl: function (c) { return '<circle cx="87" cy="54" r="30" fill="' + c + '" opacity="0.85"/><circle cx="77" cy="44" r="9" fill="#fff" opacity="0.7"/><path d="M40 90 Q87 70 134 90" stroke="' + c + '" stroke-width="5" fill="none" opacity="0.7"/>'; },
    fish: function (c) { return '<path d="M30 54 C54 20 100 20 126 54 C100 88 54 88 30 54 Z" fill="' + c + '" opacity="0.85"/><path d="M126 54 L152 30 L152 78 Z" fill="' + c + '"/><circle cx="52" cy="48" r="5" fill="#06101f"/>'; },
    bell: function (c) { return '<path d="M87 12 C54 14 52 60 38 84 L136 84 C122 60 120 14 87 12 Z" fill="' + c + '" opacity="0.85"/><circle cx="87" cy="92" r="7" fill="' + c + '"/>'; },
    moon: function (c) { return '<path d="M104 14 C60 18 44 66 70 88 C94 100 126 84 132 54 C112 76 78 64 82 40 C84 28 94 18 104 14 Z" fill="' + c + '" opacity="0.9"/><circle cx="132" cy="22" r="3" fill="' + c + '"/><circle cx="144" cy="46" r="2" fill="' + c + '"/>'; },
    flame: function (c) { return '<path d="M87 10 C100 36 124 50 116 78 C112 94 62 94 58 76 C54 56 76 50 78 36 C82 44 90 40 87 10 Z" fill="' + c + '" opacity="0.9"/><path d="M87 54 C94 66 102 70 98 82 C94 92 78 90 76 80 C74 70 84 66 87 54 Z" fill="#fff" opacity="0.5"/>'; },
    spiral: function (c) { return '<path d="M87 52 m0 0 a6 6 0 1 1 6 6 a14 14 0 1 1 -14 -14 a24 24 0 1 1 24 24 a34 34 0 1 1 -34 -34" stroke="' + c + '" stroke-width="5" fill="none" stroke-linecap="round"/>'; },
    claw: function (c) { return '<path d="M44 18 L84 90 M78 14 L118 86 M112 10 L152 82" stroke="' + c + '" stroke-width="9" stroke-linecap="round"/><path d="M52 14 L90 82 M86 10 L124 78" stroke="#fff" stroke-width="2" opacity="0.4"/>'; },
    shield: function (c) { return '<path d="M87 10 L132 26 C132 66 114 86 87 96 C60 86 42 66 42 26 Z" fill="' + c + '" opacity="0.8"/><path d="M87 20 L87 88 M52 40 L122 40" stroke="#06101f" stroke-width="3" opacity="0.45"/>'; },
    star: function (c) { return '<path d="M87 12 L98 42 L130 44 L105 64 L113 94 L87 77 L61 94 L69 64 L44 44 L76 42 Z" fill="' + c + '" opacity="0.9"/>'; },
    cross: function (c) { return '<path d="M52 24 L122 84 M122 24 L52 84" stroke="' + c + '" stroke-width="9" stroke-linecap="round"/><circle cx="87" cy="54" r="12" fill="' + c + '"/>'; }
  };

  var CARD_MOTIF = {
    brine_jab: 'claw', barnacle_cut: 'shell', hook_haul: 'hook', wave_crest: 'wave', spray_volley: 'drop', reef_rake: 'claw',
    ebb_slash: 'moon', undertow_drag: 'spiral', rip_current: 'wave', salt_flurry: 'star', tidal_crush: 'bell', lantern_lance: 'lantern',
    sea_wall: 'shield', spindrift: 'drop', tide_cloak: 'wave', coral_brace: 'shell', ebb_shelter: 'moon', salt_mirror: 'pearl',
    keepers_vigil: 'lantern', pearl_aegis: 'pearl', phosphor_bloom: 'star', fathom_cast: 'fish', spare_oil: 'drop', lamp_trim: 'flame',
    drowned_chant: 'bell', tidebind: 'anchor', moon_pull: 'moon', slack_water: 'wave', crest_the_deep: 'spiral', steady_flame: 'flame',
    salt_rain: 'drop', moonwell: 'moon', silt: 'cross'
  };

  var KIND_COLOR = { strike: '#ff8a7c', guard: '#7de0cf', rite: '#b9aeff', status: '#8d99a1' };

  /** Illustration for a card: motif on a sea-glass gradient. */
  function cardArt(id) {
    var def = SG.CARDS[id];
    var color = KIND_COLOR[def.kind];
    var motif = MOTIF[CARD_MOTIF[id] || 'wave'](color);
    var gid = 'g' + id;
    return svg('0 0 174 104',
      '<defs><radialGradient id="' + gid + '" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#245a80"/><stop offset="1" stop-color="#0a1a2f"/></radialGradient></defs>' +
      '<rect width="174" height="104" fill="url(#' + gid + ')"/><g opacity="0.25" fill="' + color + '"><circle cx="20" cy="20" r="2"/><circle cx="150" cy="30" r="3"/><circle cx="36" cy="90" r="2"/><circle cx="140" cy="84" r="2"/></g>' + motif);
  }

  // ---------------------------------------------------------------- icons (32 x 32)
  var ICON = {
    attack: function (c) { return '<path d="M6 26 L22 10 M22 10 L26 6 L26 12 Z M10 26 L6 22 M8 18 L14 24" stroke="' + c + '" stroke-width="3.2" fill="' + c + '" stroke-linecap="round" stroke-linejoin="round"/>'; },
    block: function (c) { return '<path d="M16 3 L27 7 C27 18 23 25 16 29 C9 25 5 18 5 7 Z" fill="' + c + '" opacity="0.9"/>'; },
    debuff: function (c) { return '<path d="M16 4 C8 14 6 18 9 23 C12 28 20 28 23 23 C26 18 24 14 16 4 Z" fill="' + c + '"/><circle cx="12.5" cy="20" r="1.8" fill="#06101f"/><circle cx="19.5" cy="20" r="1.8" fill="#06101f"/>'; },
    buff: function (c) { return '<path d="M16 4 L26 16 L19 16 L19 28 L13 28 L13 16 L6 16 Z" fill="' + c + '"/>'; },
    heart: function (c) { return '<path d="M16 28 C3 18 4 6 12 6 C14 6 16 8 16 10 C16 8 18 6 20 6 C28 6 29 18 16 28 Z" fill="' + c + '"/>'; },
    coin: function (c) { return '<circle cx="16" cy="16" r="12" fill="' + c + '" stroke="#8a5a10" stroke-width="2"/><path d="M16 9 L16 23 M12 13 Q16 9 20 13 M12 19 Q16 23 20 19" stroke="#8a5a10" stroke-width="2" fill="none"/>'; },
    oil: function (c) { return '<path d="M12 4 L20 4 L20 9 C26 12 27 20 24 26 L8 26 C5 20 6 12 12 9 Z" fill="' + c + '"/><rect x="11" y="2" width="10" height="4" rx="1" fill="#7a5a34"/>'; },
    wave: function (c) { return '<path d="M3 20 q4 -10 8 -2 q4 -10 8 -2 q4 -10 8 -2 M3 27 q5 -6 10 0 t10 0" stroke="' + c + '" stroke-width="3" fill="none" stroke-linecap="round"/>'; },
    fight: function (c) { return '<path d="M5 27 L22 10 M27 27 L10 10 M22 10 L27 5 L27 11 Z M10 10 L5 5 L5 11 Z" stroke="' + c + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="' + c + '"/>'; },
    elite: function (c) { return '<path d="M16 3 C7 3 5 12 9 17 L9 23 L23 23 L23 17 C27 12 25 3 16 3 Z" fill="' + c + '"/><circle cx="12" cy="13" r="2.6" fill="#06101f"/><circle cx="20" cy="13" r="2.6" fill="#06101f"/><path d="M12 28 L12 24 M16 28 L16 24 M20 28 L20 24" stroke="' + c + '" stroke-width="2.5"/>'; },
    rest: function (c) { return '<path d="M13 28 L14 12 L18 12 L19 28 Z" fill="' + c + '"/><path d="M12 12 L20 12 L19 7 L13 7 Z" fill="' + c + '"/><path d="M15 3 L17 3 L17 7 L15 7 Z" fill="#ffe0a1"/><path d="M3 10 L11 12 M29 10 L21 12" stroke="#ffe0a1" stroke-width="2.5" stroke-linecap="round"/>'; },
    market: function (c) { return '<path d="M3 13 L6 5 L26 5 L29 13 Z" fill="' + c + '"/><path d="M3 13 q3.2 5 6.4 0 q3.2 5 6.4 0 q3.2 5 6.4 0 q3.2 5 6.4 0" fill="' + c + '" opacity="0.8"/><rect x="6" y="17" width="3" height="11" fill="' + c + '"/><rect x="23" y="17" width="3" height="11" fill="' + c + '"/><rect x="5" y="22" width="22" height="4" fill="' + c + '" opacity="0.7"/>'; },
    bottle: function (c) { return '<path d="M13 3 L19 3 L19 9 C26 12 26 20 24 28 L8 28 C6 20 6 12 13 9 Z" fill="' + c + '" opacity="0.9"/><rect x="12" y="1" width="8" height="4" rx="1" fill="#a98450"/><path d="M11 18 Q16 14 21 18" stroke="#06101f" stroke-width="2" fill="none" opacity="0.5"/>'; },
    treasure: function (c) { return '<path d="M4 14 C4 6 28 6 28 14 Z" fill="' + c + '"/><rect x="4" y="14" width="24" height="13" rx="2" fill="' + c + '" opacity="0.8"/><rect x="14" y="13" width="4" height="7" fill="#06101f" opacity="0.6"/>'; },
    boss: function (c) { return '<circle cx="16" cy="16" r="13" fill="none" stroke="' + c + '" stroke-width="3"/><circle cx="16" cy="16" r="8" fill="none" stroke="' + c + '" stroke-width="3"/><circle cx="16" cy="16" r="3.5" fill="' + c + '"/>'; },
    keepsake: function (c) { return '<path d="M16 3 L20 12 L29 13 L22 19 L24 28 L16 23 L8 28 L10 19 L3 13 L12 12 Z" fill="' + c + '"/>'; },
    sound: function (c) { return '<path d="M4 12 L10 12 L18 5 L18 27 L10 20 L4 20 Z" fill="' + c + '"/><path d="M22 10 q5 6 0 12 M25 6 q8 10 0 20" stroke="' + c + '" stroke-width="2.5" fill="none" stroke-linecap="round"/>'; },
    mute: function (c) { return '<path d="M4 12 L10 12 L18 5 L18 27 L10 20 L4 20 Z" fill="' + c + '"/><path d="M22 11 L30 21 M30 11 L22 21" stroke="' + c + '" stroke-width="2.5" stroke-linecap="round"/>'; }
  };

  var KEEPSAKE_ICON = { keepers_wick: 'rest', cracked_sextant: 'wave', salt_lantern: 'oil', pearl_thimble: 'block', kelp_satchel: 'market',
    brass_barnacle: 'debuff', mended_sail: 'heart', glass_float: 'bottle', ember_shell: 'attack', anchor_charm: 'keepsake' };

  /** A 32x32 icon in a colour. */
  function icon(name, color) {
    return svg('0 0 32 32', ICON[name](color || '#ffffff'));
  }

  /** Icon of a map room type with its colour. */
  var ROOM = {
    fight: { icon: 'fight', color: '#ff8a7c', label: 'Fight' }, elite: { icon: 'elite', color: '#ffb84a', label: 'Elite' },
    rest: { icon: 'rest', color: '#ffe0a1', label: 'Lighthouse' }, market: { icon: 'market', color: '#7de0cf', label: 'Market' },
    bottle: { icon: 'bottle', color: '#9ad7ff', label: 'Bottle' }, treasure: { icon: 'treasure', color: '#ffd45a', label: 'Treasure' },
    boss: { icon: 'boss', color: '#ff6b5f', label: 'Boss' }
  };

  // ---------------------------------------------------------------- backdrops
  /** The combat sea: moon, far islands, layered waves. Drawn once behind the fight. */
  function seaBackdrop() {
    return svg('0 0 1600 560',
      '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#08162a"/><stop offset="0.7" stop-color="#17406b"/><stop offset="1" stop-color="#1d5f7e"/></linearGradient></defs>' +
      '<rect width="1600" height="560" fill="url(#sky)"/>' +
      '<circle cx="1180" cy="90" r="46" fill="#ffe9b8" opacity="0.92"/><circle cx="1180" cy="90" r="90" fill="#ffe9b8" opacity="0.08"/>' +
      '<g fill="#0c2740"><path d="M0 360 L120 320 L200 350 L300 300 L420 350 L520 340 L520 420 L0 420 Z"/><path d="M900 380 L1020 330 L1100 360 L1200 320 L1340 366 L1460 340 L1600 372 L1600 440 L900 440 Z"/></g>' +
      '<g transform="translate(-470,0)"><path d="M1010 330 L1018 262 L1030 262 L1038 330 Z" fill="#0c2740"/><path d="M1012 262 L1036 262 L1030 250 L1018 250 Z" fill="#0c2740"/><circle cx="1024" cy="256" r="5" fill="#ffb84a"/><path d="M1024 256 L1180 230 L1180 282 Z" fill="#ffb84a" opacity="0.09"/></g>' +
      '<path d="M0 430 q100 -22 200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 L1600 560 L0 560 Z" fill="#1d6f86" opacity="0.5"/>' +
      '<path d="M0 470 q120 -26 240 0 t240 0 t240 0 t240 0 t240 0 t240 0 t240 0 L1600 560 L0 560 Z" fill="#14506e" opacity="0.7"/>' +
      '<path d="M0 516 q150 -24 300 0 t300 0 t300 0 t300 0 t300 0 t300 0 L1600 560 L0 560 Z" fill="#0f3856"/>');
  }

  /** Title and lighthouse scene. */
  function titleScene() {
    return svg('0 0 1600 360',
      '<path d="M0 300 q100 -26 200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 L1600 360 L0 360 Z" fill="#14506e" opacity="0.8"/>' +
      '<path d="M0 330 q120 -22 240 0 t240 0 t240 0 t240 0 t240 0 t240 0 t240 0 L1600 360 L0 360 Z" fill="#0f3856"/>' +
      '<path d="M730 330 L760 130 L840 130 L870 330 Z" fill="#cfe7ea"/><path d="M742 270 L858 270 M750 210 L850 210 M756 170 L844 170" stroke="#e8685c" stroke-width="20" opacity="0.9"/>' +
      '<path d="M752 130 L848 130 L840 96 L760 96 Z" fill="#16385c"/><rect x="772" y="96" width="56" height="34" fill="#ffb84a"/><path d="M776 90 L800 60 L824 90 Z" fill="#16385c"/>' +
      '<path d="M800 112 L1500 40 L1500 190 Z" fill="#ffb84a" opacity="0.1"/><path d="M800 112 L100 40 L100 190 Z" fill="#ffb84a" opacity="0.07"/><circle cx="800" cy="112" r="70" fill="#ffb84a" opacity="0.2"/>' +
      '<path d="M680 330 q60 -30 120 -26 q60 -4 120 26 Z" fill="#0b2338"/>');
  }

  SG.Art = { enemy: function (key) { return (ENEMY[key] || ENEMY.crab)(); }, keeper: keeper, cardArt: cardArt, icon: icon, room: ROOM,
    keepsakeIcon: function (id) { return icon(KEEPSAKE_ICON[id] || 'keepsake', '#ffb84a'); }, seaBackdrop: seaBackdrop, titleScene: titleScene, colors: C };
})();
