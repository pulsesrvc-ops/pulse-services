import axios from 'axios';

async function test() {
  try {
    const res = await axios.post('http://localhost:3001/api/providers', {
      name: 'Tester2',
      role: 'Admin',
      serviceIds: [],
      username: 'testuser2',
      password: '123',
      rbacRoleId: 'd2551406-039c-4b62-af16-3e0e7a2b005f' // Fake UUID or real one if exists. Wait, if it's a fake UUID, the rbac_user_roles will fail foreign key constraint!
    }, {
      headers: {
        Authorization: 'Bearer test' // Auth will fail if we don't have a valid token.
      }
    });
    console.log(res.data);
  } catch (err: any) {
    console.error(err.response?.data || err.message);
  }
}

test();
