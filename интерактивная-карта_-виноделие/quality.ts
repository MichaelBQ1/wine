import type { AppState } from './types';
import { getPotentialAlcohol, getAcidityProfile, getTemperatureProfile } from './simulation.ts';

export const evaluateQuality = (state: AppState) => {
  const issues: { message: string; penalty: number }[] = [];

  if (!state.isWashed) issues.push({ message: "Сырьё не промыто: повышен риск загрязнения партии.", penalty: 20 });
  if (state.crushGranularity < 30) issues.push({ message: "Слишком малый зазор вальцов: возможное чрезмерное дробление и извлечение горьких веществ.", penalty: 10 });
  if (state.grapeHealth < 70) issues.push({ message: "В партии много повреждённых ягод: повышен риск дефектов сырья.", penalty: 15 });
  const potentialAlcohol = getPotentialAlcohol(state.grapeSugar);
  const acidityProfile = getAcidityProfile(state.grapeAcidity);
  if (state.grapeSugar < 19 || state.grapeSugar > 25) issues.push({ message: `Сахаристость даёт ориентировочную потенциальную крепость около ${potentialAlcohol.toFixed(1)}% об., вне целевого диапазона учебной модели.`, penalty: 8 });
  if (acidityProfile.status !== 'balanced') issues.push({ message: `Кислотность ${acidityProfile.description.toLowerCase()}: это может нарушить вкусовой баланс.`, penalty: 8 });
  if (!state.isYeastAdded) issues.push({ message: "Культурные дрожжи не внесены: результат брожения менее предсказуем.", penalty: 25 });
  const temperatureProfile = getTemperatureProfile(state.fermentationTemp);
  if (temperatureProfile.status === 'hot') issues.push({ message: "Высокая температура в учебной модели повышает риск потери части летучих ароматических веществ.", penalty: 15 });
  if (temperatureProfile.status === 'cold') issues.push({ message: "Низкая температура в учебной модели заметно замедляет брожение.", penalty: 5 });
  if (!state.isFiltered) issues.push({ message: "Фильтрация не завершена: в продукте может остаться больше взвешенных частиц.", penalty: 10 });

  if (String(state.wineMode) === 'STILL' && state.agingWeeks < 2) {
    issues.push({ message: "Короткая выдержка в учебной модели: профиль может быть менее сформированным.", penalty: 5 });
  }
  if (String(state.wineMode) === 'SPARKLING') {
    if (!state.isTirageBottled) issues.push({ message: "Тиражная смесь не подготовлена.", penalty: 20 });
    if (state.riddlingProgress < 100) issues.push({ message: "Ремюаж завершён не полностью: осадок может остаться в бутылке.", penalty: 15 });
    if (!state.isFrozen) issues.push({ message: "Горлышко не заморожено перед дегоржажем: повышается риск потери вина и попадания осадка.", penalty: 15 });
    if (!state.isDisgorged) issues.push({ message: "Дегоржаж не выполнен.", penalty: 20 });
  }
  if (!state.isHermetic) issues.push({ message: "Негерметичная укупорка повышает риск окисления и микробиологической порчи.", penalty: 30 });

  return {
    qualityLogs: issues.map(issue => issue.message),
    finalScore: Math.max(0, 100 - issues.reduce((total, issue) => total + issue.penalty, 0)),
  };
};
