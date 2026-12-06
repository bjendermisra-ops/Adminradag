import assert from 'node:assert/strict';

const origin = 'http://127.0.0.1:19000';
const namespace = 'demo-education-default-rtdb';
function token(uid, provider = 'google.com') {
  const now = Math.floor(Date.now() / 1000);
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  return encode({alg:'none',typ:'JWT'})+'.'+encode({sub:uid,user_id:uid,aud:'demo-education',
    iss:'https://securetoken.google.com/demo-education',iat:now,exp:now+3600,
    firebase:{sign_in_provider:provider}})+'.';
}
async function request(path, method='GET', body, credential, query={}) {
  const url=new URL(path+'.json',origin);
  url.search=new URLSearchParams({ns:namespace,...query});
  if(credential && credential!=='owner') url.searchParams.set('auth',credential);
  return fetch(url,{method,headers:credential==='owner'?{Authorization:'Bearer owner'}:{},body:body===undefined?undefined:JSON.stringify(body)});
}
function application(uid, phone, course='gita_1') {
  const key=uid+'_'+course;
  return {['registrations/'+key]:{ownerUid:uid,courseId:course,courseTitle:'Gita',
    name:'Devotee',age:26,occupation:'Teacher',mobile:phone,address:'Pune',city:'Pune',
    consent:true,status:'new',ts:{'.sv':'timestamp'}},['mobileIndex/'+course+'_'+phone]:key};
}
const write=(patch,uid)=>request('/','PATCH',patch,token(uid));
async function denied(response) {assert.ok([401,403].includes((await response).status))}
const a=application('a','9876543210'), b=application('b','9876543210');
assert.equal((await request('/','PUT',{admins:{staff:true},courses:{gita_1:{title:'Gita',status:'open'}},
  educationSettings:{secureRegistrationEnabled:true}},'owner')).status,200);
assert.equal((await request('/courses')).status,200);
await denied(request('/','PATCH',a));
await denied(request('/','PATCH',a,token('a','password')));
await denied(write({'registrations/a_gita_1':a['registrations/a_gita_1']},'a'));
await denied(write({'mobileIndex/gita_1_9876543210':'a_gita_1'},'a'));
const burst=await Promise.all(Array.from({length:24},()=>write(a,'a')));
assert.equal(burst.filter(r=>r.ok).length,1);
await denied(write(application('a','9876543211'),'a'));
await denied(write(b,'b'));
assert.equal((await request('/mobileIndex/gita_1_9876543211','GET',undefined,'owner').then(r=>r.json())),null);
await denied(request('/registrations/a_gita_1','GET',undefined,token('b')));
await denied(request('/registrations','GET',undefined,token('b')));
const mine=await request('/registrations','GET',undefined,token('a'),{orderBy:'"ownerUid"',equalTo:'"a"'});
assert.deepEqual(Object.keys(await mine.json()),['a_gita_1']);
await denied(request('/admins/b','PUT',true,token('b')));
await denied(request('/registrations/a_gita_1/status','PUT','confirmed',token('a')));
assert.equal((await request('/registrations/a_gita_1/status','PUT','confirmed',token('staff'))).status,200);
await denied(write(a,'a'));
assert.equal(await request('/registrations/a_gita_1/status','GET',undefined,token('a')).then(r=>r.json()),'confirmed');
const c=application('c','9876543212'); c['registrations/c_gita_1'].passCode='fake';
await denied(write(c,'c'));
await request('/mobileIndex/gita_1_9876543213','PUT','d','owner');
assert.equal((await write(application('d','9876543213'),'d')).status,200);
await request('/courses/gita_1/status','PUT','full','owner');
await denied(write(application('e','9876543214'),'e'));
console.log('Passed registration concurrency, access, legacy index and approval checks.');
await request('/educationSettings','DELETE',undefined,'owner');
await request('/courses/gita_1','PUT',{level:1,prerequisiteCourseId:'Gagagsg',title:'Gita',status:'open'},'owner');
assert.equal((await write(application('first','9876543215'),'first')).status,200);
await request('/educationSettings/secureRegistrationEnabled','PUT',false,'owner');
await denied(write(application('paused','9876543216'),'paused'));
await request('/educationSettings/secureRegistrationEnabled','PUT',true,'owner');
await request('/courses/advanced','PUT',{level:2,prerequisiteCourseId:'gita_1',title:'Gita',status:'open'},'owner');
await denied(write(application('first','9876543215','advanced'),'first'));
await request('/registrations/first_gita_1/status','PUT','completed','owner');
assert.equal((await write(application('first','9876543215','advanced'),'first')).status,200);
console.log('Passed first-level enrollment, closed switch and advanced prerequisite checks.');

const {assignBatch,checkIn}=await import('../pass-flow.mjs');
const path='/registrations/a_gita_1', staff=token('staff'), owner=token('a');
const readAs=async credential=>(await request(path,'GET',undefined,credential)).json();
const legacy=await readAs(staff);
const pass=assignBatch(legacy,{c:'gita_1',id:'Gita1',d:'2026-12-06',t:'6 to 8'},()=>'SRK-DEMO');
assert.ok((await request(path,'PUT',pass,staff)).ok);
assert.equal((await readAs(owner)).passCode,'SRK-DEMO');
const marked=checkIn(await readAs(staff),'SRK-DEMO','2026-12-06');
await denied(request(path,'PUT',marked,owner));
assert.ok((await request(path,'PUT',marked,staff)).ok);
assert.equal(checkIn(await readAs(staff),'SRK-DEMO','2026-12-06'),undefined);
console.log('Verified admin pass issue, owner visibility and attendance permissions in RTDB.');
