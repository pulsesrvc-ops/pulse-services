import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: 'server/.env' });

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || '';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkDb() {
  const { data: flows } = await supabase.from('flows').select('*');
  console.log('Flows:', flows);
  
  if (flows && flows.length > 0) {
    const { data: nodes } = await supabase.from('flow_nodes').select('*').eq('flow_id', flows[0].id);
    console.log('Flow Nodes:', nodes);
  }

  const { data: actions } = await supabase.from('action_messages').select('*');
  console.log('Action Messages:', actions);
}

checkDb();
