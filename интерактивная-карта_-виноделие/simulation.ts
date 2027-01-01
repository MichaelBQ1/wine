// Simplified educational relationships. These estimates are not production measurements or regulations.
export type AcidityStatus = 'low' | 'balanced' | 'high';
export type TemperatureStatus = 'cold' | 'moderate' | 'optimal' | 'warm' | 'hot';

export const getPotentialAlcohol = (brix: number): number => brix * 0.55;

export const getAcidityProfile = (acidity: number): { status: AcidityStatus; description: string } => {
  if (acidity < 6) return { status: 'low', description: 'ниже условного ориентира — вкус может казаться менее свежим' };
  if (acidity > 8) return { status: 'high', description: 'выше условного ориентира — вкус может казаться резким' };
  return { status: 'balanced', description: 'в условном сбалансированном диапазоне' };
};

export const getTemperatureProfile = (temperature: number): { status: TemperatureStatus; description: string } => {
  if (temperature < 18) return { status: 'cold', description: 'замедленный темп брожения в учебной модели' };
  if (temperature < 20) return { status: 'moderate', description: 'умеренный темп брожения в учебной модели' };
  if (temperature <= 25) return { status: 'optimal', description: 'наибольшая скорость брожения в учебной модели' };
  if (temperature <= 28) return { status: 'warm', description: 'темп ниже условного максимума при повышенной температуре' };
  return { status: 'hot', description: 'замедленный темп и повышенный риск потери летучих ароматических веществ' };
};

export const getFermentationRate = (temperature: number, brix: number): number => {
  const temperatureFactor = temperature >= 20 && temperature <= 25 ? 2 : temperature < 18 || temperature > 28 ? 0.75 : 1.25;
  const sugarFactor = brix >= 20 && brix <= 24 ? 1 : 0.8;
  return temperatureFactor * sugarFactor;
};
