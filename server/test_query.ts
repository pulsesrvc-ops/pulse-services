import { supabase } from './src/lib/supabase';

async function run() {
  const { data, error } = await supabase
    .from('providers')
    .select('*, users(id, username, rbac_user_roles(role_id))')
    .limit(1);
    
  console.log(JSON.stringify(data, null, 2));
  console.log('Error:', error);
}

run();
