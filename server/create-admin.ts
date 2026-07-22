import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config({ path: '.env' });

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || '';

const supabase = createClient(supabaseUrl, supabaseKey);

async function setupAdmin() {
  const { data: users } = await supabase.from('users').select('*');
  
  if (users && users.length > 0) {
    console.log('Usuários já existem no banco de dados:');
    users.forEach(u => console.log(`- Usuário: ${u.username} | Nome: ${u.name}`));
    return;
  }

  console.log('Nenhum usuário encontrado. Criando usuário admin padrão...');
  
  const hashedPassword = await bcrypt.hash('admin123', 12);
  
  // Create a default tenant first, if not exists.
  const tenantId = '11111111-1111-1111-1111-111111111111';
  
  await supabase.from('tenants').insert({ id: tenantId, name: 'Empresa Padrão' }).select().maybeSingle();

  const { data, error } = await supabase.from('users').insert({
    tenant_id: tenantId,
    username: 'admin',
    password: hashedPassword,
    name: 'Administrador',
    role: 'supervisor',
    permissions: ['*'],
  }).select();

  if (error) {
    console.error('Erro ao criar usuário admin:', error.message);
  } else {
    console.log('Usuário admin criado com sucesso!');
    console.log('Login: admin');
    console.log('Senha: admin123');
  }
}

setupAdmin();
