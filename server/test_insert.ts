import { supabase } from './src/lib/supabase';

async function test() {
  const { data: users } = await supabase.from('users').select('tenant_id').limit(1);
  const tenant_id = users && users[0] ? users[0].tenant_id : null;
  console.log('Using tenant:', tenant_id);

  if (!tenant_id) return;

  const { data, error } = await supabase
    .from('users')
    .insert({
      tenant_id: tenant_id,
      username: 'test_insert_' + Date.now(),
      password: 'xxx',
      name: 'Test',
      role: 'agent',
      agent_id: 'TEST' + Date.now()
    });

  console.log('Error:', error);
}

test();
