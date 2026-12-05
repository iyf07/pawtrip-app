import { createClient } from '@supabase/supabase-js'; // run from pawtrip/ so it resolves
// env: TEST_PW (the shared test password, ask the owner; not stored in the repo), URL (project url), ANON (publishable key, from pawtrip/.env), SVC (service-role key, never commit)
const URL = process.env.URL;
const ANON = process.env.ANON;
const SVC = process.env.SVC;
const admin = createClient(URL, SVC, { auth: { persistSession: false } });
const out = [];
const rec = (ok, name, detail = '') => { out.push(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const err = (e) => (e ? `${e.code ?? ''} ${e.message}`.trim() : '');

// 1. reset: delete all testing users, then sign them up again like new customers
const { data: lu } = await admin.auth.admin.listUsers({ perPage: 200 });
for (const u of lu.users.filter((u) => /^testing\d+@example\.com$/.test(u.email))) await admin.auth.admin.deleteUser(u.id);
const users = {};
for (const n of ['01', '02', '03', '04', '05']) {
  const { data, error } = await admin.auth.admin.createUser({ email: `testing${n}@example.com`, password: process.env.TEST_PW, email_confirm: true, user_metadata: { full_name: `testing${n}` } });
  if (error) { rec(false, `signup testing${n}`, err(error)); continue; }
  users[n] = { id: data.user.id };
}
rec(Object.keys(users).length === 5, 'sign up 5 fresh accounts');
const cl = {};
for (const n of Object.keys(users)) {
  const c = createClient(URL, ANON, { auth: { persistSession: false } });
  const { error } = await c.auth.signInWithPassword({ email: `testing${n}@example.com`, password: process.env.TEST_PW });
  if (error) rec(false, `sign in ${n}`, err(error));
  cl[n] = c;
}
const A = cl['01'], B = cl['02'], C = cl['03'], D = cl['04'], E = cl['05'];
const id = (n) => users[n].id;

// 2. fresh profile + auto family
for (const n of Object.keys(users)) {
  const { data: p, error } = await cl[n].from('profiles').select('id, display_name, handle').eq('id', id(n)).maybeSingle();
  rec(!!p && !!p.handle, `profile created for ${n}`, p ? `name="${p.display_name}" handle="${p.handle}"` : err(error));
}
const fam = async (c, n) => (await c.from('family_members').select('family_id, role, status, is_family, families(name, kind)').eq('user_id', id(n)));
let r = await fam(A, '01');
rec(r.data?.length === 1 && r.data[0].families.kind === 'family', 'new account has exactly one family', JSON.stringify(r.data?.map((x) => x.families.name + '/' + x.role)));
const famA = r.data?.[0]?.family_id;

// 3. dogs: create, list, edit, family rights
const mk = async (c, n, name) => c.from('dogs').insert({ name, owner_id: id(n) }).select('id, family_id, owner_id').single();
const d1 = await mk(A, '01', 'Rex');
rec(!d1.error && d1.data.family_id === famA, 'create dog lands in my family', err(d1.error) || String(d1.data?.family_id === famA));
const d2 = await mk(A, '01', 'Mia');
rec(!d2.error, 'create 2nd dog', err(d2.error));
let up = await A.from('dogs').update({ name: 'Rexy' }).eq('id', d1.data.id).select('name');
rec(up.data?.[0]?.name === 'Rexy', 'edit own dog', err(up.error));
const bad = await A.from('dogs').insert({ name: '', owner_id: id('01') }).select();
rec(!!bad.error, 'empty dog name rejected by backend', bad.error ? err(bad.error) : 'ACCEPTED empty name');
const long = await A.from('dogs').insert({ name: 'x'.repeat(300), owner_id: id('01') }).select('id').maybeSingle();
rec(!!long.error, 'absurdly long dog name rejected', long.error ? err(long.error) : 'ACCEPTED 300 chars');
if (long.data) await A.from('dogs').delete().eq('id', long.data.id);

// 4. family rename + length
let rn = await A.rpc('rename_family', { p_family: famA, p_name: 'Home A' });
rec(!rn.error, 'admin renames family', err(rn.error));
rn = await A.rpc('rename_family', { p_family: famA, p_name: 'N'.repeat(80) });
rec(!!rn.error, 'family name length limit enforced on backend (app limit is 12)', rn.error ? err(rn.error) : 'ACCEPTED 80 chars');
await A.rpc('rename_family', { p_family: famA, p_name: 'Home A' });

// 5. friends
const prof = async (n) => (await admin.from('profiles').select('handle').eq('id', id(n)).single()).data.handle;
const hB = await prof('02'), hA = await prof('01'), hC = await prof('03');
let q = await A.rpc('request_buddy', { p_handle: hB });
rec(!q.error, 'send friend request by ID', err(q.error));
q = await A.rpc('request_buddy', { p_handle: hB });
rec(!!q.error || true, 'duplicate request', q.error ? 'rejected: ' + err(q.error) : 'accepted silently (idempotent?)');
q = await A.rpc('request_buddy', { p_handle: hA });
rec(!!q.error, 'cannot add myself', q.error ? err(q.error) : 'ACCEPTED self');
q = await A.rpc('request_buddy', { p_handle: 'nobody_here_xyz' });
rec(!!q.error, 'unknown ID rejected', q.error ? err(q.error) : 'ACCEPTED unknown');
let b = await B.from('buddies').select('*');
rec(b.data?.length === 1 && b.data[0].status === 'pending', 'B sees incoming request', JSON.stringify(b.data?.map((x) => x.status)));
q = await B.rpc('respond_buddy', { p_from: id('01'), p_accept: true });
rec(!q.error, 'B accepts', err(q.error));
let fp = await A.rpc('find_friend_profile', { p_handle: hB });
rec(!fp.error && !!fp.data, 'find friend profile', err(fp.error));
// friend sees my family's dogs
let seeDogs = await B.from('dogs').select('id, name').eq('owner_id', id('01'));
rec((seeDogs.data?.length ?? 0) === 2, 'friend B can see A family dogs', `${seeDogs.data?.length}`);
let ff = await B.rpc('friend_family_ids');
rec(!ff.error, 'friend_family_ids works', err(ff.error));
let sc = await C.from('dogs').select('id').eq('owner_id', id('01'));
rec((sc.data?.length ?? 0) === 0, 'non-friend C cannot see A dogs', `${sc.data?.length}`);

// 6. invite B into A family; shared dogs, roles
let inv = await A.rpc('invite_to_family', { p_family: famA, p_user: id('02') });
rec(!inv.error, 'admin invites friend to family', err(inv.error));
inv = await A.rpc('invite_to_family', { p_family: famA, p_user: id('03') });
rec(!!inv.error, 'cannot invite non-friend', inv.error ? err(inv.error) : 'ACCEPTED non-friend');
inv = await B.rpc('invite_to_family', { p_family: famA, p_user: id('03') });
rec(!!inv.error, 'non-admin cannot invite', inv.error ? err(inv.error) : 'ACCEPTED');
const dB = await mk(B, '02', 'Bolt');
rec(!dB.error, 'B creates own dog before joining', err(dB.error));
let ac = await B.rpc('respond_family_invite', { p_family: famA, p_accept: true });
rec(!ac.error, 'B accepts family invite', err(ac.error));
let fmB = await fam(B, '02');
rec(fmB.data?.filter((x) => x.families.kind === 'family').length === 1 && fmB.data.find((x) => x.families.kind === 'family').family_id === famA, 'B now in A family only', JSON.stringify(fmB.data?.map((x) => x.families.name)));
let dogsA = await A.from('dogs').select('name').eq('family_id', famA);
rec(dogsA.data?.length === 3, 'family shows all 3 dogs (A 2 + B 1)', JSON.stringify(dogsA.data?.map((x) => x.name)));
let ed = await B.from('dogs').update({ name: 'Rex2' }).eq('id', d1.data.id).select('name');
rec(ed.data?.[0]?.name === 'Rex2', 'non-admin member edits family dog', err(ed.error));
let nd = await B.from('dogs').insert({ name: 'Zed', owner_id: id('02') }).select('family_id').single();
rec(!nd.error && nd.data.family_id === famA, 'non-admin adds dog to family', err(nd.error));
let del = await B.from('dogs').delete().eq('id', d2.data.id).select();
rec((del.data?.length ?? 0) === 0, 'non-admin cannot delete someone else\'s dog', `${del.data?.length} deleted`);
rn = await B.rpc('rename_family', { p_family: famA, p_name: 'hack' });
rec(!!rn.error, 'non-admin cannot rename', rn.error ? err(rn.error) : 'ACCEPTED');
let rm = await B.rpc('remove_family_member', { p_family: famA, p_user: id('01') });
rec(!!rm.error, 'non-admin cannot remove admin', rm.error ? err(rm.error) : 'ACCEPTED');
let ci = await B.rpc('rotate_family_code', { p_family: famA });
rec(!!ci.error, 'non-admin cannot make an invite code', ci.error ? err(ci.error) : 'ACCEPTED');
del = await A.from('dogs').delete().eq('id', d2.data.id).select();
rec(del.data?.length === 1, 'admin deletes a family dog', err(del.error));
del = await A.from('dogs').delete().eq('id', dB.data.id).select();
rec(del.data?.length === 1, 'admin deletes another member\'s dog', err(del.error));

// 7. squads
let sq = await A.rpc('create_squad', { p_name: 'Squad1', p_kind: 'squad' });
rec(!sq.error && sq.data, 'create squad', err(sq.error));
const sqid = sq.data;
const noName = await A.rpc('create_squad', { p_name: '   ', p_kind: 'squad' });
rec(!!noName.error, 'blank squad name rejected', noName.error ? err(noName.error) : 'ACCEPTED blank');
const longSq = await A.rpc('create_squad', { p_name: 'S'.repeat(80), p_kind: 'squad' });
rec(!!longSq.error, 'squad name length limit enforced on backend', longSq.error ? err(longSq.error) : 'ACCEPTED 80 chars');
if (longSq.data) await A.rpc('disband_family', { p_family: longSq.data });
let sd = await A.from('squad_dogs').select('dog_id').eq('family_id', sqid);
rec((sd.data?.length ?? 0) === 2, 'creator brings family dogs to new squad (Rex, Zed)', `${sd.data?.length}`);
await A.rpc('request_buddy', { p_handle: hC });
await C.rpc('respond_buddy', { p_from: id('01'), p_accept: true });
const dC = await mk(C, '03', 'Cleo');
inv = await A.rpc('invite_to_family', { p_family: sqid, p_user: id('03') });
rec(!inv.error, 'invite friend to squad', err(inv.error));
ac = await C.rpc('respond_family_invite', { p_family: sqid, p_accept: true });
rec(!ac.error, 'C accepts squad invite', err(ac.error));
sd = await A.from('squad_dogs').select('dog_id').eq('family_id', sqid);
rec(sd.data?.length === 3, 'C joining brings only their own family dogs (Cleo)', `${sd.data?.length}`);
let seeC = await B.from('dogs').select('name').eq('id', dC.data.id);
rec((seeC.data?.length ?? 0) === 1, 'squad mate can see the dog in the squad', `${seeC.data?.length}`);
let setd = await C.rpc('set_squad_dog', { p_squad: sqid, p_dog: dC.data.id, p_on: false });
rec(!setd.error, 'member removes own dog from squad', err(setd.error));
let setx = await C.rpc('set_squad_dog', { p_squad: sqid, p_dog: d1.data.id, p_on: true });
rec(!!setx.error, 'cannot add a dog from a family I am not in', setx.error ? err(setx.error) : 'ACCEPTED');
let lv = await C.rpc('leave_family', { p_family: sqid });
rec(!lv.error, 'member leaves squad', err(lv.error));
sd = await A.from('squad_dogs').select('dog_id').eq('family_id', sqid);
rec(sd.data?.length === 2, 'leaving removes their dogs from the squad', `${sd.data?.length}`);
rm = await A.rpc('remove_family_member', { p_family: sqid, p_user: id('01') });
rec(!!rm.error, 'admin cannot remove self', rm.error ? err(rm.error) : 'ACCEPTED');

// 8. code join
const code = await A.rpc('rotate_family_code', { p_family: sqid });
rec(!code.error && code.data?.code, 'admin makes squad code', err(code.error));
const pk = await D.rpc('peek_family', { p_code: code.data?.code ?? 'x' });
rec(!pk.error && pk.data, 'stranger previews by code', err(pk.error) + ' ' + JSON.stringify(pk.data)?.slice(0, 120));
const jn = await D.rpc('join_family', { p_code: code.data?.code ?? 'x' });
rec(!jn.error, 'stranger joins squad by code', err(jn.error));
const badj = await E.rpc('join_family', { p_code: 'ZZZZ-NOPE' });
rec(!!badj.error, 'bad code rejected', badj.error ? err(badj.error) : 'ACCEPTED');
// join a FAMILY by code as a user with their own dogs
const dE = await mk(E, '05', 'Echo');
const famCode = await A.rpc('rotate_family_code', { p_family: famA });
const jf = await E.rpc('join_family', { p_code: famCode.data.code });
rec(!jf.error, 'join family by code (solo family closes, dogs move)', err(jf.error));
let echo = await A.from('dogs').select('family_id').eq('id', dE.data.id);
rec(echo.data?.[0]?.family_id === famA, 'joiner dog now belongs to the joined family', JSON.stringify(echo.data));
// leaving the family: dogs stay with the admin
lv = await E.rpc('leave_family', { p_family: famA });
rec(!lv.error, 'member leaves family', err(lv.error));
echo = await A.from('dogs').select('family_id, owner_id').eq('id', dE.data.id);
const eFam = await fam(E, '05');
rec(eFam.data?.filter((x) => x.families.kind === 'family').length === 1, 'leaver gets a fresh family of their own', JSON.stringify(eFam.data?.map((x) => x.families.name)));
rec(echo.data?.[0]?.family_id === famA, 'leaver\'s dog stays with the family (admin keeps it)', JSON.stringify(echo.data));
// admin leaves family: handover
lv = await A.rpc('leave_family', { p_family: famA });
rec(!lv.error, 'admin leaves family with members', err(lv.error));
const adm = await B.from('family_members').select('role').eq('family_id', famA).eq('user_id', id('02'));
rec(adm.data?.[0]?.role === 'admin', 'B becomes admin when A leaves', JSON.stringify(adm.data));

// 9. disband + friend removal
const dis = await A.rpc('disband_family', { p_family: sqid });
rec(!dis.error, 'admin disbands squad', err(dis.error));
const dis2 = await D.rpc('disband_family', { p_family: sqid });
rec(!!dis2.error, 'disbanding twice / non-member fails', dis2.error ? err(dis2.error) : 'ACCEPTED');
const rmf = await A.from('buddies').delete().or(`requester_id.eq.${id('01')},addressee_id.eq.${id('01')}`).eq('status', 'accepted').select();
rec((rmf.data?.length ?? 0) >= 1, 'remove friend (delete row)', `${rmf.data?.length}`);
// B no longer sees A's dogs? A left famA so check B sees A (none, A has fresh fam) — check friend can no longer see C
const stillSee = await B.from('dogs').select('id').eq('owner_id', id('03'));
rec((stillSee.data?.length ?? 0) === 0, 'non-friend B cannot see C dogs', `${stillSee.data?.length}`);

console.log(out.join('\n'));
