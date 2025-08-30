// Simple Ukrainian i18n dictionary
// If multi-language support is needed later, this can expose a function to switch locales.

export const i18n = {
  app: {
    start: 'Старт',
    loading: 'Завантаження…',
    results: 'Результати',
  },
  aria: {
    startGame: 'Почати гру',
    timerShow: 'Лічильник показу',
    timerInput: 'Лічильник введення',
    inputsGroup: 'Список полів для введення',
    inputWordNumber: (n: number) => `Слово номер ${n}`,
    evaluateNow: 'Оцінити зараз',
    playAgain: 'Зіграти ще раз',
  },
  headers: {
    idle: 'Почнімо гру!',
    show: (sec: number) => `Запам’ятайте іменники (${sec}с)`,
    input: (sec: number) => `Введіть іменники (${sec}с)`,
    results: 'Результати',
  },
  results: {
    summary: 'Підсумок',
    yourAnswers: 'Ваші відповіді',
    missed: 'Пропущені',
    showAllNouns: 'Показати всі іменники',
    playAgain: 'Зіграти ще раз',
  },
  inputs: {
    placeholder: (n: number) => `Слово ${n}`,
  },
}

export type I18n = typeof i18n
