import { randomFor } from "./artworkSeed.mjs";

// Original silhouettes, enamel colours and pictograms. No reference crests or fonts.
const outlines = [
  "M128 9L233 44V112Q233 198 128 247Q23 198 23 112V44Z",
  "M128 9A119 119 0 1 1 128 247A119 119 0 1 1 128 9Z",
  "M25 22H231V146Q231 211 128 245Q25 211 25 146Z",
  "M128 8L235 68V188L128 248L21 188V68Z",
  "M128 9Q184 9 234 55L224 169L128 246L32 169L22 55Q72 9 128 9Z",
  "M128 10L204 28L236 83L213 183L128 246L43 183L20 83L52 28Z",
];
const colours = [
  ["#172047","#e52e49","#ffca52"], ["#101e4a","#136deb","#7cecff"],
  ["#192634","#147367","#eaff7b"], ["#321338","#bb2876","#ffb0a9"],
  ["#162141","#4837c8","#e5c562"], ["#291933","#cb292d","#ffaf67"],
  ["#111d38","#127ea5","#9effd1"], ["#171d2b","#414964","#ffe471"],
  ["#122d3e","#0d916a","#86eade"], ["#481338","#96184c","#f6c46d"],
  ["#1f1844","#713fbe","#ffabbc"], ["#211b37","#de551a","#f8d864"],
  ["#122337","#28489d","#ffc477"], ["#0b3435","#076879","#b1e584"],
  ["#1c193d","#283566","#ff7388"], ["#371321","#aa2545","#ffd9c1"],
];
const fields = [
  "M0 0H128V256H0Z", "M0 191L191 0H256V65L65 256H0Z",
  "M0 0H256V75L128 194L0 75Z", "M43 0H81V256H43ZM109 0H147V256H109ZM175 0H213V256H175Z",
  "M0 0H128V128H256V256H128V128H0Z", "M0 0L128 128L256 0V256L128 128L0 256Z",
  "M0 185L128 84L256 185V256L128 155L0 256Z",
];

// Two paths per mark, foreground and inlay. Keep the forms bold for 18px lists.
const marks = [
  // Summit
  ["M49 161L98 83L114 107L136 65L205 161H170L139 115L111 161H81L96 136L90 131L72 161Z","M119 167L139 136L158 167Z"],
  // Bolt and fins
  ["M136 59L84 135H119L104 185L173 105H137L163 59Z","M55 88H100L84 112H68ZM155 145H196L179 167H137Z"],
  // Arctic fox
  ["M65 68L110 95H146L191 68L183 136L128 185L73 136ZM83 116L115 148L106 123ZM173 116L141 148L150 123Z","M106 98L128 152L150 98Z"],
  // North star
  ["M128 51L146 105L199 122L146 139L128 193L110 139L57 122L110 105ZM128 100L111 122L128 144L145 122Z","M75 70L106 86L91 101ZM181 70L165 101L150 86ZM75 174L91 143L106 158ZM181 174L150 158L165 143Z"],
  // Breaking wave
  ["M58 145Q96 145 111 104Q131 45 190 85Q158 77 151 110Q147 138 181 134L171 150Q146 162 122 142Q100 164 58 145Z","M70 164Q99 174 123 154Q149 175 181 160Q150 193 124 177Q93 191 70 164Z"],
  // Wing
  ["M57 80H176L151 103H73ZM79 111H145L121 134H95ZM101 142H128L181 95L199 112L128 179Z","M164 143L189 164H155L147 158Z"],
  // Keep
  ["M74 75H96V92H116V75H140V92H160V75H182V111L168 123L179 171H144V150A16 16 0 0 0 112 150V171H77L88 123L74 111Z","M94 111H162V121H94Z"],
  // Rising sun
  ["M84 128A44 44 0 0 1 172 128ZM68 139H188L178 153H78ZM92 164H164L147 179H109Z","M120 53H136V76H120ZM64 81L76 69L92 86L80 97ZM192 81L180 69L164 86L176 97ZM52 111H75V126H52ZM181 111H204V126H181Z"],
  // Peregrine
  ["M53 84L137 97L156 79H184L200 97L169 100L138 147L112 175L80 175L111 142L76 132L67 114L109 121L63 103Z","M145 151L162 126L187 161L155 151L170 177Z"],
  // Gem
  ["M60 105L95 69H161L196 105L128 185ZM91 109L128 153L165 109L148 92H108Z","M111 111L128 94L145 111L128 134Z"],
  // Oak
  ["M128 56L155 98L177 86L173 118L196 121L157 153H139L128 178L117 153H99L60 121L83 118L79 86L101 98Z","M128 88L135 127L156 117L128 151L100 117L121 127Z"],
  // Orbit
  ["M128 69A53 53 0 1 1 128 175A53 53 0 1 1 128 69ZM128 93A29 29 0 1 1 128 151A29 29 0 1 1 128 93Z","M49 141L207 86L188 114L68 156Z"],
  // Winged seed
  ["M55 81Q107 78 121 123V146Q68 139 55 81ZM201 81Q149 78 135 123V146Q188 139 201 81Z","M128 61L145 82L128 104L111 82ZM128 147L145 165L128 185L111 165Z"],
  // Comet
  ["M90 72L137 103L164 71L161 109L199 122L156 136L150 176L126 144L84 160L108 124Z","M51 81L86 100L95 120L64 109ZM54 125L94 134L78 145L57 140Z"],
];

/** @param {string} id */
export function teamBadge(id) {
  const pick = randomFor("team/" + id);
  const outline = outlines[pick(outlines.length)];
  const [ink, enamel, trim] = colours[pick(colours.length)];
  const field = fields[pick(fields.length)];
  const [icon, inlay] = marks[pick(marks.length)];
  const rim = pick(2) ? trim : "#fffaf0";
  const angle = pick(2) ? 1 : -1;
  const spacing = 18 + pick(11);
  const markColour = pick(3) ? "#fffdfa" : trim;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256" role="img" aria-labelledby="label">
    <title id="label">FBScore illustrative team badge</title>
    <defs><clipPath id="cut"><path d="${outline}"/></clipPath></defs>
    <g stroke-linejoin="round">
      <path d="${outline}" fill="${enamel}" stroke="${ink}" stroke-width="11"/>
      <g clip-path="url(#cut)">
        <path transform="translate(128) scale(${angle} 1) translate(-128)" d="${field}" fill="${ink}" opacity=".58"/>
        <path d="M0 0H256L0 172Z" fill="#fff" opacity=".07"/>
        <path d="M0 154L128 213L256 154V256H0Z" fill="${ink}" opacity=".65"/>
      </g>
      <path transform="translate(128 128) scale(.906) translate(-128 -128)" d="${outline}" stroke="${rim}" stroke-width="6" fill="none"/>
      <path d="M128 37L135 44L128 51L121 44Z" fill="${rim}"/>
      <g fill="${trim}"><circle cx="${128-spacing}" cy="45" r="4"/><circle cx="${128+spacing}" cy="45" r="4"/></g>
      <g transform="translate(128 125) scale(.93) translate(-128 -122)">
      <path d="${icon}" fill="${markColour}" fill-rule="evenodd" stroke="${ink}" stroke-width="10" paint-order="stroke"/>
      <path d="${inlay}" fill="${markColour===trim ? '#fffdfa':trim}" stroke="${ink}" stroke-width="5" paint-order="stroke"/>
      </g>
      <path d="M106 197L128 205L150 197L128 215Z" fill="${rim}"/>
    </g>
  </svg>`.replace(/>\s+</g, "><");
}
