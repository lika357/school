import {burst,rocket,planet,tiles} from './stage.js'
export const logo=`<svg width="49" height="49" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="fur" x1="0" x2="1" y2="1"><stop stop-color="#bdf737"/><stop offset=".48" stop-color="#16cd67"/><stop offset="1" stop-color="#00b6ce"/></linearGradient></defs><path fill="url(#fur)" d="M4 35L6 8Q7 1 13 5L25 14Q32 12 39 14L51 5Q58 1 58 8L60 35C62 66 2 66 4 35"/><path d="M13 34Q14 24 24 26L32 29L40 26Q50 24 51 34Q51 46 32 47Q13 46 13 34" fill="#08352a"/><path d="M22 33v5M42 33v5" stroke="white" stroke-width="4" stroke-linecap="round"/><path d="M28 37l3 3 6-7" stroke="#91ff87" stroke-width="2.5" fill="none"/></svg>`
export function cat(){return `<svg class="cover detective" aria-hidden="true" viewBox="0 0 600 445">
<defs>
<linearGradient id="green" x1=".2" y1="0" x2=".72" y2="1"><stop stop-color="#c5ff67"/><stop offset=".47" stop-color="#39e57b"/><stop offset=".92" stop-color="#05aa75"/><stop offset="1" stop-color="#03956b"/></linearGradient>
<linearGradient id="shell" x1=".3" y1="0" x2=".7" y2="1"><stop stop-color="#fff"/><stop offset=".62" stop-color="#ebfff7"/><stop offset="1" stop-color="#a1ddce"/></linearGradient>
<radialGradient id="glass" cx=".28" cy=".2" r=".9"><stop stop-color="#345f62"/><stop offset=".53" stop-color="#103536"/><stop offset="1" stop-color="#062424"/></radialGradient>
<linearGradient id="lens" x2="1" y2="1"><stop stop-color="#bafffa" stop-opacity=".85"/><stop offset=".4" stop-color="#9bf2ff" stop-opacity=".08"/><stop offset="1" stop-color="#35e4ac" stop-opacity=".5"/></linearGradient>
<pattern id="dots" width="19" height="19" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.7" fill="#02aa69" opacity=".32"/></pattern>
</defs>
<circle cx="298" cy="226" r="198" fill="url(#dots)"/>
<ellipse cx="296" cy="225" rx="283" ry="127" transform="rotate(-23 296 225)" fill="none" stroke="#24c37a" stroke-dasharray="7 9" opacity=".7" stroke-width="2"/>
<ellipse cx="296" cy="406" rx="145" ry="14" fill="#00a463" opacity=".13"/>
<g class="levitate">
<path d="M210 336Q116 386 103 300Q95 260 65 270" stroke="url(#green)" stroke-width="34" fill="none" stroke-linecap="round"/>
<g transform="rotate(-8 294 208)">
<rect x="194" y="338" width="71" height="58" rx="29" fill="url(#shell)"/><rect x="314" y="345" width="74" height="60" rx="30" fill="url(#shell)"/>
<path d="M213 228Q135 371 265 377L327 377Q424 367 363 225" fill="url(#green)"/>
<path d="M210 241Q278 339 365 242" stroke="#08704d" stroke-width="9" fill="none"/>
<circle cx="285" cy="307" r="25" fill="#fff"/><path d="M271 308L282 319L302 294" stroke="#00ae6d" stroke-width="8" fill="none" stroke-linecap="round"/>
<path d="M186 314Q97 325 133 244Q151 206 170 245Q159 260 205 261" fill="url(#shell)"/>
<path d="M137 153L144 34Q145 5 170 22L234 65Q276 53 339 68L403 26Q428 9 426 42L432 156C450 299 110 292 137 153" fill="url(#shell)" stroke="#93dbbe" stroke-width="2"/>
<path d="M162 101L165 43L211 76ZM359 80L405 46L409 111Z" fill="url(#green)"/>
<rect x="157" y="95" width="254" height="141" rx="68" fill="url(#glass)" stroke="#bcead9" stroke-width="5"/>
<path d="M188 136Q200 112 248 112" fill="none" stroke="white" stroke-width="7" stroke-linecap="round" opacity=".23"/>
<g class="blink" fill="#95ff98"><rect x="211" y="145" width="25" height="49" rx="13"/><rect x="327" y="140" width="34" height="62" rx="17"/></g>
<path d="M258 188Q271 201 282 187Q293 201 305 188" fill="none" stroke="#a3ffa0" stroke-width="6" stroke-linecap="round"/>
<path d="M189 196l5 -7M199 198l5 -7M376 198l5 -7" stroke="#ffb399" stroke-width="4" stroke-linecap="round"/>
<g class="scope"><path d="M397 237L463 337" stroke="#093b36" stroke-width="36" stroke-linecap="round"/><path d="M406 249L451 316" stroke="#3ed394" stroke-width="20" stroke-linecap="round"/><circle cx="345" cy="169" r="91" fill="url(#lens)" stroke="#0a5342" stroke-width="15"/><circle cx="345" cy="166" r="90" fill="none" stroke="#2ce89a" stroke-width="7"/><path d="M285 135Q299 104 331 103" stroke="#fff" stroke-width="9" opacity=".8" fill="none" stroke-linecap="round"/></g>
<ellipse cx="413" cy="296" rx="39" ry="34" fill="url(#shell)"/><path d="M408 279l15 19M399 290l14 17" stroke="#a6dece" stroke-width="4" stroke-linecap="round"/></g></g>
<g class="drift"><g transform="translate(90 151) rotate(-13)"><rect x="-58" y="-35" width="116" height="70" rx="22" fill="#ffda59"/><text y="12" text-anchor="middle" fill="#222b24" font-size="33" font-weight="800">2+2=5</text></g>
<g transform="translate(502 99) rotate(12)"><path d="M-29 -32H28Q47 -32 47 -13V13Q47 31 25 31H-5L-28 47V31Q-48 30 -48 12V-12Q-48 -32 -29 -32" fill="#7559e8"/><text fill="white" font-size="40" font-weight="800" text-anchor="middle" y="14">?!</text></g></g>
${burst(109,340,1.05,'#1ad67a')}${burst(517,250,.92,'#ffb427')}${burst(302,27,.64,'#22c583')}</svg>`}
export function exhibit(i){
let art=i===0?rocket(0,0,35,1.04):i===1?'<g transform="rotate(-14)">'+tiles(3,3,7,-54,-52,36)+'</g>':'<g transform="rotate(12)">'+planet+'</g>'
return `<svg class="badge" viewBox="-83 -80 166 160" aria-hidden="true">${burst(-55,-27,.5)}${art}${burst(54,39,.46,'#fff')}</svg>`
}
