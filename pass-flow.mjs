export function needsBatch(record, courseId) {
  return record?.courseId === courseId && !record.batchId &&
    ['new', 'contacted', 'confirmed'].includes(record.status);
}

export function issuePass(record, makeCode) {
  if (record?.status !== 'confirmed' || record.passCode) return;
  return {...record, passCode: makeCode()};
}

export function assignBatch(record, batch, makeCode) {
  if (!needsBatch(record, batch.c)) return;
  return {...record, status: 'confirmed', passCode: record.passCode || makeCode(),
    batchId: batch.id, batchDate: batch.d, batchTime: batch.t};
}

export function checkIn(record, presentedCode, day) {
  if (!presentedCode || record?.status !== 'confirmed' ||
      record.passCode !== presentedCode || record.attended?.[day]) return;
  return {...record, attended: {...record.attended, [day]: true}};
}

export function templeDay(time = Date.now()) {
  return new Date(time + 330 * 60000).toISOString().slice(0, 10);
}
