export const muscleGroupLabels: Record<string, string> = {
  chest: "胸",
  back: "背",
  legs: "腿",
  shoulders: "肩",
  biceps: "二頭",
  triceps: "三頭",
  core: "核心"
};

export const muscleGroupOptions = Object.entries(muscleGroupLabels).map(
  ([value, label]) => ({ value, label })
);
