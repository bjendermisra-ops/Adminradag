export function needsBatch(record, courseId) {
  return record?.courseId === courseId && !record.batchId &&
    ['new', 'contacted', 'confirmed'].includes(record.status);
}

export function assignBatch(record, batch) {
  if (!needsBatch(record, batch.c)) return;
  return {...record, status: 'confirmed',
    batchId: batch.id, batchDate: batch.d, batchTime: batch.t};
}

