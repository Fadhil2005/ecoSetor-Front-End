import { apiRequest } from './api';

function normalizeUser(rawUser) {
  return {
    ...rawUser,
    id: rawUser.id_user,
    name: rawUser.nama_lengkap,
  };
}

export async function loginRequest({ username, password }) {
  const res = await apiRequest('/auth/login', {
    method: 'POST',
    auth: false,
    body: {
      username: username.trim(),
      password,
    },
  });

  return {
    token: res.data.token,
    user: normalizeUser(res.data.user),
  };
}

export async function changePasswordRequest({
  password_lama,
  password_baru,
  konfirmasi_password,
}) {
  return apiRequest('/auth/change-password', {
    method: 'PUT',
    body: { password_lama, password_baru, konfirmasi_password },
  });
}

export async function activateAccountRequest({ token, password, confirmPassword }) {
  return apiRequest('/auth/activate', {
    method: 'POST',
    auth: false,
    body: {
      token,
      password,
      confirmPassword,
    },
  });
}