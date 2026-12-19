/* Shared contract for teacher drafts and student links. */
(() => {
  const maxLine = 160;
  const speakers = ['mir', 'lea', 'pik'];
  const text = (value, limit) => typeof value === 'string' && value.trim().length > 0 && value.length <= limit;
  const normalized = value => value.trim().toLocaleLowerCase('ru').replace(/\s+/gu, ' ');
  function choice(value) {
    return value && Array.isArray(value.options) && value.options.length === 3
      && value.options.every(option => text(option, 180))
      && new Set(value.options.map(normalized)).size === value.options.length
      && Number.isInteger(value.correct) && value.correct >= 0 && value.correct < value.options.length;
  }
  function valid(draft, requireChoices = false) {
    if (!draft || !text(draft.title, 3500) || !['question','answer','explanation'].every(k => text(draft[k], 3500))
      || !Array.isArray(draft.scenes) || draft.scenes.length !== 6
      || !draft.scenes.every(line => speakers.includes(line?.speaker) && text(line.line, maxLine))) return false;
    const hasChoices = ['prediction','debate','check'].some(key => Object.hasOwn(draft,key));
    if (!requireChoices && !hasChoices) return true;
    const {prediction,debate,check}=draft;
    return text(draft.title, 140) && choice(prediction) && choice(debate) && choice(check)
      && text(debate.claim, 240) && text(debate.hint, 200) && text(debate.counterQuestion, 200)
      && text(check.question, 240) && normalized(check.question) !== normalized(draft.question)
      && text(check.explanation, 240) && text(check.hint, 180);
  }
  globalThis.MirrorDraft = { valid };
})();
