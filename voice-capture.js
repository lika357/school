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

  function mount(button,input,{status,beforeStart}={}){
    const hint=status||document.createElement('small');
    hint.classList.add('voice-status');
    hint.setAttribute('role','status');
    const widget=document.createElement('div');
    widget.className='voice-widget';
    widget.dataset.state='idle';
    const row=document.createElement('div');
    row.className='voice-row';
    const trigger=document.createElement('span');
    trigger.className='voice-trigger';
    const title=document.createElement('strong');
    title.className='voice-title';
    title.textContent='Диктовка';
    const meter=document.createElement('div');
    meter.className='voice-meter';
    meter.hidden=true;
    meter.setAttribute('aria-hidden','true');
    const wave=document.createElement('span');
    wave.className='voice-wave';
    const bars=Array.from({length:24},()=>{
      const bar=document.createElement('i');
      wave.append(bar);
      return bar;
    });
    const elapsed=document.createElement('span');
    elapsed.textContent='0:00';
    meter.append(wave,elapsed);
    const cancel=document.createElement('button');
    cancel.type='button';
    cancel.className='voice-cancel';
    cancel.textContent='Отменить';
    cancel.hidden=true;
    let job=null;
    button.after(widget);
    button.classList.add('voice-control');
    trigger.append(button);
    row.append(trigger,title,cancel);
    widget.append(row,meter,hint);

    function setState(state,heading,label,icon){
      widget.dataset.state=state;
      title.textContent=heading;
      button.setAttribute('aria-label',label);
      button.disabled=state==='starting'||state==='processing';
      button.innerHTML='<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true">'+icon+'</svg>';
    }
    const micIcon='<rect x="9" y="3" width="6" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 11v1a7 7 0 0 0 14 0v-1M12 19v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
    const stopIcon='<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>';
    setState('idle','Диктовка','Начать диктовку',micIcon);
    hint.textContent='Нажмите на микрофон и говорите';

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
      release(session);
      resetWave(session);
      meter.hidden=cancel.hidden=true;
      setState('idle','Диктовка','Начать диктовку',micIcon);
      hint.textContent=message;
    }
    function resetWave(session){
      cancelAnimationFrame(session.frame);
      widget.style.removeProperty('--voice-energy');
      for(const bar of bars)bar.style.removeProperty('--voice-height');
    }
    function release(session){
      if(session.stream)session.stream.getTracks().forEach(track=>track.stop());
      session.stream=null;
      if(session.context){session.context.close().catch(()=>{});session.context=null}
    }
    function listenToLevel(session,source){
      const analyser=session.context.createAnalyser();
      analyser.fftSize=1024;
      source.connect(analyser);
      const samples=new Float32Array(analyser.fftSize);
      const levels=Array(bars.length).fill(0);
      let level=0,last=0;
      function draw(now){
        if(!active(session)||session.processing)return;
        session.frame=requestAnimationFrame(draw);
        if(!session.recording||now-last<42)return;
        last=now;
        analyser.getFloatTimeDomainData(samples);
        const rms=Math.sqrt(samples.reduce((sum,value)=>sum+value*value,0)/samples.length);
        const measured=Math.min(1,Math.max(0,(rms-.007)*10));
        level+=(measured-level)*(measured>level?.7:.3);
        levels.shift();
        levels.push(level);
        widget.style.setProperty('--voice-energy',level.toFixed(3));
        bars.forEach((bar,i)=>bar.style.setProperty('--voice-height',levels[i].toFixed(3)));
      }
      session.frame=requestAnimationFrame(draw);
    }
    async function browserLevel(session){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio||!navigator.mediaDevices?.getUserMedia)return;
      const context=new Audio();
      session.context=context;
      await context.resume();
      if(!active(session)||session.processing)return;
      const stream=await navigator.mediaDevices.getUserMedia({audio:true});
      if(!active(session)||session.processing){stream.getTracks().forEach(track=>track.stop());return}
      session.stream=stream;
      listenToLevel(session,context.createMediaStreamSource(stream));
    }
    function onAir(session){
      if(!active(session))return;
      session.recording=true;
      session.started=performance.now();
      meter.hidden=false;
      elapsed.textContent='0:00';
      setState('recording','Идёт запись','Остановить диктовку',stopIcon);
      hint.textContent='Нажмите на квадрат, чтобы получить текст';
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
      resetWave(session);
      meter.hidden=true;
      setState('processing','Распознаём речь','Распознаём речь',micIcon);
      hint.textContent='Текст появится в поле ввода';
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
      const source=context.createMediaStreamSource(stream);
      source.connect(worklet);
      listenToLevel(session,source);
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
        release(session);
        try{recognition.stop()}catch{clearUI(session,'Запись остановлена.')}
      };
      try{
        recognition.start();
        if(active(session))browserLevel(session).catch(()=>release(session));
      }catch(error){clearUI(session,microphoneError(error.name))}
    }
    button.onclick=()=>{
      if(job){job.stop?.();return}
      window.activeMirrorMic?.abort();
      beforeStart?.();
      const session={base:input.value.trim(),request:new AbortController()};
      session.abort=()=>{
        if(!active(session))return;
        clearUI(session,'Запись отменена.');
        session.request.abort();
        try{session.recognition?.abort()}catch{}
        updateText(session,'');
      };
      job=window.activeMirrorMic=session;
      cancel.hidden=false;
      setState('starting','Диктовка','Подключаем микрофон',micIcon);
      hint.textContent='Подключаем микрофон…';
      if(localSpeech&&navigator.mediaDevices?.getUserMedia&&(window.AudioContext||window.webkitAudioContext)
        &&typeof AudioWorkletNode==='function'){
        localRecording(session).catch(error=>{release(session);clearUI(session,microphoneError(error.name));});
      }else browserRecording(session);
    };
    cancel.onclick=()=>job?.abort();
    return button;
  }
  window.addEventListener('pagehide',()=>window.activeMirrorMic?.abort());
  window.MirrorVoice={mount};
})();
