/* Verified teaching facts, routes and fallback dialogue shared by Node and the browser. */
(() => {
  const routes = {
    numerator: {
      title: 'Кусочки разных размеров',
      claim: 'Три кусочка больше двух. Значит, мои три восьмых больше твоих двух четвертей!',
      story: ['Мрр! Я насчитал три кусочка.', 'Лея, зачем ты опять режешь?', 'Кусков больше. А пиццы?'],
      shots: ['portions', 'split', 'aligned'],
      beats: ['Две одинаковые пиццы', 'Режем четверти пополам', '2/4 = 4/8'],
      action: 'Разрезать четверти пополам',
      prompt: 'Что изменилось в выбранной порции?',
      observation: 'Мы разрезали два куска на четыре. Размер порции остался прежним.',
      experiment: ['Количество кусков, но объём порции тот же', 'Порция стала больше', 'Порция стала меньше'],
      options: [
        ['У меня просто получился знак «меньше».', 'Откуда взялся этот знак? Сколько восьмых получилось из двух четвертей?'],
        ['Две четверти — это четыре восьмых. Три одинаковых кусочка меньше четырёх.', 'Теперь вижу! Пиццы столько же, просто мы нарезали её мельче. Четыре восьмых больше трёх.'],
        ['Три больше двух, значит Пик прав.', 'Три действительно больше двух. Мы посчитали кусочки. Они одного размера?']
      ],
      correct: 1,
      transfer: [[4, 10], [3, 5]],
      explanation: 'Три пятых — это шесть десятых. Четыре десятых меньше шести десятых.',
      proof: 'Сделай кусочки одинаковыми по размеру и сравни их количество.'
    },
    denominator: {
      title: 'Размер одной дольки',
      claim: 'Восемь больше четырёх. Значит, восьмые крупнее четвертей и моя порция больше!',
      story: ['Спорим, восьмушка крупнее?', 'Моя долька влезла в твою!', 'А ведь здесь место ещё для одной!'],
      shots: ['singles', 'overlay', 'aligned'],
      beats: ['Одна восьмая и одна четверть', 'Накладываем дольки', 'В четверти две восьмых'],
      action: 'Наложить восьмушку на четверть',
      prompt: 'Сколько восьмушек помещается в одной четверти?',
      observation: 'Две восьмушки вместе занимают столько же места, сколько одна четверть.',
      experiment: ['Две', 'Одна', 'Четыре'],
      options: [
        ['В одинаковой пицце больше долей — меньше каждый кусок. Четверть вмещает две восьмушки.', 'Моя восьмушка и правда меньше! Две четверти — это четыре восьмых, больше моих трёх.'],
        ['Восьмушка меньше. Так было в ролике.', 'Объясни по картинке. Сколько таких восьмушек нужно, чтобы закрыть четверть?'],
        ['Восемь больше четырёх, значит и долька больше.', 'Если одну пиццу разделить на восемь гостей, а вторую на четырёх, где гостю достанется больше?']
      ],
      correct: 0,
      transfer: [[2, 3], [2, 7]],
      explanation: 'Кусочков взяли поровну. Треть крупнее седьмой, поэтому две трети больше двух седьмых.',
      proof: 'При одинаковом целом больше частей означает меньший размер каждой части.'
    }
  };

  function assemble(strategy, direction) {
    if (!Object.hasOwn(routes, strategy)) throw new RangeError('Unknown strategy');
    const route = routes[strategy];
    const chosen = direction ?? { lines: route.story, mood: 'playful', pace: 'brisk' };
    const seconds = chosen.pace === 'steady' ? [3400, 4200, 3900] : [2900, 3800, 3400];
    const poses = chosen.mood === 'curious' ? ['think', 'surprise', 'realize'] : ['confident', 'surprise', 'joy'];
    let start = 0;
    const frames = route.shots.map((shot, i) => {
      const frame = {
        shot, start, end: start + seconds[i],
        line: i === 0 ? route.story[0] : chosen.lines[i].trim(), label: route.beats[i], pose: poses[i],
        camera: i === 1 ? 'detail' : 'wide'
      };
      start = frame.end;
      return frame;
    });
    return { source: direction ? 'gigachat' : 'prepared', duration: start, frames };
  }

  function provenArgument(strategy, argument) {
    const text = argument.toLowerCase().replaceAll('ё', 'е');
    const equivalent = /2\s*\/\s*4\s*=\s*4\s*\/\s*8|две четверт[иь]\s*(?:[—–-]\s*)?(?:это\s+|равны\s+|превратились в\s+)?четыре восьм/.test(text);
    const comparison = /3\s*\/\s*8\s*<\s*(?:2\s*\/\s*4|4\s*\/\s*8)|три[^.!?]{0,24}меньше[^.!?]{0,12}четыр/.test(text);
    const smallerSlice = /1\s*\/\s*4\s*=\s*2\s*\/\s*8|(?:четверт[ьи][^.!?]{0,35}две восьм|две восьм[^.!?]{0,35}четверт[ьи])/.test(text);
    return strategy === 'numerator' ? equivalent && comparison : smallerSlice && (equivalent || comparison);
  }

  globalThis.MirrorPik = { routes, assemble, provenArgument };
})();
