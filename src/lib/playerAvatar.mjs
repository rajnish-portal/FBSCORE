import { randomFor } from "./artworkSeed.mjs";
// Original FBScore artwork. Only the opaque artwork ID enters the design process.
const skinTones = [
  ["#ffdfbe","#f2ac88","#be6955"], ["#ffcca2","#e79770","#b96349"],
  ["#ecaa72","#cd7346","#96432f"], ["#d88d5d","#ae5735","#783224"],
  ["#b96d45","#91442e","#622821"], ["#975336","#713324","#4b201e"],
  ["#74412f","#55271f","#38171a"], ["#f2ba91","#d38361","#944535"],
];
const hairColors = [
  ["#222139","#403c55"], ["#191b2e","#343451"], ["#402433","#704041"],
  ["#58302a","#98543b"], ["#a64524","#e67836"], ["#da943d","#ffcf6c"],
  ["#2b2032","#514053"], ["#301e27","#543239"],
];
const kits = [
  ["#2356ed","#1532a6","#abf4ff"], ["#e93752","#ac1638","#ffe6b0"],
  ["#048972","#065563","#cafa7e"], ["#753ee6","#3e2295","#f6c4fa"],
  ["#ffb526","#e57314","#252245"], ["#152c4b","#10182e","#a9ee60"],
  ["#37c5ed","#1086c7","#ffffff"], ["#f46b36","#ba3032","#fff2d1"],
  ["#eeeefa","#bdc9df","#3452d5"], ["#d93280","#9c2057","#fff4ba"],
];

// Silhouettes share ear and temple anchors. The second path is a light-catching lock.
const haircuts = [
  ["M66 113Q44 77 67 54Q50 35 87 36Q108 7 148 20L177 11L171 27Q206 32 191 68L190 112L178 88L172 65Q146 85 91 69L78 83L74 111Z",
   "M68 57Q106 18 156 30Q133 33 114 46Q140 39 161 44Q126 59 68 57"],
  ["M65 111Q53 58 77 40Q126 5 178 38Q203 54 190 112L181 100L174 65Q130 51 82 66L75 102Z",
   "M76 56Q96 19 156 38Q116 35 76 56"],
  ["M65 112Q50 103 56 83Q37 67 55 54Q46 32 73 32Q80 9 105 20Q123 0 142 18Q162 5 176 28Q201 26 196 51Q215 65 199 79Q204 105 188 111L180 91Q165 92 163 73Q145 82 132 66Q105 86 94 69Q92 88 77 88L73 110Z",
   "M63 61Q51 37 80 43Q82 18 111 30Q123 12 142 28Q154 20 167 37Q137 30 128 46Q111 32 97 51Q72 42 63 61"],
  ["M65 115Q40 81 61 51Q80 12 137 26Q186 13 199 66L193 114L181 102Q172 85 173 64Q152 87 111 87L123 74Q98 85 81 79L74 112Z",
   "M65 68Q85 28 148 37Q115 41 101 59L126 50Q108 68 65 68"],
  ["M66 113L56 80L44 67L58 66L48 41L74 50L69 22L94 35L110 8L122 30L151 10L149 29L179 17L175 39L203 34L193 64L205 67L187 113L181 103L173 74L151 67L134 77L119 65L87 70L76 91L74 110Z",
   "M73 59L86 57L82 40L103 48L109 28L118 46L143 32L130 53Z"],
  ["M66 111Q47 79 65 54Q70 25 109 28Q132 16 166 27Q199 39 199 78L189 111L181 97L176 75Q159 71 137 49Q122 72 82 76L74 109Z",
   "M68 64Q83 30 127 37Q113 42 105 52L119 47Q109 59 68 64"],
  ["M65 111Q49 72 75 40Q100 22 120 28Q144 19 178 34L187 24L187 44Q213 59 189 110L181 98L173 68Q162 78 143 69L119 80L125 67L97 77L83 68L74 110Z",
   "M78 54Q97 30 142 39L125 48L154 43L133 56Z"],
  ["M66 109Q51 82 62 51Q81 23 128 25Q166 17 190 50Q204 76 190 110L182 101L178 72Q160 61 148 50Q110 65 80 69L74 108Z",
   "M70 57Q91 27 138 36L120 41L130 42Q100 47 70 57"],
];

/** @param {string} id */
export function playerAvatar(id) {
  const pick = randomFor(id);
  const [skin, shade, deep] = skinTones[pick(skinTones.length)];
  const [hair, sheen] = hairColors[pick(hairColors.length)];
  const [shirt, fold, trim] = kits[pick(kits.length)];
  const cut = pick(haircuts.length);
  const [cap, lock] = haircuts[cut];
  const ink = "#17182b";
  const jaw = 80 + pick(15);
  const chin = 184 + pick(10);
  const brow = 91 + pick(6);
  const eyes = 110 + pick(6);
  const eyeX = 95 + pick(7);
  const beard = pick(6);
  const smile = pick(4);
  const freckles = pick(4) === 0;
  const pattern = pick(5);
  const tilt = pick(9) - 4;
  const long = cut === 5 || cut === 7;
  const face = `M68 98Q68 44 128 44Q188 44 188 98L185 134Q183 164 ${256-jaw} 177Q128 ${2*chin-177} ${jaw} 177Q73 164 71 134Z`;
  const eye = `<path d="M${eyeX-14} ${brow+3}q10 -7 25 -1" stroke="${hair}" stroke-width="6" fill="none"/>
    <ellipse cx="${eyeX}" cy="${eyes}" rx="6.4" ry="9.4" fill="${ink}"/>
    <circle cx="${eyeX-2}" cy="${eyes-4}" r="2.2" fill="white"/>
    <ellipse cx="91" cy="134" rx="11" ry="5" fill="#ef5344" opacity=".23"/>
    ${freckles ? '<path d="M85 130h.2m6 3h.2m5-5h.2" stroke="'+deep+'" stroke-width="3"/>' : ""}`;
  const reflect = 'transform="translate(256) scale(-1 1)"';
  const ear = `<path fill="${skin}" stroke="${ink}" stroke-width="4" d="M74 112C49 89 43 141 75 141Z"/>
    <path d="M61 119q6 -4 10 9" stroke="${deep}" stroke-width="4" fill="none"/>`;
  const shoulder = `<path fill="${fold}" d="M39 251L51 213Q63 202 74 201L64 251Z"/>
    <path d="M49 220L81 202M57 224L87 206" stroke="${trim}" stroke-width="4"/>`;
  const jerseys = [
    "M87 251V221L104 229V251ZM152 251V229L169 221V251Z",
    "M76 217L128 239L180 217V228L128 250L76 228Z",
    "M76 235H180V246H76Z",
    "M95 251L155 216L172 222L123 251Z",
    "M118 251V222H138V251Z",
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256" role="img" aria-labelledby="label">
  <title id="label">FBScore illustrative football avatar</title>
  <g stroke-linejoin="round" stroke-linecap="round">
    ${long ? `<path d="M62 80Q51 167 40 181Q67 203 128 199Q189 203 216 181Q205 167 194 80Z" fill="${hair}" stroke="${ink}" stroke-width="4"/>` : ""}
    <path d="M23 251Q26 216 56 205L103 188H153L200 205Q230 216 233 251Z" fill="${shirt}" stroke="${ink}" stroke-width="5"/>
    <g>${shoulder}</g><g ${reflect}>${shoulder}</g>
    <path d="${jerseys[pattern]}" fill="${trim}" opacity=".52"/>
    <path d="M85 196L99 188H157L171 196Q163 222 128 230Q93 222 85 196Z" fill="${trim}" stroke="${ink}" stroke-width="4"/>
    <path d="M99 161H157V196Q154 208 128 217Q102 208 99 196Z" fill="${skin}" stroke="${ink}" stroke-width="4"/>
    <path d="M101 162H155V190L121 212Q106 205 101 195Z" fill="${shade}"/>
    <path d="M101 168H155V184Q131 209 101 189Z" fill="${deep}"/>
    <g transform="rotate(${tilt} 128 152)">
      <g>${ear}</g><g ${reflect}>${ear}</g>
      <path d="${face}" fill="${skin}"/>
      <path d="M72 114Q78 53 127 55Q180 54 183 96L184 126Q174 89 164 85Q125 96 90 83Z" fill="${shade}"/>
      <path d="M172 81Q185 147 152 169Q116 190 87 159Q97 ${chin} 128 ${chin-1}Q179 182 185 139L187 95Z" fill="${shade}"/>
      ${beard < 2 ? `<path d="M71 120L86 147Q94 161 108 168Q128 173 148 168Q162 161 170 147L185 120L185 134Q183 164 ${256-jaw} 177Q128 ${2*chin-177} ${jaw} 177Q73 164 71 134Z" fill="${hair}" opacity="${beard ? ".45":"1"}"/>` : ""}
      <path d="${face}" fill="none" stroke="${ink}" stroke-width="4.5"/>
      <g>${eye}</g><g ${reflect}>${eye}</g>
      <path d="M126 120L121 133Q126 138 132 135" fill="${shade}" stroke="${deep}" stroke-width="3.5"/>
      ${smile < 2 ? `<path d="M${smile ? 110:107} 149Q128 154 ${smile ? 146:149} 149Q129 ${smile ? 173:181} ${smile ? 110:107} 149Z" fill="white" stroke="${ink}" stroke-width="3.5"/>` :
      `<path d="M113 151Q128 ${smile === 2 ? 166:161} 144 149" fill="none" stroke="${ink}" stroke-width="4"/>`}
      ${beard === 2 ? `<path d="M106 147Q112 137 128 140Q145 137 150 147Q138 146 128 144Q118 147 106 147" fill="${hair}"/>` : ""}
      <path d="${cap}" fill="${hair}" stroke="${ink}" stroke-width="4.5"/>
      <path d="${lock}" fill="${sheen}"/>
    </g>
  </g>
</svg>`.replace(/>\s+</g, "><");
}
