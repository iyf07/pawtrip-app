// env: TEST_PW (the shared test password, ask the owner; not stored in the repo), URL, SVC
import { createClient } from '@supabase/supabase-js'; // run from pawtrip/ so it resolves
const admin = createClient(process.env.URL, process.env.SVC, { auth: { persistSession: false } });
const { data: lu } = await admin.auth.admin.listUsers({ perPage: 200 });
for (const u of lu.users.filter((u) => /^testing\d+@example\.com$/.test(u.email))) await admin.auth.admin.deleteUser(u.id);
let ok = 0;
for (let i = 1; i <= 10; i++) {
  const n = String(i).padStart(2, '0');
  const { error } = await admin.auth.admin.createUser({ email: `testing${n}@example.com`, password: process.env.TEST_PW, email_confirm: true, user_metadata: { full_name: `testing${n}` } });
  if (!error) ok++;
}
console.log('created', ok);
