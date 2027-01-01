// Simplified educational relationships. These estimates are not production measurements or regulations.
export type AcidityStatus = 'low' | 'balanced' | 'high';
export type TemperatureStatus = 'cold' | 'moderate' | 'warm' | 'hot';

export const getPotentialAlcohol = (brix: number): number => brix * 0.55;

export const getAcidityProfile = (acidity: number): { status: AcidityStatus; description: string } => {
  if (acidity < 6) return { status: 'low', description: 'ниже условного ориентира — вкус может казаться менее свежим' };
  if (acidity > 8) return { status: 'high', description: 'выше условного ориентира — вкус может казаться резким' };
  return { status: 'balanced', description: 'в условном сбалансированном диапазоне' };
};

export const getTemperatureProfile = (temperature: number): { status: TemperatureStatus; description: string } => {
  if (temperature < 18) return { status: 'cold', description: 'медленный ход брожения' };
  if (temperature <= 22) return { status: 'moderate', description: 'более сдержанный ароматический профиль' };
  if (temperature <= 28) return { status: 'warm', description: 'более интенсивный ход процесса' };
  return { status: 'hot', description: 'повышенный риск потери летучих ароматических веществ' };
};

export const getFermentationRate = (temperature: number, brix: number): number => {
  const temperatureFactor = temperature >= 20 && temperature <= 25 ? 2 : temperature < 18 || temperature > 28 ? 0.75 : 1.25;
  const sugarFactor = brix >= 20 && brix <= 24 ? 1 : 0.8;
  return temperatureFactor * sugarFactor;
};
