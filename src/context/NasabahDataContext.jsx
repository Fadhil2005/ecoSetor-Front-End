import { createContext, useContext, useEffect, useState } from 'react';
import {
  fetchNasabahBootstrap,
  submitAddAccount,
  submitWithdrawal,
} from '../services/nasabahService';
import { useAuth } from './AuthContext';

const NasabahDataContext = createContext(null);

export function NasabahDataProvider({ children }) {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [withdrawals, setWithdrawals] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchNasabahBootstrap().then((res) => {
      if (!active) return;
      // Sinkronkan identitas login dari AuthContext jika user baru aktivasi
      if (user) {
        res.profile.displayName = user.name || res.profile.displayName;
        res.profile.nomorNasabah = user.nomorNasabah || res.profile.nomorNasabah;
        res.profile.username = user.username || res.profile.username;
        res.profile.branchName = user.branch || res.profile.branchName;
      }
      setData(res);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [user]);

  const claimVoucher = (voucherId) => {
    setData((prev) => {
      if (!prev) return prev;
      const target = prev.vouchers.claimable.find((v) => v.id === voucherId);
      if (!target || !target.canClaim) return prev;

      const claimed = {
        ...target,
        variant: 'solidGreen',
        statusLabel: 'Aktif',
        footerText: 'Diklaim hari ini. Berlaku sampai 30 Nov 2026.',
      };

      return {
        ...prev,
        vouchers: {
          ...prev.vouchers,
          mine: [claimed, ...prev.vouchers.mine],
          claimable: prev.vouchers.claimable.filter((v) => v.id !== voucherId),
        },
      };
    });
  };

  const addAccount = async (payload) => {
    const created = await submitAddAccount(payload);
    setData((prev) => ({
      ...prev,
      accounts: [...prev.accounts, created],
    }));
    return created;
  };

  const updatePin = (newPin) => {
    setData((prev) => ({
      ...prev,
      profile: { ...prev.profile, pin: newPin },
    }));
  };

  const createWithdrawal = async ({ method, amount, pin }) => {
    const receipt = await submitWithdrawal({
      method,
      amount,
      pin,
      expectedPin: data.profile.pin,
      currentSaldo: data.profile.saldo,
    });

    setWithdrawals((prev) => ({ ...prev, [receipt.id]: receipt }));
    setData((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        saldo: receipt.remainingSaldo,
      },
      // Bagian yang diperbarui agar kompatibel penuh dengan N2 & N3
      transactions: [
        {
          id: receipt.id,
          type: 'pencairan',
          subType: method.id === 'cash' ? 'cash' : 'bank',
          kindLabel: method.id === 'cash' ? 'Tarik tunai' : 'Ke rekening',
          title:
            method.id === 'cash' ? 'Tarik tunai di cabang' : 'Pencairan ke rekening',
          dateText: receipt.submittedAt,
          shortDate: '23 Nov 2026',
          periodMonths: 1,
          subtitle: `${receipt.submittedAt} · ${receipt.shortDestination} (Diproses)`,
          detailText:
            method.id === 'cash'
              ? 'Tarik tunai di cabang'
              : `Ke rekening ${receipt.shortDestination}`,
          destinationLabel: receipt.destinationLabel,
          fee: receipt.fee,
          receivedAmount: receipt.received,
          amount: -receipt.amount,
          balanceBefore: prev.profile.saldo,
          balanceAfter: receipt.remainingSaldo,
          status: 'Diproses',
          recordedBy: 'Admin Pusat',
          recordedRole: 'Admin',
        },
        ...prev.transactions,
      ],
    }));

    return receipt;
  };

  return (
    <NasabahDataContext.Provider
      value={{
        data,
        loading,
        withdrawals,
        claimVoucher,
        addAccount,
        updatePin,
        createWithdrawal,
      }}
    >
      {children}
    </NasabahDataContext.Provider>
  );
}

export function useNasabahData() {
  const ctx = useContext(NasabahDataContext);
  if (!ctx) throw new Error('useNasabahData harus digunakan di dalam NasabahDataProvider');
  return ctx;
}