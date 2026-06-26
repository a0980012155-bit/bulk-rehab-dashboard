export type MacroSettings = {
  bodyWeightKg: number;
  calories: number;
  proteinPerKg: number;
  fatPerKg: number;
};

export function calculateMacroTargets(settings: MacroSettings) {
  const proteinTargetG = settings.bodyWeightKg * settings.proteinPerKg;
  const fatTargetG = settings.bodyWeightKg * settings.fatPerKg;
  const carbsTargetG =
    (settings.calories - proteinTargetG * 4 - fatTargetG * 9) / 4;

  return {
    proteinTargetG: Math.round(proteinTargetG),
    fatTargetG: Math.round(fatTargetG),
    carbsTargetG: Math.max(0, Math.round(carbsTargetG))
  };
}

export function percentage(actual?: number | null, target?: number | null) {
  if (!actual || !target) return 0;
  return Math.round((actual / target) * 100);
}
