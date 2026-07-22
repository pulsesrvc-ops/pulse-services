import dotenv from 'dotenv';
dotenv.config();

function requireEnv(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required environment variable: ${key}`);
  return val;
}

export const config = {
  port: parseInt(process.env.PORT || '3001'),
  jwtSecret: requireEnv('JWT_SECRET_KEY'),
  jwtExpiry: parseInt(process.env.JWT_EXP_SECONDS || '3600'),
  supabaseUrl: requireEnv('SUPABASE_URL'),
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY || '',
  supabaseServiceRoleKey: requireEnv('SUPABASE_SERVICE_ROLE_KEY'),
  verifyToken: requireEnv('VERIFY_TOKEN'),
  whatsappAccessToken: requireEnv('WHATSAPP_ACCESS_TOKEN'),
  openaiApiKey: process.env.OPENAI_API_KEY || '',
};
