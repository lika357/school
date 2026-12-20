/* Shared contract for teacher drafts and student links. */
(() => {
  const maxLine = 160;
  const speakers = ['mir', 'lea', 'pik'];
  const text = (value, limit) => typeof value === 'string' && value.trim().length > 0 && value.length <= limit;
  const normalized = value => value.trim().toLocaleLowerCase('ru').replace(/\s+/gu, ' ');
  function hasEvidence(value) {
    if(typeof value!=='string')return false;
    const parts=value.split(/\s+(?:поэтому|значит|из-за этого|потому что|так как|поскольку)[,:]?\s+/iu);
    return parts.length>1&&parts[0].trim().length>=8&&parts.slice(1).join(' ').trim().length>=8;
  }
  function choice(value) {
    return value && Array.isArray(value.options) && value.options.length === 3
      && value.options.every(option => text(option, 180))
      && new Set(value.options.map(normalized)).size === value.options.length
      && Number.isInteger(value.correct) && value.correct >= 0 && value.correct < value.options.length;
  }
  function invalidField(draft, requireChoices = false) {
    if (!draft || !text(draft.title, 3500)
      || !['question','answer','explanation'].every(k => text(draft[k], 3500))) return 'title, question, answer, explanation';
    if (!Array.isArray(draft.scenes) || draft.scenes.length !== 6
      || !draft.scenes.every(line => speakers.includes(line?.speaker) && text(line.line, maxLine))) return 'scenes';
    const hasChoices = ['prediction','debate','check'].some(key => Object.hasOwn(draft,key));
    if (!requireChoices && !hasChoices) return '';
    const {prediction,debate,check}=draft;
    if (!text(draft.title, 140)) return 'title';
    if (!choice(prediction)) return 'prediction';
    if (!choice(debate) || !text(debate.claim, 240) || !text(debate.hint, 200) || !text(debate.counterQuestion, 200)) return 'debate';
    if (!choice(check) || !text(check.question, 240) || normalized(check.question) === normalized(draft.question)
      || !text(check.explanation, 240) || !text(check.hint, 180)) return 'check';
    return '';
  }

  function valid(draft, requireChoices = false) {
    return !invalidField(draft, requireChoices);
  }

  function normalize(draft) {
    if (!draft || typeof draft !== 'object' || Array.isArray(draft)) return draft;
    const labels = { 'пик':'pik', 'лея':'lea', 'мир':'mir' };
    if (Array.isArray(draft.scenes)) draft.scenes=draft.scenes.map(entry=>{
      if(!entry||typeof entry.speaker!=='string')return entry;
      const name=normalized(entry.speaker);
      return {...entry,speaker:labels[name]||name};
    });
    for(const key of ['prediction','debate','check']){
      const box=draft[key];
      if(!box||!Array.isArray(box.options)||typeof box.correct!=='string')continue;
      const text=box.correct.trim();
      const i=/^[0-2]$/.test(text)?Number(text):box.options.findIndex(x=>typeof x==='string'&&normalized(x)===normalized(text));
      if(i>=0)box.correct=i;
    }
    return draft;
  }
  globalThis.MirrorDraft = { valid, invalidField, normalize, hasEvidence };
})();
