import {person,boss,star,cart,esc} from './art.js'
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
export function poster(){
return `<svg viewBox="0 0 640 410" class="poster" aria-hidden="true"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#ae94ff"/><stop offset="1" stop-color="#fee3dc"/></linearGradient><linearGradient id="orb" x2=".3" y2="1"><stop stop-color="#ffed96"/><stop offset="1" stop-color="#ff9564"/></linearGradient><clipPath id="disc"><circle r="61"/></clipPath></defs>
<path fill="url(#sky)" d="M0 410Q144 340 145 185T340 0H640V410"/>
${seq(39,i=>`<circle cx="${170+i*131%465}" cy="${(i*47)%260}" r="${i%3+1}" fill="white" opacity=".8"/>`)}
<g class="float"><g transform="translate(472 107) rotate(-23)"><circle r="61" fill="url(#orb)"/><g clip-path="url(#disc)" stroke="#fff1bc" opacity=".55"><path stroke-width="16" d="M-70 -28H70M-70 26H70"/><path stroke-width="5" d="M-70 -13H70"/></g><path d="M-59 -10C-164 10 -71 28 57 16Q150 3 59 -10" fill="none" stroke="#fff3cd" stroke-width="9"/></g></g>
<g fill="white"><path d="M204 120h110q-4-20-26-18a32 32 0 0 0-60-2q-20 1-24 20M534 190h115v-31q-23-8-34 7q-31-38-58 5q-18-1-23 19"/></g>
<path fill="#9b87ec" d="M76 350L235 186l84 79 65-42 67 43 122-61 80 37v180H76"/>
<path fill="#7260cc" d="M70 379Q175 253 299 299T640 235V410H70"/>
<path fill="#5945a3" d="M13 410Q90 309 285 316T660 302V410"/>
${seq(12,i=>`<g transform="translate(${i<6?68+i*22:503+(i-6)*28} ${355-i%3*13}) scale(${.55+(i*3%5)/6})" fill="#413681"><path d="M0 -96l-23 52h12l-22 35h27v19H6V-9h27L11-44h12Z"/></g>`)}
<ellipse cx="355" cy="428" rx="325" ry="101" fill="#9482e6"/><ellipse cx="367" cy="400" rx="240" ry="62" fill="#b9a7ff"/>
${person(243,204,{scale:1.55,pose:'wave',label:false})}${person(406,237,{scale:1.28,name:'Пип',color:'#c6afe5',pose:'cheer',label:false})}${boss(539,310)}
${star(345,152,1.3)}${star(155,205,.9)}${star(583,56,.85)}
<g fill="#ffdf73">${seq(16,i=>`<ellipse cx="${96+i*103%534}" cy="${372+i*19%36}" rx="5" ry="2.5"/>`)}</g></svg>`}
export function frame(v,b,n,fun){
let {x,y,kind}=v,body='',label='',end=n===2
const tile=['area','edge','groups','sum'].includes(kind)
if(tile){
let sum=kind==='sum',w=310/(sum?x+y:x),h=Math.min(48,w),rows=sum?1:y
let edge=kind==='edge',outline=edge?end:!end&&b===1&&kind==='area'
body=`<g transform="translate(185 ${128-rows*h/2})">`+seq(rows*(sum?x+y:x),i=>`<rect class="pop" style="animation-delay:${i*.033}s" x="${i%(sum?x+y:x)*w}" y="${Math.floor(i/x)*h*(!sum)}" width="${w-3}" height="${h-3}" rx="5" fill="${outline||(!end&&b===2&&i>=x)?'#fff9':'#76d4b0'}" stroke="#43396b" stroke-width="2"/>`)+(outline||(!end&&b===2&&!sum)?`<path class="draw" d="M0 0H310V${rows*h}${outline?'H0Z':''}" stroke="#ff733c" stroke-width="7" fill="none"/>`:'')+'</g>'
label=sum?x+' + '+y: x+' × '+y
}else if(kind==='race'){
body=`<path d="M135 180H560" stroke="#55458f" stroke-width="5" stroke-dasharray="14 5"/><g class="race" style="--dx:${end?220:b===1?305:120}px">${cart(192,163,3,{}).replace('3 кг',v.q.includes('тележку')?'3 кг':x+' м/с')}</g>`
label=end?v.why[0]:'Что произойдёт за три секунды?'
}else if(kind==='time'){
let dates=[x,y,...(b===2?[x+10]:[])].sort((a,b)=>x<900&&y<900?b-a:a-b)
body='<path d="M165 132H520l-16 -9m16 9-16 9" fill="none" stroke="#574199" stroke-width="5"/>'+dates.map((d,i)=>`<g class="pop"><circle cx="${205+i*260/(dates.length-1)}" cy="132" r="13" fill="${end&&d===x?'#00a77b':'#7456ea'}"/><text x="${205+i*260/(dates.length-1)}" y="106">${d}</text></g>`).join('')
label=x<900&&y<900?'До нашей эры':'Линия времени'
}else{
let symbols={light:['🔦','📕','◼'],heat:['☕','🥄','🌡'],water:['🧊','⇄','💧'],magnet:['🧲','↔','🧲']}[kind]
body=symbols?symbols.map((t,i)=>`<text class="pop" style="font-size:58px;animation-delay:${i*.25}s" x="${233+i*110}" y="150">${t}</text>`).join(''):`<foreignObject x="175" y="41" width="330" height="174"><div xmlns="http://www.w3.org/1999/xhtml" class="board pop">${esc(end?v.why[0]:v.a[b]||v.q)}</div></foreignObject>`
label=end?'Проверяем правило':b===1?'Проверяем гипотезу':b===2?'Сравниваем варианты':'Разберём вместе'
}
return `<svg class="movie" viewBox="0 0 680 290"><path fill="#ccbcff" d="M0 210Q160 156 330 213T680 189V290H0"/><ellipse cx="350" cy="294" rx="420" ry="77" fill="#a898ee"/>${star(122,57,1)}${star(567,85,1.1)}${body}<text x="340" y="259">${esc(label)}</text><g class="${end?'jump':b===1?'slide':'float'}">${person(90,157,{pose:end?'cheer':'wave',mood:end?'happy':b===1?'shock':'think',label:false})}</g>${fun?boss(597,191):person(594,164,{name:'Пип',color:'#c6afe5',label:false,scale:.92,pose:'wave'})}</svg>`
}
