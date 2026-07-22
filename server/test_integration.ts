import { ProviderUseCases } from './src/modules/providers/application/useCases/ProviderUseCases';

async function run() {
  const useCases = new ProviderUseCases();
  const tenantId = '11111111-1111-1111-1111-111111111111'; // from the db

  try {
    const provider = await useCases.createProvider(tenantId, {
      name: 'Testing Integration',
      role: 'Dev',
      serviceIds: [],
      schedule: {},
      username: 'test_user_integration_' + Date.now(),
      password: 'mypassword',
      rbacRoleId: '46cf7753-01dd-447f-b88c-4f65be220c86'
    });

    console.log('Successfully created provider:', provider);
  } catch (err: any) {
    console.error('Error creating provider:', err.message);
  }
}

run();
