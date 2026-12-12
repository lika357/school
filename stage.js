import {esc} from './art.js'
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const ink='#152e26'
export const burst=(x,y,r=1,c='#ffbf27')=>`<g transform="translate(${x} ${y}) scale(${r})"><path class="spark" fill="${c}" d="M0 -22Q3 -3 20 0Q3 3 0 22Q-3 3 -20 0Q-3 -3 0 -22"/></g>`
export const planet=`<g transform="rotate(-27)"><circle r="39" fill="#ffd561"/><path d="M-36 -14C-100 -8 -63 19 24 11S74 -8 36 -11" fill="none" stroke="#ef864a" stroke-width="9" stroke-linecap="round"/><circle cx="-11" cy="-21" r="7" fill="#ffefae"/></g>`
export function kid(x,y,k,pip=false,action='',mood=''){
let c=pip?'#8dc6ff':'#8bec59',dark=pip?'#4391ef':'#16b85f'
return `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cy="97" rx="54" ry="7" fill="#10382b" opacity=".1"/><g class="${action} ${pip?'pip':'bob'}"><g stroke="${ink}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
<g class="feet"><path d="M-17 58L-21 84M17 58L22 84" stroke-width="8"/><path d="M-14 93H-42Q-50 79 -22 78Q-12 78 -14 93M14 93H42Q50 79 22 78Q12 78 14 93" fill="white"/></g>
<path d="M-26 24Q-56 34 -50 53M28 24Q47 47 61 14" fill="none" stroke-width="7"/><circle cx="-50" cy="55" r="9" fill="#fff"/><g class="wave"><path d="M51 18Q44 13 47 10Q50 7 54 11L54 0Q57 -6 60 3L61 6Q69 -6 69 4Q81 6 69 19Q61 26 51 18" fill="white"/></g>
<path d="M-30 20Q-39 49 -32 66Q0 77 32 66Q41 51 28 20Z" fill="${c}"/><path d="M-28 59Q2 68 29 59" stroke="${dark}" stroke-width="6" fill="none"/><path d="M-9 49V38L0 46L9 38V49" fill="none" stroke-width="4"/>
<g class="face"><path d="M-55 -4Q-57 -55 -13 -59L16 -59Q57 -58 56 -4Q59 34 0 33Q-59 35 -55 -4Z" fill="#fffefa"/>
${pip?'<path d="M-55 -14Q-58 -67 0 -66Q54 -68 57 -19Q31 -41 -4 -36Q-33 -34 -55 -14" fill="#86c8ff"/><path d="M-55 -18Q-19 -48 60 -27Q69 -25 65 -20L-55 -13Z" fill="#449afa"/><circle cy="-68" r="5" fill="#72b4ff"/>':'<path d="M-11 -57Q-39 -89 -15 -83Q-6 -80 -3 -69Q6 -93 20 -86Q32 -78 8 -58" fill="#73de48"/>'}
<g stroke="none"><ellipse cx="-34" cy="9" rx="10" ry="5" fill="#ffb5a4"/><ellipse cx="34" cy="9" rx="10" ry="5" fill="#ffb5a4"/><g class="blink" fill="${ink}">${[-19,19].map(i=>`<ellipse cx="${i}" cy="-5" rx="7" ry="11"/><circle cx="${i+2}" cy="-9" r="2.6" fill="white"/>`).join('')}</g></g>
<path class="mouth" d="${mood==='oops'?'M-6 14a6 7 0 1 1 12 0a6 7 0 1 1-12 0':'M-11 8Q0 14 11 8Q8 24 0 22Q-8 24 -11 8'}" fill="#ef7568"/>
</g></g></g></g>`
}
export function rocket(x,y,r,k=1){return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><g stroke="${ink}" stroke-linejoin="round" stroke-width="3"><path class="burn" d="M-12 32L0 75L12 32" fill="#ffb541"/><path d="M-12 0Q-34 2 -33 36L0 23L32 36Q32 3 14 0" fill="#1bc679"/><path d="M-14 31Q-33 -16 0 -55Q33 -16 14 31Z" fill="white"/><path d="M-15 -28L0 -55L15 -28Z" fill="#ff785c"/><circle r="11" fill="#89d9ff"/></g></g>`}
const atom=`<g stroke="#0aab6b" stroke-width="4" fill="none">${repeat(3,i=>`<ellipse rx="47" ry="16" transform="rotate(${i*60})"/>`)}<circle r="8" fill="#0aab6b"/></g>`
export function cover(){return `<svg class="cover" viewBox="0 0 600 450" aria-hidden="true"><defs><linearGradient id="mint" x1="0" x2="1" y2="1"><stop stop-color="#f0ffd4"/><stop offset="1" stop-color="#adf5cc"/></linearGradient></defs>
<path d="M65 297C-9 202 103 64 244 78C392 88 413 1 513 81Q611 179 546 305Q507 400 339 386C230 380 147 405 65 297" fill="url(#mint)"/>
<g fill="none" stroke="#24ab70" stroke-width="2.4" stroke-dasharray="6 9"><path d="M47 229C12 94 347 42 495 216S404 433 286 410"/><path d="M86 337Q-14 274 233 149T504 98"/></g>
<g class="drift"><g transform="translate(113 111) rotate(-17)">${atom}</g>${rocket(462,77,39,1.05)}</g>
<g transform="translate(522 239) scale(.8)">${planet}</g>
<ellipse cx="294" cy="381" rx="202" ry="16" fill="#139d61" opacity=".12"/>
${kid(222,239,1.53,false,'bounce talk')}${kid(380,261,1.24,true,'drift')}
${burst(321,97,1.1)}${burst(56,266,1.1,'#0eb675')}${burst(462,334,1.05)}${burst(570,165,.65,'#57bbff')}
<g transform="translate(64 340) rotate(-14)"><rect x="-32" y="-25" width="100" height="58" rx="18" fill="#fff" stroke="${ink}" stroke-width="3"/><text x="17" y="13" text-anchor="middle" font-size="29" font-weight="800" fill="#129762">a²+b²</text></g></svg>`}
export function badge(i){return `<svg viewBox="-75 -75 150 150" class="badge">${[rocket(0,0,29,.92),tiles(3,3,9,-52,-45,35),'<g transform="rotate(-12)">'+planet+'</g>'][i]}</svg>`}
export function tiles(w,h,n,x,y,d){
return `<g transform="translate(${x} ${y})">${repeat(w*h,i=>`<rect x="${i%w*d}" y="${Math.floor(i/w)*d}" width="${d-3}" height="${d-3}" rx="6" stroke="#16865d" stroke-width="1.7" fill="#fff"/>${i<n?`<rect class="drop" style="animation-delay:${i*.06}s" x="${i%w*d}" y="${Math.floor(i/w)*d}" width="${d-3}" height="${d-3}" rx="6" fill="${['#49d493','#acf17e','#71d2f3'][(i+Math.floor(i/w))%3]}"/>`:''}`)}</g>`
}
export const text=(x,y,t,size=21)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="750" fill="${ink}">${esc(t)}</text>`
function ride(y,a,m,ghost){
let sec=Math.sqrt(40/a)
return `<path d="M170 ${y+22}H560" stroke="#9abcb1" stroke-width="3" stroke-dasharray="9 6"/><g transform="translate(205 ${y})"><g class="drive" style="animation-duration:${sec}s;opacity:${ghost?.6:1}"><g stroke="${ink}" stroke-width="2.5"><rect x="-40" y="-5" width="80" height="13" rx="6" fill="${ghost?'#85bbfa':'#49dc91'}"/><path d="M-32 -6V-35H32V-6Z" fill="#ffd778"/><circle cx="-23" cy="13" r="9"/><circle cx="23" cy="13" r="9"/></g>${text(0,-14,m+' кг',16)}</g></g>`
}
export function scene(t,v,b,phase,speaker,lab){
let id=t.id,wrong=b===1||b===2,pred=phase==='guess',end=phase==='solve',fun=phase==='joke',a=lab?.a||v.x,h=v.y
let center='',back='',label='',action=fun?'jump':pred&&wrong&&!lab?'stumble':phase==='intro'?'enter':'bounce'
if(id==='1-9'){
let m=lab?.m||(phase==="heavy"?6:3),f=lab?.f||v.x*3,actual=f/m
let guess=lab||!pred?v.x:b===1?v.x*9:b===2?v.x*3:v.x
center=text(360,47,(lab?'Цель':pred?'Прогноз':'Для сравнения')+' · '+guess+' м/с²',19)+ride(101,guess,3,true)+text(360,162,'Опыт · '+Number(actual.toFixed(2)).toLocaleString('ru')+' м/с²',19)+ride(218,actual,m,false)
label=pred&&!lab?'Сравни движение двух тележек':f+' Н ÷ '+m+' кг = '+Number(actual.toFixed(2)).toLocaleString('ru')+' м/с²'
back='<path d="M556 72V243" stroke="#0c9666" stroke-width="5" stroke-dasharray="6 5"/>'
}else if(id==='0-3'||id==='0-4'||v.kind==='groups'||v.kind==='sum'){
let sum=v.kind==='sum',w=sum?v.x+v.y:v.x,r=sum?1:v.y,d=Math.min(381/w,162/r),x=360-w*d/2,y=145-r*d/2
let n=lab&&id==='0-3'?lab.rows*w:pred&&wrong?b===1?0:Math.min(w*r,w+r):end?w*r:phase==='intro'?0:w
if(sum&&end)n=w; if(phase==='row'&&b===0&&id==='0-3')n=w*2; if(id==='0-4')n=pred&&b===1?w*r:0
center=tiles(w,r,n,x,y,d)
if((pred&&b===1&&id==='0-3')||id==='0-4')center+=`<rect class="trace" x="${x}" y="${y}" width="${w*d}" height="${r*d}" fill="none" stroke="#ff784c" stroke-width="7"/>`
label=lab&&id==='0-3'?n+' из '+w*r+' плиток':pred&&wrong?'Прогноз · '+v.a[b]:lab?v.a[lab.choice]:end?v.why[0]:sum?v.x+' + '+v.y:w+' × '+r
}else if(v.kind==='time'){
back='<g transform="translate(494 70) scale(.64)">'+planet+'</g>'
let dates=[v.x,v.y,...(b===2?[v.x+10]:[])].sort((a,b)=>v.x<900&&v.y<900?b-a:a-b)
let selected=lab?.year||(phase==='satellite'?1957:pred&&wrong?Number(v.a[b]):v.x)
center='<path d="M179 210H545" stroke="#5aa389" stroke-width="4"/>'+dates.map((dt,i)=>{let x=211+295*i/(dates.length-1);return `<circle cx="${x}" cy="210" r="10" fill="${dt===selected?'#ff8b38':'#33b27a'}"/>${text(x,249,dt)}${dt===selected?`<g class="lift">${id==='2-1'&&dt===1957?`<g transform="translate(${x} 125) scale(.65)"><circle r="36" fill="#aed4ff" stroke="#15493e" stroke-width="4"/><path d="M-18 25L-64 91M8 32L-25 98M22 22L5 97" stroke="#15493e" stroke-width="4"/></g>`:id==='2-1'?rocket(x,121,10,.88):burst(x,138,1.9)}</g>`:''}`}).join('')
label=id==='2-1'?selected===1957?'Спутник без экипажа':selected===1961?'Первый полёт человека':'На 10 лет позже':v.x<900&&v.y<900?'До нашей эры':'Линия времени'
}else{
let line=lab?v.a[lab.choice]:pred?v.a[b]||'Моя гипотеза':end?v.a[0]:t.title
center=`<g class="flip"><rect x="176" y="54" width="368" height="180" rx="28" fill="#fff" stroke="#42c987" stroke-width="4"/><foreignObject x="185" y="65" width="350" height="160"><div xmlns="http://www.w3.org/1999/xhtml" class="board">${esc(line)}</div></foreignObject></g>`
label=pred?'Твоя версия':end?'Проверяем по правилу':'Лаборатория MIRROR'
}
return `<svg class="stage" viewBox="0 0 720 338" aria-hidden="true"><path d="M0 245Q110 201 213 254T490 249T720 229V338H0" fill="#d2f6d8"/>${back}${burst(96,66,.85)}${burst(626,83,.92,'#24c578')}${center}${kid(88,202,.93,false,action+(speaker==='Боб'?' talk':''),pred&&wrong?'oops':'')}${kid(627,213,.83,true,(end?'jump':'drift')+(speaker==='Пип'?' talk':''))}${text(360,310,String(label).slice(0,45),String(label).length>27?16:21)}</svg>`
}
