import { MOCK_USERS, MOCK_ACTIVATION_TOKENS } from '../mocks/authMock';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Nantinya ganti dengan axios.post('/api/auth/login', { username, password })
export async function loginRequest({ username, password }) {
  await delay(300);

  const normalized = username.trim().toLowerCase();
  const foundUser = MOCK_USERS.find(
    (u) =>
      (u.username.toLowerCase() === normalized ||
        (u.nomorNasabah && u.nomorNasabah.toLowerCase() === normalized)) &&
      u.password === password
  );

  if (!foundUser) {
    throw new Error('Username atau password salah. Periksa lagi, lalu coba masuk.');
  }

  const { password: _, ...safeUser } = foundUser;
  return {
    token: `mock-jwt-token-${safeUser.id}-${Date.now()}`,
    user: safeUser,
  };
}

// Nantinya ganti dengan axios.get(`/api/auth/activate/${token}`)
export async function verifyActivationToken(token) {
  await delay(250);
  const data = MOCK_ACTIVATION_TOKENS[token];

  if (!data) {
    return { valid: false, expired: false };
  }
  return data;
}

// Nantinya ganti dengan axios.post('/api/auth/activate', { token, password })
export async function activateAccountRequest({ token, password }) {
  await delay(350);
  const data = MOCK_ACTIVATION_TOKENS[token];

  if (!data || !data.valid) {
    throw new Error('Tautan aktivasi tidak valid atau sudah kedaluwarsa.');
  }

  // Simpan juga ke array dummy agar kalau user logout lalu login lagi langsung bisa masuk
  const newUser = {
    id: `usr-${Date.now()}`,
    username: data.username,
    password,
    nomorNasabah: data.nomorNasabah,
    name: data.fullName,
    role: 'nasabah',
    branch: data.branchName,
  };
  MOCK_USERS.push(newUser);

  const { password: _, ...safeUser } = newUser;
  return {
    token: `mock-jwt-activated-${Date.now()}`,
    user: safeUser,
  };
}