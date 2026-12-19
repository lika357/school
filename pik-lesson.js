'use strict';

const lesson = document.querySelector('#lesson');
const steps = [...document.querySelectorAll('#steps li')];
const { routes, assemble } = globalThis.MirrorPik;
const local = ['127.0.0.1', 'localhost'].includes(location.hostname);
const demo = new URLSearchParams(location.search).get('route');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let stream = 0;

function element(tag, value = '', className = '') {
  const node = document.createElement(tag);
  node.textContent = value;
  node.className = className;
  return node;
}

function button(label, action, primary = false) {
  const node = element('button', label, primary ? 'primary' : '');
  node.type = 'button';
  node.onclick = action;
  return node;
}

function screen(step, title, focus = true) {
  stream++;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  steps.forEach((item, index) => {
    if (index === step) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  });
  const heading = element('h2', title);
  heading.tabIndex = -1;
  lesson.replaceChildren(heading);
  if (focus) heading.focus({preventScroll: true});
  return stream;
}

function options(items, choose) {
  const box = element('div', '', 'options');
  items.forEach((item, index) => box.append(button(item, () => choose(index, box))));
  return box;
}

function status() {
  const node = element('p', '', 'feedback');
  node.setAttribute('role', 'status');
  return node;
}

function begin() {
  screen(0, 'Какая порция больше?', false);
  lesson.append(element('p', 'Две пиццы одинакового размера. У Пика три восьмых, у Леи две четверти.'));
  lesson.append(options(['3/8 больше', '2/4 больше', 'Порции равны', 'Я пока не знаю'], i => {
    if (i === 1) transfer('numerator', true);
    else diagnosis(i === 3);
  }));
}

function diagnosis(uncertain) {
  screen(0, uncertain ? 'Что хочется проверить?' : 'Как ты сравнивал порции?');
  const choices = uncertain ? ['Как разрезать порцию мельче', 'Как сравнить размер двух долек']
    : ['Я сравнил количество кусочков', 'Я сравнил числа под чертой', 'Я не уверен, как сравнивал'];
  lesson.append(options(choices, i => {
    if (i === 2) diagnosis(true);
    else loadFilm(i === 0 ? 'numerator' : 'denominator');
  }));
  lesson.append(button('Назад к задаче', begin));
}

async function request(path, data, timeout) {
  const response = await fetch(path, {
    method: 'POST', headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(data), signal: AbortSignal.timeout(timeout)
  });
  if (!response.ok) throw new Error('API ' + response.status);
  return response.json();
}

async function loadFilm(strategy) {
  const stamp = screen(1, 'Готовим твою сцену');
  const sceneStatus = status();
  sceneStatus.textContent = local ? 'Сервер собирает реплики и таймлайн сцены.' : 'Открываем сцену под выбранный способ.';
  lesson.append(sceneStatus, button('Открыть готовую сцену', () => film(strategy, assemble(strategy))));
  let result = assemble(strategy);
  if (local) {
    try {
      result = await request('/api/pik-film', {strategy}, 9000);
    } catch {
      sceneStatus.textContent = 'Готовая сцена доступна.';
    }
  }
  if (stamp === stream) film(strategy, result);
}

const NS = 'http://www.w3.org/2000/svg';
function svg(tag, attributes = {}) {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

function wedge(x, y, radius, from, to, fill, border = '#f6d69d') {
  const point = a => [x + radius * Math.cos(a), y + radius * Math.sin(a)].join(' ');
  return svg('path', {
    d: 'M'+x+' '+y+' L'+point(from)+' A'+radius+' '+radius+' 0 '+Number(to-from>Math.PI)+' 1 '+point(to)+' Z',
    fill, stroke: border, 'stroke-width': 2.5, 'stroke-linejoin': 'round'
  });
}

function pizza(x, y, radius, pieces, selected, color) {
  const group = svg('g');
  group.append(svg('circle', {cx: x, cy: y+4, r: radius+8, fill: '#0a2b20'}));
  group.append(svg('circle', {cx: x, cy: y, r: radius+5, fill: '#f5ae62'}));
  for (let i=0; i<pieces; i++) {
    const start = -Math.PI/2 + i*2*Math.PI/pieces;
    const end = start + 2*Math.PI/pieces;
    group.append(wedge(x,y,radius,start,end,i<selected?color:'#396451', '#b6d2a2'));
    if (i < selected) for (const distance of [.55,.76]) {
      const angle = start + (end-start)*(distance<.7?.37:.64);
      group.append(svg('circle', {cx:x+Math.cos(angle)*radius*distance,cy:y+Math.sin(angle)*radius*distance,r:3.6,fill:'#b74839'}));
    }
  }
  return group;
}

function svgText(x, y, value) {
  const text = svg('text', {x,y,'text-anchor':'middle', fill:'#f1fff0','font-size':26,'font-weight':750});
  text.textContent = value;
  return text;
}

function stage() {
  const outer = element('div', '', 'stage');
  const drawing = svg('svg', {viewBox:'0 0 640 325',role:'img'});
  const cat = element('img', '', 'pik');
  cat.src = 'pik.svg';
  cat.alt = '';
  outer.append(drawing, cat);
  return {outer, drawing, cat};
}

function draw({drawing}, shot, progress = 1) {
  const golden = '#fac578', green = '#8ff4ad', angle = -Math.PI/2;
  const nodes = [];
  if (shot === 'singles' || shot === 'overlay') {
    const x = shot === 'overlay' ? 170 + 227*progress : 170;
    const offsetY = shot === 'overlay' ? 9 * Math.sin(progress * Math.PI) : 0;
    drawing.setAttribute('aria-label', 'Одна четверть и одна восьмая одинаковых пицц');
    nodes.push(wedge(397,214,106,angle,angle+Math.PI/2,golden),
      wedge(x,214-offsetY,106,angle,angle+Math.PI/4,green));
    if (shot === 'overlay' && progress > .7) {
      nodes.push(wedge(397,214,106,angle+Math.PI/4,angle+Math.PI/2,'#356d4e','#96f0b4'));
      nodes.push(svgText(320,286,'1/4 = 1/8 + 1/8'));
    } else nodes.push(svgText(183,276,'1/8'),svgText(422,276,'1/4'));
  } else {
    const split = shot === 'split' && progress > .42;
    const equal = split || shot === 'aligned';
    drawing.setAttribute('aria-label', equal ? 'Выделены три восьмых и четыре восьмых' : 'Выделены три восьмых и две четверти');
    nodes.push(pizza(183,169,88,8,3,green),pizza(440,169,88,equal?8:4,equal?4:2,golden));
    if (shot === 'split' && progress < .78) {
      const radius = 30 + progress * 78;
      nodes.push(svg('circle',{cx:440,cy:169,r:radius,fill:'none',stroke:'#c2ffd0','stroke-width':4,opacity:.8-progress*.45}));
    }
    nodes.push(svgText(183,290,'3/8'),svgText(440,290,equal?'4/8':'2/4'));
  }
  drawing.replaceChildren(...nodes);
}

function speak(line) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const voice = speechSynthesis.getVoices().find(v => v.lang.startsWith('ru'));
  if (!voice) return;
  const utterance = new SpeechSynthesisUtterance(line);
  utterance.voice = voice;
  utterance.lang = 'ru-RU';
  utterance.rate = 1.14;
  utterance.pitch = 1.15;
  speechSynthesis.speak(utterance);
}

function film(strategy, timeline) {
  const stamp = screen(1, routes[strategy].title);
  const scene = stage();
  const caption = element('p', '', 'caption');
  const label = element('p', '', 'meta');
  const toolbar = element('div', '', 'toolbar');
  let elapsed = 0, last = null, requestId, voiced = false, previous = -1, playing = false;
  const seek = element('input', '', 'seek');
  seek.type = 'range'; seek.min = '0'; seek.max = String(timeline.duration); seek.value = '0';
  seek.setAttribute('aria-label', 'Позиция в мультфильме');
  function paint() {
    const frame = timeline.frames.find(item => elapsed < item.end) ?? timeline.frames.at(-1);
    const index = timeline.frames.indexOf(frame);
    const motion = reducedMotion ? (elapsed < frame.start+350 ? 0 : 1)
      : Math.max(0, Math.min(1, (elapsed-frame.start-180)/1150));
    if (index !== previous) {
      scene.outer.dataset.pose = frame.pose;
      scene.outer.dataset.camera = frame.camera;
      caption.textContent = frame.line;
      label.textContent = frame.label;
      if (playing && voiced) speak(frame.line);
      previous = index;
    }
    if (!reducedMotion) {
      const lift = frame.pose === 'surprise' ? -9 * Math.sin(Math.PI * motion) : 0;
      scene.cat.style.translate = (frame.camera === 'detail' ? -20 * motion : 0)+'px '+lift+'px';
    }
    draw(scene, frame.shot, motion);
    seek.value = String(elapsed);
  }
  function stop() {
    playing = false;
    cancelAnimationFrame(requestId);
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    play.textContent = elapsed >= timeline.duration ? 'Смотреть ещё раз' : elapsed ? 'Продолжить' : 'Смотреть';
  }
  function frame(now) {
    if (stamp !== stream || !playing) return;
    if (last !== null) elapsed = Math.min(timeline.duration, elapsed + Math.min(now-last,100));
    last = now;
    paint();
    if (elapsed < timeline.duration) requestId = requestAnimationFrame(frame);
    else stop();
  }
  const play = button('Смотреть', () => {
    if (playing) return stop();
    if (elapsed >= timeline.duration) elapsed = 0;
    playing = true;
    last = null;
    previous = -1;
    play.textContent = 'Пауза';
    requestId = requestAnimationFrame(frame);
  }, true);
  const voice = button('Звук выключен', () => {
    voiced = !voiced;
    voice.textContent = voiced ? 'Звук включён' : 'Звук выключен';
    voice.setAttribute('aria-pressed', String(voiced));
    if (voiced && playing) speak(caption.textContent);
    else if ('speechSynthesis' in window) speechSynthesis.cancel();
  });
  voice.setAttribute('aria-pressed', 'false');
  if (!('speechSynthesis' in window)) voice.hidden = true;
  seek.oninput = () => { elapsed = +seek.value; last = null; paint(); };
  toolbar.append(play, voice, button('Проверить на пицце', () => {stop(); experiment(strategy);}));
  const provenance = timeline.source === 'gigachat' ? 'Реплики и темп подобрал GigaChat' : 'Подготовленные реплики';
  lesson.append(scene.outer, caption, label, seek, toolbar, element('small', provenance));
  paint();
}

function experiment(strategy) {
  const route = routes[strategy];
  screen(2, 'Проверь свою догадку');
  const scene = stage();
  const feedback = status();
  const answers = options(route.experiment, (i, box) => {
    feedback.textContent = i ? route.proof : route.observation;
    if (!i) {
      box.hidden = true;
      lesson.append(button('Поспорить с Пиком', () => debate(strategy), true));
    }
  });
  const question = element('p', route.prompt);
  question.hidden = true;
  answers.hidden = true;
  draw(scene, strategy === 'numerator' ? 'portions' : 'singles');
  const trigger = button(route.action, () => {
    trigger.disabled = true;
    const stamp = stream, start = performance.now();
    const transform = now => {
      if (stamp !== stream) return;
      const progress = reducedMotion ? 1 : Math.min(1,(now-start)/650);
      draw(scene, route.shots[1], progress);
      if (progress < 1) requestAnimationFrame(transform);
      else {
        trigger.hidden = true;
        question.hidden = false;
        answers.hidden = false;
        answers.querySelector('button').focus({preventScroll:true});
      }
    };
    requestAnimationFrame(transform);
  }, true);
  lesson.append(scene.outer, trigger, question, answers, feedback);
}

function debate(strategy) {
  const route = routes[strategy];
  const stamp = screen(3, 'Переубеди Пика');
  const catReply = element('div', '', 'debate'), cat = element('img');
  cat.src = 'pik.svg'; cat.alt = '';
  const claim = element('blockquote', route.claim);
  catReply.append(cat,claim);
  const box = element('textarea');
  box.setAttribute('aria-label','Твой аргумент');
  box.placeholder = 'Объясни Пику, что показал опыт';
  box.maxLength = 600;
  const reply = status(), toolbar = element('div', '', 'toolbar');
  let done = false;
  function reaction(line, won) {
    if (done) return;
    claim.textContent = line;
    reply.textContent = won ? 'Пик признал ошибку.' : 'Пик ждёт доказательство.';
    if (!won) return;
    done = true;
    selection.hidden = toolbar.hidden = box.hidden = disclosure.hidden = true;
    lesson.append(button('Решить новую задачу', () => transfer(strategy), true));
  }
  const selection = options(route.options.map(item => item[0]), i => reaction(route.options[i][1], i === route.correct));
  const choose = button('Выбрать ответ', () => {
    selection.hidden = false;
    selection.querySelector('button').focus({preventScroll:true});
  });
  const disclosure = element('small', 'Свободный ответ отправляется в GigaChat. Пиши только об опыте.');
  const send = button('Ответить Пику', async () => {
    if (!box.value.trim()) { box.focus(); return; }
    send.disabled = true;
    reply.textContent = 'Пик обдумывает аргумент…';
    try {
      const result = await request('/api/pik-reply', {strategy,studentArgument:box.value.trim()}, 8000);
      if (stream !== stamp || done) return;
      reaction(result.line, result.verdict === 'proved');
    } catch {
      if (stream !== stamp || done) return;
      reply.textContent = 'Спор можно продолжить с готовыми вариантами.';
      selection.hidden = false;
    } finally { send.disabled = false; }
  }, true);
  toolbar.append(send,choose);
  selection.hidden = local;
  send.hidden = choose.hidden = box.hidden = disclosure.hidden = !local;
  lesson.append(catReply, box, disclosure, toolbar, selection, reply);
}

function transfer(strategy, firstCorrect = false) {
  const route = routes[strategy];
  screen(4, 'Новая задача');
  const [[a,b],[c,d]] = route.transfer;
  const difference = a*d-c*b;
  const correct = difference > 0 ? 0 : difference < 0 ? 1 : 2;
  const prompt = element('p', 'Сравни две порции от одинаковых целых. Какая из них больше?');
  const feedback = status();
  const choices = [a+'/'+b+' больше', c+'/'+d+' больше', 'Порции равны'];
  if (firstCorrect) lesson.append(element('p','Верно. Теперь сравни другие дроби без подсказки.'));
  lesson.append(prompt, options(choices, (i, box) => {
    if (i !== correct) {
      feedback.textContent = 'Попробуй ещё раз. Вспомни, как сравнить доли одинакового размера.';
      return;
    }
    feedback.textContent = route.explanation;
    box.hidden = true;
    lesson.append(element('p','Задача решена.', 'is-correct'),button('Начать заново', begin, true));
  }), feedback);
}

if (demo && Object.hasOwn(routes,demo)) loadFilm(demo);
else begin();
