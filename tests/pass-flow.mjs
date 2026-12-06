import assert from 'node:assert/strict';
import {needsBatch, issuePass, assignBatch, checkIn, templeDay} from '../pass-flow.mjs';

const batch={c:'gita',id:'Gita1',d:'2026-12-06',t:'6 to 8'};
const legacy={courseId:'gita',status:'confirmed'};
const code=()=>'SRK-TEST';
assert.equal(needsBatch(legacy,batch.c),true);
assert.equal(needsBatch({...legacy,status:'cancelled'},batch.c),false);
assert.equal(needsBatch(legacy,'other'),false);
for(const status of ['new','contacted','confirmed']){
  const assigned=assignBatch({...legacy,status},batch,code);
  assert.equal(assigned.status,'confirmed');
  assert.equal(assigned.batchId,'Gita1');
  assert.equal(assigned.passCode,code());
  assert.equal(assignBatch(assigned,batch,code),undefined);
}
const issued=issuePass(legacy,code);
assert.equal(issuePass(issued,code),undefined);
const assigned=assignBatch(issued,batch,()=>assert.fail('Pass rotated'));
const day=templeDay(Date.parse('2026-12-05T18:30:00Z'));
assert.equal(day,'2026-12-06');
assert.equal(checkIn(assigned,'wrong',day),undefined);
assert.equal(checkIn({...assigned,status:'cancelled'},code(),day),undefined);
const checked=checkIn(assigned,code(),day);
assert.equal(checked.attended[day],true);
assert.equal(checkIn(checked,code(),day),undefined);
console.log('Passed legacy pass, batch assignment, code retention and gate attendance checks.');
