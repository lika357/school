/* MIRROR visual runtime v1.0 — pure SVG, no network, no eval.
   Assets come from a trusted local catalog; scene JSON is data only. */
(function(global){
'use strict';
const NS='http://www.w3.org/2000/svg';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,u)=>typeof a==='number'&&typeof b==='number'?a+(b-a)*u:(u<.5?a:b);
const ease=u=>u*u*(3-2*u);
const mix=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
const lookup=(track,t)=>{let i=0;while(i+1<track.length&&track[i+1].at<=t)i++;const b=track[i],a=track[Math.max(0,i-1)],u=i&&b.transition?ease(clamp((t-b.at)/b.transition,0,1)):1;return{a,b,u};};
function n(tag,attrs={}){const e=document.createElementNS(NS,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);return e;}
function importSVG(source){const doc=new DOMParser().parseFromString(source,'image/svg+xml');if(doc.querySelector('parsererror'))throw Error('Invalid trusted asset SVG');return document.importNode(doc.documentElement,true);}
function validateScene(scene,catalog){
 const fail=x=>{throw Error(x)};const finite=(n,min,max)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;const int=(n,min,max)=>Number.isInteger(n)&&finite(n,min,max);const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);const shape=(o,keys)=>{if(!o||typeof o!=='object'||Array.isArray(o)||Object.keys(o).length!==keys.length||keys.some(k=>!own(o,k)))fail('Неверные поля: '+keys.join(', '));};const id=x=>typeof x==='string'&&/^[a-z][a-z0-9_]{0,31}$/.test(x);
 shape(scene,['version','id','title','durationMs','background','actors','objects','camera','captions']);if(scene.version!=='1.0'||!id(scene.id)||typeof scene.title!=='string'||scene.title.length>240||!int(scene.durationMs,1000,30000)||!own(catalog.backgrounds,scene.background))fail('Некорректный заголовок сцены');
 const array=(a,min,max)=>{if(!Array.isArray(a)||a.length<min||a.length>max)fail('Некорректный размер массива')};
 array(scene.actors,1,3);array(scene.objects,0,12);array(scene.camera,1,30);array(scene.captions,0,40);
 const ids=new Set(),props=scene.objects.filter(o=>own(catalog.props,o.asset)).length,fx=scene.objects.filter(o=>own(catalog.effects,o.asset)).length;if(props>8||fx>4)fail('Лимит реквизита');
 const track=(tr,keys,fn)=>{array(tr,1,80);tr.forEach((v,i)=>{shape(v,keys);if(!int(v.at,0,scene.durationMs)||!int(v.transition,0,4000)||v.at+v.transition>scene.durationMs||(i===0&&(v.at!==0||v.transition!==0))||(i>0&&v.at<=tr[i-1].at)||(i+1<tr.length&&v.at+v.transition>tr[i+1].at))fail('Некорректный таймлайн');fn(v);});};
 const unique=o=>{if(!id(o.id)||ids.has(o.id))fail('ID повторяется или некорректен');ids.add(o.id);};
 for(const a of scene.actors){shape(a,['id','character','track']);unique(a);if(!own(catalog.characters,a.character))fail('Неизвестный герой');track(a.track,['at','transition','x','y','scale','facing','emotion','pose','mouth','look'],k=>{if(!finite(k.x,-300,1260)||!finite(k.y,-100,680)||!finite(k.scale,.15,2)||![-1,1].includes(k.facing)||!own(catalog.emotions,k.emotion)||!catalog.characters[a.character].supportedPoses.includes(k.pose)||!['auto','emotion',...catalog.mouths].includes(k.mouth)||!Array.isArray(k.look)||k.look.length!==2||!k.look.every(v=>finite(v,-6,6)))fail('Некорректное состояние героя: '+a.id);});}
 for(const a of scene.objects){shape(a,['id','asset','layer','track',...(own(a,'attachments')?['attachments']:[])]);unique(a);if(own(a,'attachments')){array(a.attachments,0,12);a.attachments.forEach((v,i)=>{shape(v,['from','to','actor','hand','dx','dy']);if(!int(v.from,0,scene.durationMs)||!int(v.to,1,scene.durationMs)||v.from>=v.to||!scene.actors.some(actor=>actor.id===v.actor)||!['L','R'].includes(v.hand)||!finite(v.dx,-100,100)||!finite(v.dy,-100,100)||(i&&v.from<a.attachments[i-1].to))fail('Неверная привязка реквизита');});}if(!own(catalog.props,a.asset)&&!own(catalog.effects,a.asset)||!['front','behind'].includes(a.layer))fail('Неизвестный объект');track(a.track,['at','transition','x','y','scale','rotation','opacity'],k=>{if(!finite(k.x,-300,1260)||!finite(k.y,-100,680)||!finite(k.scale,.05,3)||!finite(k.rotation,-360,360)||!finite(k.opacity,0,1))fail('Некорректный объект');});}
 track(scene.camera,['at','transition','preset'],k=>{if(!own(catalog.cameraPresets,k.preset))fail('Неизвестная камера');});
 scene.captions.forEach((c,i)=>{shape(c,['start','end','speaker','text']);if(!int(c.start,0,scene.durationMs)||!int(c.end,0,scene.durationMs)||c.start>=c.end||i&&c.start<scene.captions[i-1].end||!['mir','lea','pik','narrator'].includes(c.speaker)||typeof c.text!=='string'||c.text.length>240)fail('Некорректные субтитры');});return true;
}

function drawPortions(parent, name, t) {
 const progress = clamp((t-9200)/850,0,1);
 const opacity = Math.min(progress*1.6,clamp((12400-t)/370,0,1));
 parent.setAttribute('opacity',opacity);
 if (!opacity) return;
 const yellow='#ffc879', green='#8bffc1', stroke='#164435';
 const wedge=(x,y,r,a,b,color)=>{
  const angle=i=>i*Math.PI/4-Math.PI/2;
  const point=i=>[x+r*Math.cos(angle(i)),y+r*Math.sin(angle(i))].join(' ');
  return n('path',{d:'M'+x+' '+y+' L'+point(a)+' A'+r+' '+r+' 0 '+Number(b-a>4)+' 1 '+point(b)+' Z',fill:color,stroke,'stroke-width':2});
 };
 const panel=n('rect',{x:350,y:208,width:260,height:121,rx:23,fill:'#14362b',stroke:'#9aebbb','stroke-width':2});
 const renderText=(x,y,value)=>{const label=n('text',{x,y,'text-anchor':'middle',fill:'#fff','font-size':15,'font-weight':700});label.textContent=value;return label};
 parent.replaceChildren(panel);
 if(name==='f01_numerator'){
  const refined=progress>.45;
  for(let i=0;i<8;i++)parent.append(wedge(414,262,39,i,i+1,i<3?green:'#397356'));
  const step=refined?1:2;
  for(let i=0;i<8;i+=step)parent.append(wedge(546,262,39,i,i+step,i<4?yellow:'#397356'));
  parent.append(renderText(414,317,'3/8'),renderText(546,317,refined?'4/8 = 2/4':'2/4'));
 }else{
  const x=416+106*progress;
  parent.append(wedge(522,280,53,0,2,yellow),wedge(x,280,53,0,1,green));
  const overlap=progress>.94;
  parent.append(renderText(overlap?480:416,317,overlap?'1/4 = 1/8 + 1/8':'1/8'));
  if(!overlap)parent.append(renderText(554,317,'1/4'));
 }
}

class Player{
 constructor({stage,catalog,presets,assets,onFrame=()=>{}}){this.stage=stage;this.catalog=catalog;this.presets=presets;this.assets=assets;this.onFrame=onFrame;this.scene=null;this.time=0;this.playing=false;this.raf=0;this.last=null;}
 load(scene){validateScene(scene,this.catalog);this.pause();this.scene=scene;this.time=0;this.stage.replaceChildren();const bg=importSVG(this.assets[scene.background]);bg.setAttribute('width',960);bg.setAttribute('height',540);this.stage.append(bg);this.objects=[];this.actors=[];const addObj=o=>{const el=n('g',{'data-instance':o.id}),img=importSVG(this.assets[o.asset]),meta=this.catalog.props[o.asset];const vb=(img.getAttribute('viewBox')||'0 0 160 160').split(' ').map(Number);img.setAttribute('width',vb[2]);img.setAttribute('height',vb[3]);const anchor=meta?meta.anchor:[80,80];img.setAttribute('x',-anchor[0]);img.setAttribute('y',-anchor[1]);el.append(img);this.stage.append(el);this.objects.push({data:o,el,img});};
 scene.objects.filter(o=>o.layer==='behind').forEach(addObj);
 for(const a of scene.actors){const el=n('g',{'data-instance':a.id}),shadow=n('ellipse',{cx:0,cy:0,rx:52,ry:9,fill:'#253144',opacity:.14}),rig=n('g'),img=importSVG(this.assets[a.character]);const anchor=this.catalog.characters[a.character].anchor;img.setAttribute('x',-anchor[0]);img.setAttribute('y',-anchor[1]);img.setAttribute('width',360);img.setAttribute('height',420);rig.append(img);el.append(shadow,rig);this.stage.append(el);const parts={};img.querySelectorAll('[data-part]').forEach(p=>parts[p.getAttribute('data-part')]=p);this.actors.push({data:a,el,rig,img,parts});}
 scene.objects.filter(o=>o.layer==='front').forEach(addObj);this.portions=null;if(['f01_numerator','f01_denominator'].includes(scene.id)){this.portions=n('g',{'aria-hidden':'true','pointer-events':'none'});this.stage.append(this.portions);}this.render(0);}
 render(t,articulationTime=t){if(!this.scene)return;this.time=clamp(t,0,this.scene.durationMs);const c=this.catalog,p=this.presets;let caption=this.scene.captions.find(s=>t>=s.start&&t<s.end)||null;
 for(const item of this.actors){const{a,b,u}=lookup(item.data.track,t);const e1=p.emotions[a.emotion],e2=p.emotions[b.emotion],p1=p.poses[a.pose],p2=p.poses[b.pose],e=mix(e1,e2,u),pose=mix(p1,p2,u);const char=c.characters[item.data.character],cur=u<.5?a:b;const x=lerp(a.x,b.x,u),y=lerp(a.y,b.y,u),scale=lerp(a.scale,b.scale,u);const walking=cur.pose==='walk_a'||cur.pose==='walk_b';if(walking){const phase=Math.sin(t/105);pose[4]+=phase*12;pose[6]-=phase*12;pose[0]-=phase*9;pose[2]+=phase*9;}item.el.setAttribute('transform',`translate(${x} ${y}) scale(${scale})`);item.rig.setAttribute('transform',`scale(${cur.facing} 1)`);const part=item.parts,tr=(name,value)=>part[name].setAttribute('transform',value);const breath=this.quietCamera?0:Math.sin(t/580+this.actors.indexOf(item)*2)*1.1;let listener=caption&&caption.speaker!==item.data.character&&caption.speaker!=='narrator';let nod=listener&&!this.quietCamera?Math.sin(t/420)*1.8:0;
 tr('body',`translate(0 ${pose[9]+breath}) translate(${char.anchor[0]} ${char.anchor[1]}) rotate(${pose[8]}) scale(${pose[10]} ${pose[11]}) translate(${-char.anchor[0]} ${-char.anchor[1]})`);tr('head',`rotate(${e[6]+nod+(this.quietCamera?0:Math.sin(t/900+this.actors.indexOf(item))*1.2)} ${char.head[0]} ${char.head[1]})`);
 const blink=(t+this.actors.indexOf(item)*1100)%4400;const eyeMode=['joy','laugh'].includes(cur.emotion)?'happy':cur.emotion==='sleepy'||(blink>4200&&blink<4350)?'closed':'open';
 for(let i=0;i<2;i++){const side=i===0?'L':'R',[ex,ey]=char.eyes[i],[bx,by]=char.brows[i],[sx,sy]=char.shoulders[i],[hx,hy]=char.hips[i];tr('eye'+side,`translate(${ex} ${ey}) scale(1 ${eyeMode==='open'?Math.max(.08,e[0]):1})`);part['eye'+side].querySelectorAll('[data-eye-mode]').forEach(z=>z.setAttribute('display',z.getAttribute('data-eye-mode')===eyeMode?'inline':'none'));let speaker=caption&&this.actors.find(q=>q.data.character===caption.speaker),gx=lerp(a.look[0],b.look[0],u),gy=lerp(a.look[1],b.look[1],u);if(speaker&&speaker!==item&&gx===0&&gy===0){let st=lookup(speaker.data.track,t);gx=clamp((lerp(st.a.x,st.b.x,st.u)-x)/70,-4,4)*cur.facing;}tr('pupil'+side,`translate(${gx} ${gy})`);tr('brow'+side,`translate(${bx} ${by+e[3]}) rotate(${e[1+i]})`);tr('arm'+side,`translate(${sx} ${sy}) rotate(${pose[i*2]})`);tr('fore'+side,`translate(0 ${char.arm}) rotate(${pose[i*2+1]})`);tr('leg'+side,`translate(${hx} ${hy}) rotate(${pose[4+i*2]})`);tr('shin'+side,`translate(0 ${char.leg}) rotate(${pose[5+i*2]})`);const hand=(cur.pose==='point_left'&&side==='L'||['point_right','explain'].includes(cur.pose)&&side==='R')?'point':cur.pose==='hold'?'grip':'relaxed';part['hand'+side].querySelectorAll('[data-hand]').forEach(z=>z.setAttribute('display',z.getAttribute('data-hand')===hand?'inline':'none'));}
 if(char.kind==='cat')tr('tail',`translate(221 283) rotate(${pose[12]+Math.sin(t/390)*6})`);part.blush.setAttribute('opacity',e[8]);let mouth=cur.mouth==='emotion'?e[7]:cur.mouth;if(mouth==='auto'){const seq=['mbp','a','e','o','a','fv','rest'];mouth=caption&&caption.speaker===item.data.character&&(!this.audioActive||this.audioActive(caption))?seq[Math.floor(articulationTime/135)%seq.length]:e[7];}part.mouth.querySelectorAll('[data-mouth]').forEach(z=>z.setAttribute('display',z.getAttribute('data-mouth')===mouth?'inline':'none'));}
 for(const item of this.objects){const{a,b,u}=lookup(item.data.track,t),g=k=>lerp(a[k],b[k],u);let ox=g('x'),oy=g('y');let bind=item.data.attachments?.find(v=>t>=v.from&&t<v.to);if(bind){let actor=this.actors.find(a=>a.data.id===bind.actor),hand=actor?.parts['hand'+bind.hand];try{let m=this.stage.getScreenCTM().inverse().multiply(hand.getScreenCTM());let pt=new DOMPoint(bind.dx,bind.dy).matrixTransform(m);if(Number.isFinite(pt.x)&&Number.isFinite(pt.y)){ox=pt.x;oy=pt.y}}catch{}}item.position=[ox,oy];item.el.setAttribute('transform',`translate(${ox} ${oy}) rotate(${g('rotation')}) scale(${g('scale')})`);item.el.setAttribute('opacity',g('opacity'));}
 if(this.portions)drawPortions(this.portions,this.scene.id,t);
 const cam=lookup(this.scene.camera,t);const frame=(preset)=>{if(preset==='wide')return c.cameraPresets.wide;let focus=preset==='left'?this.actors.find(x=>x.data.character==='mir'):preset==='right'?this.actors.find(x=>x.data.character==='lea'):preset==='pik'?this.actors.find(x=>x.data.character==='pik'):null;if(focus){let k=lookup(focus.data.track,t),x=lerp(k.a.x,k.b.x,k.u),y=lerp(k.a.y,k.b.y,k.u),scale=lerp(k.a.scale,k.b.scale,k.u),meta=c.characters[focus.data.character],w=focus.data.character==='pik'?560:640,h=w*9/16,cy=y-(meta.anchor[1]-(meta.eyes[0][1]+meta.head[1])/2)*scale;return [clamp(x-w/2,0,960-w),clamp(cy-h/2,0,540-h),w,h]}if(preset==='evidence'&&this.objects.length){let objs=this.objects.filter(o=>!c.effects[o.data.asset]);if(objs.length){let xy=objs.map(o=>o.position||[480,270]),x=xy.reduce((a,b)=>a+b[0],0)/xy.length,y=xy.reduce((a,b)=>a+b[1],0)/xy.length,w=Math.min(960,Math.max(640,Math.max(...xy.map(p=>p[0]))-Math.min(...xy.map(p=>p[0]))+240)),h=w*9/16;return [clamp(x-w/2,0,960-w),clamp(y-h/2,0,540-h),w,h]}}return c.cameraPresets[preset]||c.cameraPresets.wide};this.stage.setAttribute('viewBox',(this.quietCamera?c.cameraPresets.wide:mix(frame(cam.a.preset),frame(cam.b.preset),cam.u)).join(' '));this.onFrame({time:this.time,duration:this.scene.durationMs,caption,playing:this.playing});}
 play(){if(this.playing||!this.scene)return;if(this.time>=this.scene.durationMs)this.render(0);this.playing=true;this.last=null;this.render(this.time);const loop=now=>{if(!this.playing)return;if(this.last!==null){let next=this.time+Math.min(now-this.last,100),cap=this.scene.captions.find(s=>this.time>=s.start&&this.time<s.end);
 if(cap){
  const speechTime=this.captionClock?.(cap,now);
  if(Number.isFinite(speechTime))next=Math.max(this.time,speechTime);
  if(this.captionFinished?.(cap)&&this.time>=cap.start+450)next=Math.max(next,cap.end);
  if(next>=cap.end&&this.holdSpeech?.(cap))next=Math.max(this.time,cap.end-1);
 }
 const captions=this.scene.captions
 if(captions.length&&!captions.some(c=>next>=c.start&&next<c.end)){
  const previous=captions.findLast(c=>c.end<=next)
  const upcoming=captions.find(c=>c.start>next)
  const gapStart=previous?.end??0
  const gapEnd=upcoming?.start??this.scene.durationMs
  if(gapEnd-gapStart>400&&next>=gapStart+180){
   next=Math.max(next,gapEnd-(upcoming?100:0))
  }
 }
 this.render(next,now)}this.last=now;if(this.time>=this.scene.durationMs){this.pause();this.render(this.scene.durationMs);}else this.raf=requestAnimationFrame(loop);};this.raf=requestAnimationFrame(loop);}
 pause(){this.playing=false;if(this.raf)cancelAnimationFrame(this.raf);this.last=null;}
 seek(t){this.render(t);}
}
global.MirrorVisual={Player,validateScene};
})(window);
