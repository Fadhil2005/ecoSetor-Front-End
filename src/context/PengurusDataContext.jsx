import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  fetchPengurusBootstrap,
  fetchTransaksiDetail,
  fetchVerifikasiRekeningDetail,
  submitCreateNasabah,
  submitCreateSetoran,
  submitProsesTarikTunai,
  submitVerifikasiRekening,
  submitResetVerifikasiRekening,
  submitTeruskanPencairan,
  submitTolakPencairan,
} from '../services/pengurusService';
import { useAuth } from './AuthContext';

const PengurusDataContext = createContext(null);

export function PengurusDataProvider({ children }) {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshData = useCallback(
    async ({ silent = false } = {}) => {
      if (!user) {
        setData(null);
        setLoading(false);
        return;
      }

      if (!silent) setLoading(true);
      setError('');
      try {
        const res = await fetchPengurusBootstrap(user);
        setData(res);
      } catch (err) {
        console.error('Gagal memuat data pengurus:', err);
        setError(err.message || 'Gagal memuat data cabang.');
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [user]
  );

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const registerNasabah = async (payload) => {
    const res = await submitCreateNasabah(payload);
    await refreshData({ silent: true });
    return res;
  };

  const createSetoran = async (payload) => {
    const res = await submitCreateSetoran(payload);
    await refreshData({ silent: true });
    return res;
  };

  const prosesTarikTunai = async (transaksiId) => {
    const res = await submitProsesTarikTunai(transaksiId);
    await refreshData({ silent: true });
    return res;
  };

  const getTransaksiDetail = async (transaksiId) => {
    return fetchTransaksiDetail(transaksiId);
  };

  const getVerifikasiRekeningDetail = async (rekeningId) => {
    return fetchVerifikasiRekeningDetail(rekeningId);
  };

  const verifikasiRekening = async (payload) => {
    const res = await submitVerifikasiRekening(payload);
    await refreshData({ silent: true });
    return res;
  };

  const resetVerifikasiRekening = async (rekeningId, catatan) => {
    const res = await submitResetVerifikasiRekening(rekeningId, catatan);
    await refreshData({ silent: true });
    return res;
  };

  const teruskanPencairan = async (transaksiId, catatan) => {
    const res = await submitTeruskanPencairan(transaksiId, catatan);
    await refreshData({ silent: true });
    return res;
  };

  const tolakPencairan = async (transaksiId, catatan) => {
    const res = await submitTolakPencairan(transaksiId, catatan);
    await refreshData({ silent: true });
    return res;
  };

  return (
    <PengurusDataContext.Provider
      value={{
        data,
        loading,
        error,
        refreshData,
        registerNasabah,
        createSetoran,
        prosesTarikTunai,
        getTransaksiDetail,
        getVerifikasiRekeningDetail,
        verifikasiRekening,
        resetVerifikasiRekening,
        teruskanPencairan,
        tolakPencairan,
      }}
    >
      {children}
    </PengurusDataContext.Provider>
  );
}

export function usePengurusData() {
  const ctx = useContext(PengurusDataContext);
  if (!ctx) {
    throw new Error('usePengurusData harus digunakan di dalam PengurusDataProvider');
  }
  return ctx;
}