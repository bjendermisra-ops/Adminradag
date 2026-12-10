export function previousLevelMatches(course, previous) {
  const level = Number(course.level);
  return Number.isSafeInteger(level) && level > 1 &&
    Number(previous?.level) === level - 1;
}

export function canApply(course, catalogue, completed) {
  const level = Number(course.level ?? 0);
  if (level === 1) return true;
  const previous = course.prerequisiteCourseId;
  if (level === 0) return !previous || completed(previous);
  return Boolean(previous && previousLevelMatches(course, catalogue[previous]) && completed(previous));
}

export function nextMissingLevel(courses) {
  const levels = new Set(Object.values(courses).map(course => Number(course.level)));
  let level = 1;
  while (levels.has(level)) level++;
  return level;
}
