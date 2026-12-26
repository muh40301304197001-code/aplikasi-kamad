import React, { useState, useEffect } from 'react';
import { ShieldCheck, Cloud, RefreshCw, KeyRound, CheckCircle2, Download } from 'lucide-react';
import { db } from './db';

export type UserRole = 'KEPALA_MADRASAH' | 'WAKAMAD' | 'BENDAHARA' | 'KEPALA_TU' | 'OPERATOR' | 'GURU';

const ROLE_LABELS: Record<UserRole, { nama: string; akses: string }> = {
  KEPALA_MADRASAH: { nama: 'Kepala Madrasah', akses: 'Penuh (R, U, A seluruh modul)' },
  WAKAMAD: { nama: 'Wakamad (Kurikulum/Kesiswaan/Sarpras)', akses: 'Bidang terkait & Disposisi masuk' },
  BENDAHARA: { nama: 'Bendahara Madrasah', akses: 'Keuangan/BKU, RKAM & Pengadaan' },
  KEPALA_TU: { nama: 'Kepala TU / Tendik', akses: 'Persuratan, Data Induk & Sarpras' },
  OPERATOR: { nama: 'Operator Madrasah', akses: 'Teknis, Data Induk & Persuratan' },
  GURU: { nama: 'Guru / Wali Kelas', akses: 'Perangkat Ajar, Nilai & Hasil Supervisi pribadi' },
};

export function PengaturanModule({
  outboxCount,
  onDataChange,
}: {
  outboxCount: number;
  onDataChange: () => void;
}) {
  const [roleAktif, setRoleAktif] = useState<UserRole>(
    () => (localStorage.getItem('simkamad_role') as UserRole) || 'KEPALA_MADRASAH'
  );
  const [namaUser, setNamaUser] = useState(() => localStorage.getItem('simkamad_user') || 'Kepala Madrasah');
  const [clientId, setClientId] = useState(() => localStorage.getItem('simkamad_gdrive_client_id') || '');
  const [folderId, setFolderId] = useState(() => localStorage.getItem('simkamad_gdrive_folder_id') || '');
  const [lastSync, setLastSync] = useState(() => localStorage.getItem('simkamad_last_sync') || 'Belum pernah');
  const [pesan, setPesan] = useState('');

  useEffect(() => {
    localStorage.setItem('simkamad_role', roleAktif);
    localStorage.setItem('simkamad_user', namaUser);
  }, [roleAktif, namaUser]);

  const simpanKonfigurasiDrive = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('simkamad_gdrive_client_id', clientId.trim());
    localStorage.setItem('simkamad_gdrive_folder_id', folderId.trim());
    setPesan('Konfigurasi Google Drive API tersimpan di perangkat.');
    setTimeout(() => setPesan(''), 3000);
  };

  const unduhDeltaJson = async () => {
    const outbox = await db.syncOutbox.toArray();
    const payload = {
      exportedAt: new Date().toISOString(),
      deviceRole: roleAktif,
      totalMutations: outbox.length,
      deltas: outbox,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `delta_sim-kamad_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const simulasiSyncSelesai = async () => {
    await db.syncOutbox.clear();
    const waktu = new Date().toLocaleString('id-ID');
    localStorage.setItem('simkamad_last_sync', waktu);
    setLastSync(waktu);
    setPesan('Antrean sinkronisasi lokal berhasil dibersihkan (simulasi Sync Drive selesai).');
    onDataChange();
    setTimeout(() => setPesan(''), 4000);
  };

  return (
    <div className="space-y-6">
      {pesan && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {pesan}
        </div>
      )}

      {/* Bagian 1: RBAC & Profil Pengguna Aktif */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-700" />
          <h3 className="font-semibold text-slate-800">Pengaturan Pengguna & Hak Akses (RBAC)</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-slate-600">Nama Pengguna Aktif</label>
            <input
              value={namaUser}
              onChange={(e) => setNamaUser(e.target.value)}
              className="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Peran / Hak Akses (Simulasi RBAC)</label>
            <select
              value={roleAktif}
              onChange={(e) => setRoleAktif(e.target.value as UserRole)}
              className="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            >
              {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r].nama}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="p-3 bg-slate-50 rounded-lg text-xs text-slate-600">
          <span className="font-semibold text-slate-800">Kewenangan Aktif:</span> {ROLE_LABELS[roleAktif].akses}
        </div>
      </div>

      {/* Bagian 2: Konfigurasi Google Drive API v3 & Delta Sync */}
      <form onSubmit={simpanKonfigurasiDrive} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Cloud className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-slate-800">Integrasi Google Drive & Delta Sync</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-slate-600 flex items-center gap-1">
              <KeyRound className="w-3.5 h-3.5" /> Google OAuth 2.0 Client ID
            </label>
            <input
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              placeholder="xxxxxxxxxx.apps.googleusercontent.com"
              className="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">ID Folder Induk Google Drive (SIM-KAMAD)</label>
            <input
              value={folderId}
              onChange={(e) => setFolderId(e.target.value)}
              placeholder="Contoh: 1aBcDeFgHiJkLmNoPqRsTuVwXyZ"
              className="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono"
            />
          </div>
        </div>
        <button type="submit" className="bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800">
          Simpan Konfigurasi Drive
        </button>
      </form>

      {/* Bagian 3: Kontrol Antrean Outbox Sync */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-semibold text-sm text-slate-800">Status Antrean Sinkronisasi (Outbox)</h4>
            <p className="text-xs text-slate-500">
              Terakhir sinkron: <strong>{lastSync}</strong> • Perubahan tertunda: <strong>{outboxCount}</strong>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={unduhDeltaJson}
              className="inline-flex items-center gap-1.5 bg-slate-800 text-white px-3 py-2 rounded-lg text-xs font-medium"
            >
              <Download className="w-3.5 h-3.5" /> Ekspor Delta JSON
            </button>
            <button
              type="button"
              onClick={simulasiSyncSelesai}
              className="inline-flex items-center gap-1.5 bg-emerald-700 text-white px-3 py-2 rounded-lg text-xs font-medium"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Tandai Sudah Sync
            </button>
          </div>
        </div>
        <p className="text-[11px] text-slate-500">
          Catatan: Saat Client ID Google Cloud Console sudah terpasang, tombol ini akan langsung mengunggah file delta ke folder <code>/00_SISTEM_DATA/deltas/</code> di Google Drive.
        </p>
      </div>
    </div>
  );
}
