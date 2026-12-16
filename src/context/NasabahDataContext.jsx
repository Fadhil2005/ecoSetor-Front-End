import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  fetchNasabahBootstrap,
  fetchNasabahVouchers,
  submitAddAccount,
  submitClaimVoucher,
  submitCreatePin,
  submitUpdatePin,
  submitWithdrawal,
} from '../services/nasabahService';
import { useAuth } from './AuthContext';

const NasabahDataContext = createContext(null);

export function NasabahDataProvider({ children }) {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [withdrawals, setWithdrawals] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshData = useCallback(
    async ({ silent = false } = {}) => {
      if (!user) {
        setData(null);
        setWithdrawals({});
        setLoading(false);
        return;
      }

      if (!silent) setLoading(true);
      setError('');
      try {
        const res = await fetchNasabahBootstrap(user);
        setData(res);
        if (res.withdrawals) {
          setWithdrawals((prev) => ({ ...prev, ...res.withdrawals }));
        }
      } catch (err) {
        console.error('Gagal memuat data nasabah:', err);
        setError(err.message || 'Gagal memuat data nasabah.');
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [user]
  );

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const claimVoucher = async (voucherId) => {
    const res = await submitClaimVoucher(voucherId);
    const updatedVouchers = await fetchNasabahVouchers();
    setData((prev) => (prev ? { ...prev, vouchers: updatedVouchers } : prev));
    return res;
  };

  const addAccount = async (payload) => {
    const created = await submitAddAccount(payload);
    setData((prev) =>
      prev ? { ...prev, accounts: [...prev.accounts, created] } : prev
    );
    return created;
  };

  const createPin = async ({ pin, confirmPin }) => {
    return submitCreatePin({ pin, confirmPin });
  };

  const updatePin = async ({ oldPin, newPin, confirmPin }) => {
    return submitUpdatePin({ oldPin, newPin, confirmPin });
  };

  const createWithdrawal = async ({ method, amount, pin }) => {
    const receipt = await submitWithdrawal({
      method,
      amount,
      pin,
      currentSaldo: data?.profile?.saldo ?? 0,
      branchName: data?.profile?.branchName || 'Cabang EcoSetor',
    });

    setWithdrawals((prev) => ({ ...prev, [receipt.id]: receipt }));
    setData((prev) => {
      if (!prev) return prev;
      const isCash = method.id === 'cash' || method.type === 'cash';
      return {
        ...prev,
        profile: {
          ...prev.profile,
          saldo: receipt.remainingSaldo,
        },
        transactions: [
          {
            id: receipt.id,
            transaksiId: receipt.transaksiId,
            type: 'pencairan',
            subType: isCash ? 'cash' : 'bank',
            kindLabel: isCash ? 'Tarik tunai' : 'Ke rekening',
            title: isCash ? 'Tarik tunai di cabang' : 'Pencairan ke rekening',
            dateText: receipt.submittedAt,
            shortDate: 'Hari ini',
            periodMonths: 1,
            subtitle: `${receipt.submittedAt} · ${receipt.shortDestination} (${receipt.status})`,
            detailText: isCash
              ? receipt.destinationLabel
              : `Ke rekening ${receipt.shortDestination}`,
            destinationLabel: receipt.destinationLabel,
            fee: receipt.fee,
            receivedAmount: receipt.received,
            amount: -receipt.amount,
            balanceBefore: prev.profile.saldo,
            balanceAfter: receipt.remainingSaldo,
            status: receipt.status,
            recordedBy: isCash ? 'Pengurus Cabang' : 'Admin Pusat',
            recordedRole: isCash ? 'Pengurus' : 'Admin',
          },
          ...prev.transactions,
        ],
      };
    });

    // Sinkronkan ulang saldo & riwayat di latar belakang agar 100% sesuai database
    refreshData({ silent: true });

    return receipt;
  };

  return (
    <NasabahDataContext.Provider
      value={{
        data,
        loading,
        error,
        withdrawals,
        refreshData,
        claimVoucher,
        addAccount,
        createPin,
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