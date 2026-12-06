import { useEffect, useMemo, useState } from 'react';
import { Search, Check, Clock, MapPin, Calendar, Navigation, Star } from 'lucide-react';
import NasabahLayout from '../../layouts/NasabahLayout';
import BranchMap from '../../components/public/BranchMap';
import { getBranches } from '../../services/branchService';
import { useNasabahData } from '../../context/NasabahDataContext';

function getBadgeClasses(status) {
  if (status === 'open') return 'bg-eco-soft text-eco-primary';
  if (status === 'later') return 'bg-amber-100 text-amber-800';
  return 'bg-gray-100 text-gray-500';
}

export default function LokasiCabangNasabah() {
  const { data } = useNasabahData();
  const registeredBranchName = data?.profile?.branchName || 'Cabang Krajan';

  const [branches, setBranches] = useState([]);
  const [userLocation, setUserLocation] = useState({ lat: -7.5612, lng: 110.8285 });
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState('nearest');

  useEffect(() => {
    let active = true;
    getBranches().then((res) => {
      if (!active) return;
      setBranches(res.branches);
      setUserLocation(res.userLocation);
      const mine =
        res.branches.find((b) => b.name === registeredBranchName) || res.branches[0];
      if (mine) setSelectedBranch(mine);
    });
    return () => {
      active = false;
    };
  }, [registeredBranchName]);

  const filteredBranches = useMemo(() => {
    return branches
      .filter((branch) => {
        const matchesSearch =
          branch.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          branch.address.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = filterMode === 'openToday' ? branch.isOpenToday : true;
        return matchesSearch && matchesFilter;
      })
      .sort((a, b) => a.distanceMeters - b.distanceMeters);
  }, [branches, searchQuery, filterMode]);

  return (
    <NasabahLayout hideFooter fullHeight>
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Sidebar Kiri */}
        <aside className="w-full lg:w-[400px] xl:w-[420px] border-r border-gray-200 flex flex-col bg-white h-1/2 lg:h-full">
          <div className="p-5 pb-3 border-b border-gray-100">
            <h1 className="text-2xl font-bold text-gray-900">Lokasi cabang EcoSetor</h1>
            <p className="text-sm text-gray-500 mt-1">
              Kamu terdaftar di {registeredBranchName}. Lihat jadwal buka dan jarak cabang lain dari tempatmu.
            </p>

            <div className="relative mt-4">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari cabang atau alamat"
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-eco-primary/30 focus:border-eco-primary"
              />
            </div>

            <div className="flex items-center gap-2 mt-3">
              <button
                type="button"
                onClick={() => setFilterMode('nearest')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                  filterMode === 'nearest'
                    ? 'bg-eco-soft text-eco-primary border-eco-primary'
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                Terdekat
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('openToday')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                  filterMode === 'openToday'
                    ? 'bg-eco-soft text-eco-primary border-eco-primary'
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                Buka hari ini
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            {filteredBranches.map((branch) => {
              const isSelected = selectedBranch?.id === branch.id;
              const isMine = branch.name === registeredBranchName;
              return (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => setSelectedBranch(branch)}
                  className={`w-full text-left p-4 rounded-2xl border transition ${
                    isSelected
                      ? 'border-eco-primary bg-eco-soft/20 ring-1 ring-eco-primary'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h2 className="font-bold text-gray-900 text-sm">{branch.name}</h2>
                    {!isMine && (
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${getBadgeClasses(
                          branch.status
                        )}`}
                      >
                        {branch.statusLabel}
                      </span>
                    )}
                  </div>

                  {isMine && (
                    <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200/80">
                        <Star className="w-3 h-3" />
                        Cabang kamu
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${getBadgeClasses(
                          branch.status
                        )}`}
                      >
                        {branch.statusLabel}
                      </span>
                    </div>
                  )}

                  <div className="space-y-1.5 text-xs text-gray-500">
                    <p className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                      <span>{branch.address}</span>
                    </p>
                    <p className="flex items-start gap-2">
                      <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                      <span>{branch.schedule}</span>
                    </p>
                    <p className="flex items-start gap-2">
                      <Navigation className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                      <span>{branch.distanceText}</span>
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Peta Kanan */}
        <section className="flex-1 h-1/2 lg:h-full relative bg-gray-100">
          <BranchMap
            branches={filteredBranches}
            userLocation={userLocation}
            selectedBranch={selectedBranch}
            onSelectBranch={setSelectedBranch}
            onClosePopup={() => setSelectedBranch(null)}
            registeredBranchName={registeredBranchName}
          />
        </section>
      </div>
    </NasabahLayout>
  );
}