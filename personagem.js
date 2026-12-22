// Dra. Cascavel: desenho original em SVG. humor: 'p' (séria), 'i' (irônica), 'x' (brava)
function cascavel(humor){
const olho=(x,s)=>{const a=humor==='x'?13:humor==='i'?8:9.5;return `<g transform="translate(${x} 74) scale(${s} 1)"><ellipse rx="14" ry="${a}" fill="#ffc531"/><ellipse rx="3" ry="${a-1}" fill="#1c0a1b"/><path d="${humor==='x'?'M-19-19 17-5 17-13-17-27Z':humor==='i'?(s<0?'M-18-7Q0-13 17-6L17-13Q0-20-18-14Z':'M-18-15Q0-25 17-17L17-24Q0-33-18-22Z'):'M-18-11 17-6 17-14-18-19Z'}" fill="#5a2c17"/></g>`};
const boca={p:'<path d="M78 106Q100 101 122 106" fill="none" stroke="#5a2c17" stroke-width="4" stroke-linecap="round"/>',
i:'<path d="M76 105Q104 114 126 97" fill="none" stroke="#5a2c17" stroke-width="4" stroke-linecap="round"/><path d="M112 107q3 11 12 14m-8-5q0 7-3 10" fill="none" stroke="#c8321f" stroke-width="3" stroke-linecap="round"/>',
x:'<path d="M72 98Q100 88 128 98Q128 134 100 136Q72 134 72 98Z" fill="#4d0d1c"/><path d="M80 96l5 17 6-19ZM109 94l6 19 5-17Z" fill="#fff"/><path d="M100 133v-13m0 0-7-8m7 8 7-8" fill="none" stroke="#ff7d63" stroke-width="4" stroke-linecap="round"/>'}[humor];
return `<svg class="cobra" viewBox="0 0 200 200" role="img" aria-label="Dra. Cascavel, uma cascavel de jaleco">
<g${humor==='x'?' class="balanca" style="transform-origin:165px 190px"':''}><path d="M150 200Q186 186 172 150" fill="none" stroke="#c98a4b" stroke-width="15" stroke-linecap="round"/>
<g fill="#ffe2a3" stroke="#8a5426" stroke-width="2"><rect x="158" y="132" width="25" height="14" rx="6"/><rect x="157" y="121" width="22" height="13" rx="6"/><rect x="157" y="111" width="18" height="12" rx="5"/><rect x="158" y="102" width="13" height="11" rx="5"/></g></g>
<path d="M76 110Q80 150 62 200H138Q120 150 124 110Z" fill="#d99a57"/><path d="M112 112Q110 150 126 200H138Q120 150 124 110Z" fill="#b87439"/>
<g fill="#f7dcae"><path d="M88 128h24l-3 10H91ZM88 143h24l-2 10H89ZM87 158h26l1 10H86Z"/></g>
<path d="M40 200Q42 160 78 146L100 188 122 146Q158 160 160 200Z" fill="#fff"/><path d="M122 146Q158 160 160 200H138Q138 170 118 154Z" fill="#dccbe0"/>
<path d="M78 146 66 168 82 172 100 192 118 172 134 168 122 146 100 188Z" fill="#f0e4f1" stroke="#b9a0bd" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M74 150Q70 178 84 186M126 150Q132 172 122 180" fill="none" stroke="#43133f" stroke-width="4.5" stroke-linecap="round"/><circle cx="121" cy="184" r="7" fill="#ffc531" stroke="#43133f" stroke-width="3"/>
<path d="M100 22C128 22 138 42 148 66C158 92 134 122 100 124C66 122 42 92 52 66C62 42 72 22 100 22Z" fill="#d99a57"/>
<path d="M112 23C132 27 140 46 148 66C158 92 134 122 100 124C130 112 140 92 132 66C128 48 122 32 112 23Z" fill="#b87439"/>
<path d="M58 94Q76 122 100 124Q124 122 142 94Q122 104 100 104Q78 104 58 94Z" fill="#f7dcae"/>
<path d="M100 40l13 15-13 15-13-15Z" fill="#7a4120"/><path d="M100 47l7 8-7 8-7-8Z" fill="#f0bd78"/>
<path d="M66 41Q100 24 134 41" fill="none" stroke="#43133f" stroke-width="6"/><circle cx="100" cy="29" r="13" fill="#eef3f6" stroke="#43133f" stroke-width="3"/><path d="M93 27a8 8 0 0 1 8-6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="29" r="3" fill="#43133f"/>
${olho(74,1)}${olho(126,-1)}<path d="M94 90v4M106 90v4" stroke="#5a2c17" stroke-width="3" stroke-linecap="round"/>${boca}</svg>`}
