// Original 240 × 240 sticker artwork. Kept inline for offline use and standalone cards.
function sticker(key) {
  const pair = s => s + '<g transform="translate(240 0) scale(-1 1)">' + s + '</g>';
  const face = pair(`<ellipse cx="68" cy="136" rx="16" ry="9" fill="#ff8576" stroke="none"/>
    <path d="M71 125Q80 107 91 124" stroke-width="6" fill="none"/>`);
  const caishen = `
  <path fill="url(#r)" d="M26 207Q30 151 93 153H151Q212 160 214 207Q210 229 120 229T26 207Z"/>
  ${pair(`<path fill="url(#g)" d="M21 115Q-2 80 12 69Q17 64 29 73L58 89V104Z"/>
  <path fill="#068079" d="M22 94L16 79L39 91L39 97Z" stroke="none"/>
  <circle cx="50" cy="128" r="19" fill="#ffb083"/>`)}
  <rect x="40" y="76" width="160" height="117" rx="56" fill="#371d25"/>
  <rect x="47" y="76" width="146" height="98" rx="49" fill="url(#skin)"/>
  <path d="M45 75 Q47 19 120 18 Q193 19 195 75Z" fill="url(#r)"/>
  <path d="M86 73 Q83 32 107 21Q120 16 133 21Q157 32 154 73" fill="#ff6535" stroke="#ffce60"/>
  <path fill="url(#g)" d="M36 89L41 65Q120 43 199 65L204 89Q202 99 193 96Q120 78 47 96Q37 99 36 89Z"/>
  <path d="M42 79 Q120 57 198 79" stroke="#c0681a" fill="none"/>
  ${pair(`<path d="M72 48Q61 49 63 42Q64 36 72 38Q72 30 79 33L85 39" stroke="#ffdc6e" fill="none" stroke-width="4"/>
  <circle cx="68" cy="74" r="6" fill="#ffe99c" stroke="#c56921" stroke-width="2"/>
  <path d="M66 111 Q76 98 92 105" stroke-width="6" fill="none"/>`)}
  <path d="M120 40L146 69L120 98L94 69Z" fill="url(#g)"/>
  <path d="M120 52L135 69L120 86L105 69Z" fill="#008d78"/>
  <circle cx="116" cy="64" r="4" fill="#a7fff6" stroke="none"/>
  ${face}
  <path d="M102 147Q120 181 138 147Z" fill="#ff5945"/>
  ${pair(`<path d="M120 139Q106 128 94 139Q82 150 75 139Q78 165 120 144" fill="#351c26" stroke-width="3"/>
  <path fill="#ef3531" d="M68 167Q38 151 25 186T62 222L88 205Z"/>
  <path d="M60 168Q43 182 54 212L75 211L78 173Z" fill="#ffd368"/>`)}
  <ellipse cx="120" cy="187" rx="38" ry="23" fill="url(#g)"/>
  <path d="M61 175Q120 209 179 175L168 211Q165 221 120 224Q75 221 72 211Z" fill="url(#g)"/>
  <path d="M94 202L119 208L146 201" stroke="#fff6bf" stroke-width="4" fill="none"/>
  ${pair(`<ellipse transform="rotate(-26 67 191)" cx="67" cy="191" rx="13" ry="17" fill="url(#skin)"/>`)}`;
  const snow = `<ellipse cx="120" cy="176" rx="72" ry="55" fill="url(#snow)"/>
  ${pair('<path d="M62 185L22 146M39 161L17 163" stroke-width="8"/>')}
  <path fill="#e83d36" d="M60 142L185 142Q196 179 160 177L174 213L144 217L133 178Q47 179 60 142Z"/>
  <ellipse cx="120" cy="108" rx="80" ry="61" fill="url(#snow)"/>${face}
  <path d="M112 124L148 131L112 138Z" fill="#f58519"/>
  <path d="M105 147Q120 157 135 147" fill="none"/>
  <path d="M48 82Q46 19 139 24L198 59L169 63L178 82Z" fill="url(#r)"/>
  <rect x="36" y="70" width="154" height="30" rx="15" fill="url(#snow)"/>
  <circle cx="201" cy="60" r="20" fill="white"/>
  <circle cx="111" cy="194" r="5"/><circle cx="111" cy="215" r="5"/>`;
  const cat = `<path d="M58 205Q15 172 31 59Q34 22 55 29L92 52Q120 46 148 52L185 29Q206 22 209 59Q225 172 182 205Q120 237 58 205Z" fill="url(#snow)"/>
  ${pair('<path d="M48 76L49 45L77 60Z" fill="#ffae9a" stroke="none"/><path d="M39 134L9 129M44 145L16 150" fill="none"/>')}
  <path d="M96 54L104 83L120 56L136 83L144 54" fill="#ffa938" stroke="none"/>
  ${face}
  <path d="M115 129H125L120 134ZM120 134Q107 151 98 139M120 134Q133 151 142 139"/>
  <rect x="49" y="163" width="142" height="26" rx="13" fill="url(#r)"/>
  <circle cx="120" cy="190" r="23" fill="url(#g)"/><path d="M109 186H131M120 195V212"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 240 240">
  <defs>${Object.entries({r:['#ff6140','#bd1023'],g:['#fff8ae','#ffba27','#ea8012'],skin:['#fff0bb','#ffb17d'],snow:['#fffef5','#caedef']}).map(([id,colors]) =>
    '<linearGradient id="'+id+'" x2="0" y2="1">'+colors.map((v,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+v+'"/>').join('')+'</linearGradient>').join('')}</defs>
  <g stroke="#421b22" stroke-linejoin="round" stroke-linecap="round" stroke-width="5" fill="#361821">${({caishen,snow,cat})[key]}</g></svg>`;
}
function artURL(id) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sticker(id));
}
