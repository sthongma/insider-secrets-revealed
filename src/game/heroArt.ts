import { PlayerRole, ROLE_NAMES } from '@/types';

// ภาพบนไพ่ทั้งหมดวาดด้วย SVG ในไฟล์นี้ เป็นข้อความคงที่ ไม่มีข้อมูลจากผู้เล่นปน
// พื้นไพ่อ่านสีจาก --fa กับ --fb ก่อน: ตอนดูไพ่ลับทุกบทจึงใช้พื้นสีเดียวกัน คนข้าง ๆ เดาจากสีไม่ได้
const O='#120a35',st=`stroke="${O}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"`,th=`stroke="${O}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const SK='#f3b98a';
const rays=(b: string)=>Array.from({length:14},(_,i)=>{const t=i*Math.PI/7,p=(r: number)=>(k: number)=>`${150+Math.cos(t+k)*r} ${215+Math.sin(t+k)*r}`;return`<path d="M150 215L${p(420)(0)}L${p(420)(.224)}Z" style="fill:${b}"/>`;}).join('');
// จุดทั้งผืนเป็น path เดียว เพราะไพ่ 14 ใบพลิกไล่กัน จุดละชิ้นจะหนักมือถือ
const dots=(c: string)=>`<path style="fill:${c}" opacity=".5" d="${Array.from({length:9},(_,r)=>Array.from({length:15},(_,k)=>{const s=+(6.6-r*.7).toFixed(1);return`M${8+k*21+(r%2)*10-s} ${418-r*17}a${s} ${s} 0 1 0 ${2*s} 0a${s} ${s} 0 1 0 ${-2*s} 0`;}).join('')).join('')}"/>`;
const insider=`
<path d="M150 -22C62 -20 34 84 40 178C16 206 -2 288 -4 400H304C302 288 284 206 260 178C266 84 238 -20 150 -22Z" fill="#3b1d8f" ${st}/>
<path d="M150 -22C62 -20 34 84 40 178C30 190 22 208 15 230C60 210 62 150 66 110C72 50 100 0 150 -22Z" fill="#5b34c9"/>
<path d="M150 34C96 34 78 96 82 156C86 214 118 246 150 246C182 246 214 214 218 156C222 96 204 34 150 34Z" fill="#0b0524" ${th}/>
<path d="M96 136L142 158Q132 178 112 172Q97 166 96 136Z" fill="#ffdd33"/><path d="M204 136L158 158Q168 178 188 172Q203 166 204 136Z" fill="#ffdd33"/><circle cx="122" cy="161" r="5" fill="${O}"/><circle cx="178" cy="161" r="5" fill="${O}"/>
<path d="M112 206Q150 226 192 198" fill="none" stroke="#ff2d83" stroke-width="7" stroke-linecap="round"/>
<path d="M66 400C74 354 104 338 134 336H214C242 338 264 356 270 400Z" fill="#5b34c9" ${st}/>
<path d="M134 246Q125 262 129 284Q133 306 146 316V332H204V314Q214 302 214 282V262Z" fill="${SK}" ${st}/>
<path d="M134 268L137 207Q138 191 149 191Q160 191 161 207L164 268Z" fill="${SK}" ${st}/>
<path d="M163 262Q163 250 172 250Q181 250 181 262V286H163ZM181 266Q181 255 190 255Q198 255 198 266V286H181ZM198 271Q198 261 206 261Q214 261 214 271V286H198Z" fill="${SK}" ${th}/>
<path d="M130 279Q132 267 146 270L186 279Q198 283 195 294Q191 303 179 301L145 296Q128 293 130 279Z" fill="${SK}" ${th}/>
<path d="M143 231Q149 234 156 231" fill="none" stroke="#c98552" stroke-width="4" stroke-linecap="round"/>
<path d="M136 320H214Q221 320 221 327V346H129V327Q129 320 136 320Z" fill="#7a55e6" ${th}/>`;
const master=`
<path d="M22 400C24 320 60 286 108 274H192C240 286 276 320 278 400Z" fill="#e0263f" ${st}/>
<path d="M112 272L150 336L188 272L176 400H124Z" fill="#fff" ${st}/><path d="M108 272L78 300L120 352L150 334ZM192 272L222 300L180 352L150 334Z" fill="#b3142e" ${st}/>
<path d="M150 306L120 290V324ZM150 306L180 290V324Z" fill="#ffdd33" ${th}/><circle cx="150" cy="307" r="8" fill="#ffdd33" ${th}/>
<path d="M84 128H216V184C216 236 186 268 150 268C114 268 84 236 84 184Z" fill="${SK}" ${st}/><path d="M84 164Q66 160 68 180Q70 198 88 198M216 164Q234 160 232 180Q230 198 212 198" fill="${SK}" ${st}/>
<path d="M98 152Q114 138 132 150" fill="none" ${st}/><path d="M168 138Q188 126 206 142" fill="none" ${st}/>
<circle cx="117" cy="176" r="8" fill="${O}"/><circle cx="186" cy="174" r="24" fill="#bff3ff" ${th} stroke="#ffb800" stroke-width="7"/><circle cx="186" cy="175" r="10" fill="${O}"/><circle cx="190" cy="171" r="3.5" fill="#fff"/><path d="M208 186Q220 220 212 262" fill="none" stroke="#ffb800" stroke-width="4"/>
<path d="M150 182Q160 198 150 204" fill="none" ${th}/>
<path d="M150 210Q126 198 108 214Q90 224 78 206Q82 238 112 236Q138 236 150 224Q162 236 188 236Q218 238 222 206Q210 224 192 214Q174 198 150 210Z" fill="${O}"/>
<path d="M88 126L74 -14Q150 -40 226 -14L212 126Z" fill="#2a1a78" ${st}/><path d="M86 106L82 74Q150 92 218 74L214 106Q150 124 86 106Z" fill="#ffdd33" ${st}/><path d="M42 122Q150 164 258 122Q262 98 238 102Q150 134 62 102Q38 98 42 122Z" fill="#2a1a78" ${st}/><path d="M98 60L92 6" stroke="#6f5be0" stroke-width="10" stroke-linecap="round"/>
<g transform="translate(0 -48)"><g transform="translate(246 288) rotate(16)" fill="#ffdd33" ${th}><path d="M-6 16H6V84H24V96H6V104H19V116H-6Z"/><circle r="24"/><circle r="10" fill="#22d3f5"/></g><path d="M218 372Q210 340 234 334L262 342Q276 354 268 376Q258 394 236 390Q222 388 218 372Z" fill="${SK}" ${st}/></g>`;
const citizen=`
<path d="M30 400C30 326 66 292 110 280H190C234 292 270 326 270 400Z" fill="#2c58c9" ${st}/><path d="M150 330V400" ${th}/><circle cx="162" cy="352" r="4" fill="${O}"/><circle cx="162" cy="380" r="4" fill="${O}"/>
<path d="M88 130H212V186C212 236 184 270 150 270C116 270 88 236 88 186Z" fill="${SK}" ${st}/>
<path d="M104 164Q116 152 130 162M170 158Q184 146 198 158" fill="none" ${st}/><ellipse cx="118" cy="184" rx="8" ry="10" fill="${O}"/><ellipse cx="184" cy="184" rx="8" ry="10" fill="${O}"/><circle cx="121" cy="180" r="3" fill="#fff"/><circle cx="187" cy="180" r="3" fill="#fff"/>
<path d="M150 188Q162 206 148 210" fill="none" ${th}/><path d="M124 228Q150 244 178 226Q174 254 150 254Q130 252 124 228Z" fill="#fff" ${th}/><circle cx="102" cy="212" r="9" fill="#f0896b"/><circle cx="200" cy="212" r="9" fill="#f0896b"/>
<path d="M14 142Q50 24 128 -8Q150 -20 172 -8Q250 24 286 142Q150 176 14 142Z" fill="#f2c14e" ${st}/><path d="M44 108Q150 138 256 108M76 66Q150 86 224 66M110 26Q150 38 190 26M150 -10V158M128 -4Q84 60 74 152M172 -4Q216 60 226 152" fill="none" stroke="#b27a14" stroke-width="5"/><path d="M14 142Q150 176 286 142Q150 190 14 142Z" fill="#b27a14" ${st}/>
<path d="M82 268Q150 318 218 268L236 296Q150 356 64 296Z" fill="#fff" ${st}/><path d="M94 278L80 306M118 291L108 323M150 298V332M182 291L192 323M206 278L220 306" stroke="#e0263f" stroke-width="10"/><path d="M73 283Q150 338 227 283" fill="none" stroke="#e0263f" stroke-width="7"/>
<path d="M196 298L238 304L226 398H188Z" fill="#fff" ${st}/><path d="M196 324L234 328M193 352L231 355M213 302L206 396" stroke="#e0263f" stroke-width="8"/>`;

// clip อยู่ที่เดียวในหน้า (HeroDefs) เพราะ clip ที่อยู่ในไพ่คว่ำจะถูกนับว่าซ่อน แล้วภาพหาย
export const HERO_DEFS = `<clipPath id="bk"><rect x="15" y="15" width="270" height="390" rx="14"/></clipPath><clipPath id="pop"><path d="M-30 -60H330V200H285V391Q285 405 271 405H29Q15 405 15 391V200H-30Z"/></clipPath>`;

const LOOKS: Record<PlayerRole, [string, string, string]> = {insider:['#ff2d83','#c90f61',insider],master:['#22d3f5','#0a9fd0',master],citizen:['#9be22d','#5fb51a',citizen]};
export const heroFront = Object.fromEntries(Object.entries(LOOKS).map(([r,[a,b,f]])=>[r,`<svg viewBox="0 0 300 420" aria-hidden="true"><rect x="5" y="5" width="290" height="410" rx="22" fill="${O}"/><g clip-path="url(#bk)"><rect width="300" height="420" style="fill:var(--fa,${a})"/>${rays(`var(--fb,${b})`)}${dots(`var(--fb,${b})`)}</g><g clip-path="url(#pop)">${f}</g><path d="M2 346L300 332L296 404L6 416Z" fill="${O}"/><path d="M10 353L292 340L289 397L13 408Z" style="fill:var(--fa,${a})"/><text x="150" y="393" text-anchor="middle" font-family="Kanit" font-weight="800" font-style="italic" font-size="49" fill="#fff" stroke="${O}" stroke-width="10" paint-order="stroke" transform="rotate(-2.6 150 376)">${ROLE_NAMES[r as PlayerRole]}</text></svg>`])) as Record<PlayerRole, string>;
export const heroBack = `<svg viewBox="0 0 300 420" aria-hidden="true"><rect x="5" y="5" width="290" height="410" rx="22" fill="${O}"/><g clip-path="url(#bk)"><rect width="300" height="420" fill="#ff7a1a"/>${Array.from({length:9},(_,i)=>`<path d="M${-190+i*70} 420L${-20+i*70} 0H${15+i*70}L${-155+i*70} 420Z" fill="#ff9a2e"/>`).join('')}<circle cx="150" cy="190" r="112" fill="${O}"/><circle cx="150" cy="190" r="98" fill="#ffdd33"/></g><text x="146" y="252" text-anchor="middle" font-family="Kanit" font-weight="800" font-style="italic" font-size="178" fill="${O}">?</text></svg>`;
export const sparkArt = `<svg viewBox="-30 -30 60 60" aria-hidden="true"><path d="M${Array.from({length:20},(_,i)=>{const a=i*Math.PI/10,r=i%2?11:27;return`${(Math.cos(a)*r).toFixed(1)} ${(Math.sin(a)*r).toFixed(1)}`;}).join('L')}Z" fill="#ffdd33" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><circle r="7" fill="#fff"/></svg>`;
