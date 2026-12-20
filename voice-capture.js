/* One dictation control shared by student and teacher screens. */
(() => {
  const local = ['127.0.0.1','localhost'].includes(location.hostname);
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  let localSpeech=false;
  if(local)fetch('/api/status').then(r=>r.json()).then(status=>{localSpeech=status.speech===true}).catch(()=>{});

  function packAudio(chunks,rate){
    const count=chunks.reduce((sum,chunk)=>sum+chunk.length,0);
    const audio=new Float32Array(count);
    let at=0;
    for(const chunk of chunks){audio.set(chunk,at);at+=chunk.length}
    const ratio=rate/16000;
    const out=new Int16Array(Math.floor(count/ratio));
    for(let i=0;i<out.length;i++){
      const left=Math.floor(i*ratio),right=Math.min(count,Math.max(left+1,Math.floor((i+1)*ratio)));
      let sum=0;
      for(let j=left;j<right;j++)sum+=audio[j];
      out[i]=Math.round(Math.max(-1,Math.min(1,sum/(right-left)))*32767);
    }
    return out;
  }

  function mount(button,input,{status,compact=false}={}){
    const hint=status||document.createElement('small');
    hint.classList.add('voice-status');
    hint.setAttribute('role','status');
    const order=document.createElement('span');
    order.className='voice-meter';
    order.hidden=true;
    order.setAttribute('aria-hidden','true');
    const dot=document.createElement('span');
    dot.className='voice-pulse';
    const elapsed=document.createElement('span');
    elapsed.textContent='0:00';
    order.append(dot,elapsed);
    const cancel=document.createElement('button');
    cancel.type='button';
    cancel.className='voice-cancel';
    cancel.textContent='Отменить';
    cancel.hidden=true;
    const resting=compact?'🎙':'🎙 Надиктовать';
    let job=null;
    button.textContent=resting;
    button.setAttribute('aria-label','Начать диктовку');
    button.setAttribute('aria-pressed','false');
    button.after(order,cancel);
    if(!status)cancel.after(hint);

    function active(session){return job===session}
    function updateText(session,words){
      const combined=[session.base,words.trim()].filter(Boolean).join(' ');
      input.value=combined.slice(0,input.maxLength>0?input.maxLength:1200);
      input.dispatchEvent(new Event('input',{bubbles:true}));
    }
    function clearUI(session,message){
      if(!active(session))return;
      clearInterval(session.clock);
      if(window.activeMirrorMic===session)window.activeMirrorMic=null;
      job=null;
      order.hidden=cancel.hidden=true;
      button.disabled=false;
      button.textContent=resting;
      button.setAttribute('aria-label','Начать диктовку');
      button.setAttribute('aria-pressed','false');
      hint.textContent=message;
    }
    function release(session){
      if(session.stream)session.stream.getTracks().forEach(track=>track.stop());
      session.stream=null;
      if(session.context){session.context.close().catch(()=>{});session.context=null}
    }
    function onAir(session){
      if(!active(session))return;
      session.recording=true;
      session.started=performance.now();
      order.hidden=false;
      elapsed.textContent='0:00';
      button.textContent='■ Стоп';
      button.setAttribute('aria-label','Остановить диктовку');
      button.setAttribute('aria-pressed','true');
      hint.textContent='Микрофон включён.';
      session.clock=setInterval(()=>{
        const seconds=Math.floor((performance.now()-session.started)/1000);
        elapsed.textContent='0:'+String(seconds).padStart(2,'0');
        if(seconds>=30)session.stop();
      },200);
    }
    function processing(session){
      if(!active(session)||session.processing)return false;
      session.processing=true;
      clearInterval(session.clock);
      button.disabled=true;
      button.textContent='Распознаём…';
      button.setAttribute('aria-pressed','false');
      hint.textContent='Запись остановлена. Распознаём речь.';
      return true;
    }
    function microphoneError(error){
      return ['NotAllowedError','PermissionDeniedError','not-allowed','service-not-allowed'].includes(error)
        ?'Разреши доступ к микрофону в настройках сайта.'
        :['NotFoundError','DevicesNotFoundError','audio-capture'].includes(error)
         ?'Микрофон не найден. Проверь подключение.'
         :'Диктовка прервалась. Попробуй ещё раз.';
    }
    async function localRecording(session){
      const Audio = window.AudioContext || window.webkitAudioContext;
      const context=new Audio();
      session.context=context;
      await context.resume();
      const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true}});
      if(!active(session)){stream.getTracks().forEach(track=>track.stop());return}
      session.stream=stream;
      await context.audioWorklet.addModule('pcm-worklet.js');
      if(!active(session))return;
      const chunks=[];
      const worklet=new AudioWorkletNode(context,'mirror-pcm');
      let flush;
      worklet.port.onmessage=({data})=>{
        if(data==='done'){flush?.();return}
        if(active(session))chunks.push(data);
      };
      session.stop=async()=>{
        if(!processing(session))return;
        try{
          await new Promise(resolve=>{
            flush=resolve;
            worklet.port.postMessage('stop');
            setTimeout(resolve,300);
          });
          release(session);
          if(!active(session))return;
          const buffer=packAudio(chunks,context.sampleRate);
          if(buffer.length<320){clearUI(session,'Запись слишком короткая.');return}
          const response=await fetch('/api/speech',{method:'POST',
            headers:{'Content-Type':'application/octet-stream'},body:buffer,signal:session.request.signal});
          if(!response.ok)throw Error('Transcription failed');
          const result=await response.json();
          if(!active(session))return;
          const words=typeof result.text==='string'?result.text.trim():'';
          if(words)updateText(session,words);
          clearUI(session,words?'Проверь распознанный текст.':'Речь не распознана. Попробуй ещё раз.');
        }catch{clearUI(session,'Не удалось распознать запись. Попробуй ещё раз.')}
      };
      context.createMediaStreamSource(stream).connect(worklet);
      worklet.connect(context.destination);
      onAir(session);
    }

    function browserRecording(session){
      if(!Speech){clearUI(session,'В этом браузере нет диктовки. Можно открыть урок в Chrome или Edge либо ввести текст.');return}
      const recognition=new Speech();
      session.recognition=recognition;
      recognition.lang='ru-RU';
      recognition.continuous=true;
      recognition.interimResults=true;
      let words='';
      recognition.onstart=()=>onAir(session);
      recognition.onresult=event=>{
        if(!active(session))return;
        words=Array.from(event.results,result=>result[0].transcript.trim()).filter(Boolean).join(' ');
        updateText(session,words);
      };
      recognition.onerror=event=>{
        if(active(session))clearUI(session,event.error==='no-speech'?'Речь не распознана. Попробуй ещё раз.':microphoneError(event.error));
      };
      recognition.onend=()=>clearUI(session,words?'Проверь распознанный текст.':'Речь не распознана. Попробуй ещё раз.');
      session.stop=()=>{
        if(!processing(session))return;
        try{recognition.stop()}catch{clearUI(session,'Запись остановлена.')}
      };
      try{recognition.start()}catch(error){clearUI(session,microphoneError(error.name))}
    }
    button.onclick=()=>{
      if(job){job.stop?.();return}
      window.activeMirrorMic?.abort();
      const session={base:input.value.trim(),request:new AbortController()};
      session.abort=()=>{
        if(!active(session))return;
        clearUI(session,'Запись отменена.');
        session.request.abort();
        release(session);
        try{session.recognition?.abort()}catch{}
        updateText(session,'');
      };
      job=window.activeMirrorMic=session;
      cancel.hidden=false;
      hint.textContent='Подключаем микрофон…';
      if(localSpeech&&navigator.mediaDevices?.getUserMedia&&(window.AudioContext||window.webkitAudioContext)
        &&typeof AudioWorkletNode==='function'){
        localRecording(session).catch(error=>{release(session);clearUI(session,microphoneError(error.name));});
      }else browserRecording(session);
    };
    cancel.onclick=()=>job?.abort();
    return button;
  }
  window.MirrorVoice={mount};
})();
