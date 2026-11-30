export const MOCK_USERS = [
  {
    id: 'usr-1',
    username: 'sumarni',
    password: 'password123',
    nomorNasabah: 'NSB-0012',
    name: 'Ibu Sumarni',
    role: 'nasabah',
    branch: 'Cabang Krajan',
  },
  {
    id: 'usr-2',
    username: 'pengurus',
    password: 'password123',
    name: 'Pak Budi (Pengurus)',
    role: 'pengurus',
    branch: 'Cabang Krajan',
  },
  {
    id: 'usr-3',
    username: 'admin',
    password: 'password123',
    name: 'Admin EcoSetor',
    role: 'admin',
  },
];

export const MOCK_ACTIVATION_TOKENS = {
  'demo-valid': {
    valid: true,
    expired: false,
    shortName: 'Bu Ani',
    fullName: 'Bu Ani Rahmawati',
    nomorNasabah: 'NSB-0063',
    username: 'ani.rahmawati',
    branchName: 'Cabang Krajan',
  },
  'demo-expired': {
    valid: false,
    expired: true,
  },
};