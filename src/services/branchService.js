import { MOCK_BRANCHES, MOCK_USER_LOCATION } from '../mocks/branchesMock';

// Nantinya cukup ganti isi fungsi ini dengan axios.get('/api/branches')
export async function getBranches() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        userLocation: MOCK_USER_LOCATION,
        branches: MOCK_BRANCHES,
      });
    }, 150);
  });
}