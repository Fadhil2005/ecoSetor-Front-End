import {
  MOCK_NASABAH_PROFILE,
  MOCK_MONTHLY_DEPOSITS,
  MOCK_TRANSACTIONS,
  MOCK_ACCOUNTS,
  MOCK_VOUCHERS,
  MOCK_WASTE_CATEGORIES,
  MOCK_WASTE_ITEMS,
} from '../mocks/nasabahMock';

const delay = (ms = 150) => new Promise((resolve) => setTimeout(resolve, ms));

export async function fetchNasabahBootstrap() {
  await delay(150);
  return {
    profile: { ...MOCK_NASABAH_PROFILE },
    monthlyDeposits: MOCK_MONTHLY_DEPOSITS.map((m) => ({ ...m })),
    transactions: MOCK_TRANSACTIONS.map((t) => ({ ...t })),
    accounts: MOCK_ACCOUNTS.map((a) => ({ ...a })),
    vouchers: {
      mine: MOCK_VOUCHERS.mine.map((v) => ({ ...v })),
      claimable: MOCK_VOUCHERS.claimable.map((v) => ({ ...v })),
      history: MOCK_VOUCHERS.history.map((h) => ({ ...h })),
    },
    wasteCategories: MOCK_WASTE_CATEGORIES,
    wasteItems: MOCK_WASTE_ITEMS,
  };
}

export async function submitAddAccount(payload) {
  await delay(250);
  const { type, provider, number, ownerName } = payload;
  const digits = number.replace(/\D/g, '');
  const last4 = digits.slice(-4) || '0000';
  const maskedNumber =
    type === 'ewallet'
      ? `${provider} ${digits.slice(0, 4) || '0812'} •••• ${last4}`
      : `${provider} •••• ${last4}`;

  const nowText = 'Hari ini, baru diajukan';
  return {
    id: `acc-${Date.now()}`,
    type,
    provider,
    maskedNumber,
    rawNumber: number,
    ownerName,
    status: 'pending',
    statusLabel: 'Menunggu verifikasi',
    fee: type === 'bank' ? 2500 : 1000,
    subtitleProfile: `${type === 'bank' ? 'Rekening bank' : 'E-wallet'}, atas nama ${ownerName}. Diajukan ${nowText}`,
    subtitleWithdraw: `${type === 'bank' ? 'Rekening bank' : 'E-wallet'}. Bisa dipakai setelah diverifikasi pengurus cabang.`,
  };
}

export async function submitWithdrawal({ method, amount, pin, expectedPin, currentSaldo }) {
  await delay(300);
  if (pin !== expectedPin) {
    throw new Error('PIN transaksi salah. Untuk mode demo gunakan PIN: 123456.');
  }
  if (amount < 20000) {
    throw new Error('Minimal pencairan adalah Rp20.000.');
  }
  if (amount > currentSaldo) {
    throw new Error('Nominal melebihi saldo tersedia.');
  }

  const fee = method.fee || 0;
  const received = amount - fee;
  const remaining = currentSaldo - amount;
  const code = `CR-2026-${String(Math.floor(42 + Math.random() * 900)).padStart(4, '0')}`;

  return {
    id: code,
    destinationLabel:
      method.id === 'cash'
        ? 'Tunai di Cabang Krajan'
        : `${method.maskedNumber} a.n. ${method.ownerName}`,
    shortDestination: method.id === 'cash' ? 'Tunai di cabang' : method.maskedNumber,
    amount,
    fee,
    received,
    remainingSaldo: remaining,
    submittedAt: '23 Nov 2026, 11.05',
    deadlineAt: '24 Nov 2026, 11.05',
    status: 'Diproses',
  };
}