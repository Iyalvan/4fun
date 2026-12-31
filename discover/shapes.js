'use strict';

// Every picture is a small construction drawing. Coordinates are the centres
// of the holes, so the same shape works on the picture and in the answer tray.
const shapeArt = (() => {
  const colours = { triangle:'#ff5a50', circle:'#15a9eb', square:'#ffc72f', rectangle:'#8954e8', star:'#ffab16' };
  const shapes = Object.keys(colours);
  const pieces = {
    circle: '<circle r="42"/>',
    square: '<rect x="-38" y="-38" width="76" height="76" rx="6"/>',
    rectangle: '<rect x="-48" y="-24" width="96" height="48" rx="5"/>',
    triangle: '<path d="M0-41 46 38H-46Z"/>',
    star: '<path d="m0-44 13 28 31 4-23 22 6 31-27-15-27 15 6-31-23-22 31-4Z"/>'
  };

  function piece(kind, state, x = 0, y = 0, scale = 1, palette = colours) {
    const fill = state === 'filled' ? palette[kind] : '#fff';
    return `<g class="slot ${state}" fill="${fill}" transform="translate(${x} ${y}) scale(${scale})">${pieces[kind]}</g>`;
  }

  const pictures = [
    {
      name: 'rocket', sky:'#464294',
      detail: `<g fill="#fff3a6"><circle cx="59" cy="38" r="4"/><circle cx="296" cy="115" r="3"/>
        <path d="M64 154q10-2 12-14 2 12 12 14-10 2-12 14-2-12-12-14M265 42q14-2 16-19 2 17 16 19-14 2-16 19-2-17-16-19"/></g>
        <path d="M145 130Q94 143 107 197L153 173H207L253 197Q266 143 215 130" fill="#ff6d67"/>
        <path d="M159 185Q157 214 180 228Q203 214 201 185" fill="#ffaf34"/>
        <path d="M170 179Q166 205 180 216Q194 205 190 179" fill="#ffef74"/>
        <rect x="135" y="81" width="90" height="106" rx="11" fill="#e3f4ff"/>`,
      holes: [['triangle',180,47,.92],['circle',180,119,.71],['rectangle',180,172,.64]]
    },
    {
      name:'house', sky:'#acf1ff',
      detail: `<circle cx="57" cy="46" r="25" fill="#ffdb48"/>
        <path d="M0 188Q56 143 192 185T360 151V240H0" fill="#75d871"/>
        <path d="M245 28h23v73h-23" fill="#ac6049"/>
        <rect x="95" y="85" width="170" height="118" rx="6" fill="#ffe6a5"/>
        <path d="M81 90 180 9 279 90Z" fill="#d36953"/>
        <rect x="121" y="118" width="55" height="85" rx="4" fill="#ae5a46"/>
        <path d="M25 210q14-16 33-6 1-28 31-7 13-12 30 13M239 211q16-32 37-19 6-26 35 6 26-2 32 13" fill="#39b55a"/>`,
      holes: [['square',222,145,.77],['circle',146,152,.37],['star',180,59,.54]]
    },
    {
      name:'boat', sky:'#a2e8ff', palette:{...colours, circle:'#ffce29'},
      detail: `<path d="M51 6v5M51 81v5M11 46h5m70 0h5M23 18l4 4m48 48 4 4M23 74l4-4m48-48 4-4" stroke="#ffb51d" stroke-width="5" fill="none"/>
        <path d="M0 177Q34 157 76 178T156 178T236 178T316 178T396 178V240H0" fill="#199bdf"/>
        <path d="M63 143H292L251 191H111Z" fill="#4c54be"/>
        <path d="M169 142V23" stroke="#70483e" stroke-width="9"/>
        <path d="M162 28 92 130H162" fill="#ffed90"/>
        <path d="M0 200Q34 180 76 201T156 201T236 201T316 201T396 201V240H0" fill="#43c9ff"/>`,
      holes: [['circle',51,46,.69],['triangle',227,84,1.07],['rectangle',182,166,.71]]
    },
    {
      name:'robot', sky:'#c4b9ff',
      detail: `<g stroke="#494285" stroke-width="13" fill="none"><path d="M180 48V25M155 172v43h-15M205 172v43h15M135 139 94 164M223 146 263 135 276 106"/></g>
        <rect x="134" y="107" width="92" height="85" rx="20" fill="#58c6ee"/>
        <rect x="101" y="45" width="158" height="78" rx="24" fill="#f4fdff"/>
        <g fill="#393671"><circle cx="142" cy="73" r="8"/><circle cx="218" cy="73" r="8"/></g>
        <path d="M166 95q14 15 28 0" stroke="#393671" stroke-width="6" fill="none"/>
        <circle cx="277" cy="100" r="14" fill="#ff8f57"/>`,
      holes: [['star',180,24,.43],['circle',89,166,.47],['square',180,157,.66]]
    }
  ];
  function draw(picture, step) {
    const slots = picture.holes.map(([kind,x,y,scale], index) =>
      piece(kind, index < step ? 'filled' : index === step ? 'active' : 'later', x, y, scale, picture.palette));
    return `<svg class="blueprint" viewBox="0 0 360 232" role="img" aria-label="${picture.name}" stroke-linejoin="round" stroke-linecap="round">
      <rect width="360" height="232" rx="18" fill="${picture.sky}"/>${picture.detail}${slots.join('')}
    </svg>`;
  }
  function tile(kind, picture) {
    return `<svg viewBox="-56 -56 112 112" aria-hidden="true" stroke-linejoin="round">${piece(kind, 'filled', 0, 0, 1, picture.palette)}</svg>`;
  }
  return { shapes, pictures, draw, tile };
})();
