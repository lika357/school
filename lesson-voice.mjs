import {execFile,spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {access,mkdir,mkdtemp,readFile,realpath,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {basename,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {promisify} from 'node:util';

const root=fileURLToPath(new URL('.',import.meta.url));
const store=join(root,'.lesson-packs');
const repository='https://github.com/lika357/school.git';
const branch='refs/heads/lesson-audio';
const rawBase='https://raw.githubusercontent.com/lika357/school';
const packLimit=8*1024*1024;
const allowedId=/^[a-f0-9]{32}$/;
const run=promisify(execFile);
const ttsScript=join(root,'create_lesson_voice.py');
const lessonFields=['title','question','answer','explanation','scenes','prop','prediction','debate','check','routes'];
const short=(text,limit)=>text.length>limit?text.slice(0,limit-1)+'…':text;
let voiceJob=false;
let publishing=Promise.resolve();

export function voiceError(status,publicMessage){
 return Object.assign(Error(publicMessage),{status,publicMessage});
}

function spokenLines(lesson){
 const result=new Map();
 const add=(speaker,text,emotion)=>{
  const cleaned=text.trim();
  if(cleaned)result.set(speaker+'|'+cleaned,{speaker,text:cleaned,emotion});
 };
 for(const entry of [...lesson.scenes,...lesson.routes.flatMap(route=>route.scenes)]){
  if(entry.speaker!=='narrator')add(entry.speaker,entry.line,entry.emotion||'calm');
 }
 const {debate,check}=lesson;
 add('pik',debate.claim,'confident');
 add('pik',('Хм, давай ещё проверим. '+debate.counterQuestion).slice(0,240),'skeptical');
 add('pik',('Мрр, проверим ещё одну вещь. '+debate.hint).slice(0,240),'curious');
 add('pik','Мрр, убедил! '+short(lesson.explanation,200),'joyful');
 add('lea',debate.hint.slice(0,230),'curious');
 add('lea',check.hint.slice(0,230),'curious');
 add('lea',check.explanation.slice(0,230),'joyful');
 return [...result.values()];
}

async function synthesisSettings(){
 const appdata=process.env.APPDATA||'';
 const installation=join(appdata,'MIRROR-Final');
 const python=process.env.MIRROR_TTS_PYTHON||join(installation,'voice-env','Scripts','python.exe');
 const model=process.env.MIRROR_TTS_MODEL||join(installation,'voice-model','v4_ru.pt');
 const encoder=process.env.MIRROR_TTS_ENCODER||join(root,'..','..','mirror-site-release','film-voices-encoder');
 try{await Promise.all([access(python),access(model),access(encoder)])}
 catch{throw voiceError(503,'Движок озвучки на этом компьютере недоступен. Проверьте установку голосов MIRROR.')}
 return {python,model,encoder};
}

function synthesize(lines,{python,model,encoder}){
 return new Promise((resolve,reject)=>{
  const child=spawn(python,['-X','utf8',ttsScript,model,encoder],{
   windowsHide:true,stdio:['pipe','pipe','ignore']
  });
  let bytes=0;
  const chunks=[];
  const timer=setTimeout(()=>{
   child.kill();
   reject(voiceError(504,'Озвучка заняла слишком много времени. Попробуйте создать урок ещё раз.'));
  },105000);
  child.stdout.on('data',chunk=>{
   bytes+=chunk.length;
   if(bytes>packLimit){
    child.kill();
    reject(voiceError(422,'Записи получились слишком длинными. Сократите урок и попробуйте ещё раз.'));
   }else chunks.push(chunk);
  });
  child.stdin.on('error',()=>{});
  child.on('error',()=>{
   clearTimeout(timer);
   reject(voiceError(503,'Не удалось запустить движок озвучки.'));
  });
  child.on('close',code=>{
   clearTimeout(timer);
   if(code!==0){reject(voiceError(502,'Движок не смог озвучить реплики. Попробуйте ещё раз.'));return;}
   try{resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))}catch{
    reject(voiceError(502,'Движок вернул неполные записи.'));
   }
  });
  child.stdin.end(JSON.stringify(lines),'utf8');
 });
}

export async function createLessonVoice(input){
 if(voiceJob)throw voiceError(429,'Озвучивается другой урок. Попробуйте через несколько секунд.');
 if(!globalThis.MirrorDraft.valid(input,true)||input.explanation.length>1000||
    !Array.isArray(input.routes)||input.routes.length!==2||
    !input.routes.every(route=>Array.isArray(route?.scenes)&&route.scenes.length===4&&
       route.scenes.every(line=>['mir','lea','pik'].includes(line?.speaker)&&
        typeof line.line==='string'&&line.line.trim()&&line.line.length<=160))){
  throw voiceError(422,'В уроке не хватает готовых реплик для озвучки.');
 }
 voiceJob=true;
 try{
  const lesson=Object.fromEntries(lessonFields.map(key=>[key,input[key]]));
  const lines=spokenLines(lesson);
  const clips=await synthesize(lines,await synthesisSettings());
  if(!Array.isArray(clips)||clips.length!==lines.length||clips.some((clip,i)=>
   clip.speaker!==lines[i].speaker||clip.text!==lines[i].text||
   clip.mime!=='audio/mpeg'||typeof clip.base64!=='string'||clip.base64.length<64)){
   throw voiceError(502,'Движок вернул неполные записи.');
  }
  const id=randomUUID().replace(/-/g,'');
  await mkdir(store,{recursive:true});
  await writeFile(join(store,id+'.json'),JSON.stringify({version:'1.0',lesson,clips}),{flag:'wx'});
  return id;
 }finally{voiceJob=false;}
}

export async function readLessonVoice(id){
 if(!allowedId.test(id))throw voiceError(404,'Аудиоурок не найден.');
 try{return await readFile(join(store,id+'.json'));}
 catch{throw voiceError(404,'Аудиоурок не найден. Создайте его заново.');}
}

async function git(directory,args){
 const {GIGACHAT_CREDENTIALS,GATEWAY_SECRET,...childEnv}=process.env;
 return run('git',['-c','core.fsmonitor=false','-C',directory,...args],{
  env:{...childEnv,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'Never'},
  windowsHide:true,timeout:35000,maxBuffer:64000
 });
}

async function publishPack(id){
 const data=await readLessonVoice(id);
 const temporaryRoot=await realpath(tmpdir());
 const directory=await mkdtemp(join(temporaryRoot,'mirror-lesson-publish-'));
 try{
  await git(directory,['init','-q','--template=']);
  let remote;
  try{remote=(await git(directory,['ls-remote','--exit-code',repository,branch])).stdout.trim();}
  catch(error){if(error.code!==2)throw error;}
  if(remote){
   await git(directory,['fetch','-q','--depth=1',repository,branch]);
   await git(directory,['switch','-q','--detach','FETCH_HEAD']);
  }
  const file=id+'.json';
  const existing=await readFile(join(directory,file)).catch(error=>{if(error.code!=='ENOENT')throw error;});
  if(existing&&!existing.equals(data))throw voiceError(409,'Файл опубликованного урока отличается от предпросмотра.');
  if(!existing){
   await writeFile(join(directory,file),data,{flag:'wx'});
   await git(directory,['add','--',file]);
   await git(directory,['commit','-qm','Publish voiced MIRROR lesson']);
  }
  const commit=(await git(directory,['rev-parse','HEAD'])).stdout.trim();
  if(!existing)await git(directory,['push','-q',repository,'HEAD:'+branch]);
  const url=rawBase+'/'+commit+'/'+file;
  for(let attempt=0;attempt<5;attempt++){
   const result=await fetch(url,{headers:{Range:'bytes=0-31'},signal:AbortSignal.timeout(6000)}).catch(()=>null);
   if(result?.ok){await result.body?.cancel();return commit;}
   if(result)await result.body?.cancel();
   await new Promise(resolve=>setTimeout(resolve,900));
  }
  throw voiceError(502,'GitHub ещё не отдаёт записи. Попробуйте опубликовать урок ещё раз.');
 }catch(error){
  if(error.publicMessage)throw error;
  throw voiceError(502,'Не удалось опубликовать озвучку. Проверьте доступ Git к репозиторию School и повторите публикацию.');
 }finally{
  const resolved=await realpath(directory).catch(()=>null);
  if(resolved&&dirname(resolved)===temporaryRoot&&basename(resolved).startsWith('mirror-lesson-publish-')){
   await rm(resolved,{recursive:true,force:true}).catch(()=>{});
  }
 }
}

const published=new Map();
export function publishLessonVoice(id){
 if(!allowedId.test(id))return Promise.reject(voiceError(404,'Аудиоурок не найден.'));
 if(published.has(id))return published.get(id);
 const job=publishing.then(()=>publishPack(id));
 publishing=job.catch(()=>{});
 published.set(id,job);
 job.catch(()=>published.delete(id));
 return job;
}
