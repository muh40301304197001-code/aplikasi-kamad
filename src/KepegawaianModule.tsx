import React, { useState, useEffect } from 'react';
import { Plus, Trash2, UserCheck, FileBadge, Award, GraduationCap } from 'lucide-react';
import { db, buatId, type KepegawaianItem } from './db';

export function KepegawaianModule({ onDataChange }: { onDataChange: () => void }) {
  const [items, setItems] = useState<KepegawaianItem[]>([]);
  const [kategori, setKategori] = useState<KepegawaianItem['kategori']>('PRESENSI');
  const [namaGtk, setNamaGtk] = useState('');
  const [judulAtauStatus, setJudulAtauStatus] = useState('Hadir');
  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [skorAtauJp, setSkorAtauJp] = useState('');
  const [keterangan, setKeterangan] = useState('');

  const muatData = async () => {
    const data = await db.kepegawaianItems.filter((x) => !x.deletedAt).toArray();
    setItems(data.reverse());
  };

  useEffect(() => { muatData(); }, []);

  const simpan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaGtk || !judulAtauStatus) return;
    const now = new Date().toISOString();
    const baru: KepegawaianItem = {
      id: buatId(), kategori, namaGtk, judulAtauStatus, tanggal,
      skorAtauJp: skorAtauJp || '-', keterangan: keterangan || '-',
      version: 1, updatedAt: now, syncStatus: 'PENDING_CREATE', deletedAt: null,
    };
    await db.kepegawaianItems.add(baru);
    await db.syncOutbox.add({ entityType: 'kepegawaianItem', entityId: baru.id, action: 'CREATE', payload: JSON.stringify(baru), createdAt: now });
    setNamaGtk(''); setSkorAtauJp(''); setKeterangan('');
    await muatData(); onDataChange();
  };

  const hapus = async (id: string) => {
    const now = new Date().toISOString();
    await db.kepegawaianItems.update(id, { deletedAt: now, syncStatus: 'PENDING_DELETE' });
    await db.syncOutbox.add({ entityType: 'kepegawaianItem', entityId: id, action: 'DELETE', payload: JSON.stringify({ id, deletedAt: now }), createdAt: now });
    await muatData(); onDataChange();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={simpan} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <h3 className="font-semibold text-slate-800 flex items-center gap-2"><Plus className="w-4 h-4 text-emerald-600" /> Catat Data Kepegawaian & Kinerja GTK</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select value={kategori} onChange={(e) => {
            const val = e.target.value as KepegawaianItem['kategori'];
            setKategori(val);
            setJudulAtauStatus(val === 'PRESENSI' ? 'Hadir' : '');
          }} className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white">
            <option value="PRESENSI">Presensi Harian GTK</option>
            <option value="SK_TUGAS">SK Pembagian Tugas</option>
            <option value="PKG">Penilaian Kinerja Guru (PKG)</option>
            <option value="DIKLAT">Diklat / MGMP / Sertifikat</option>
          </select>
          <input value={namaGtk} onChange={(e) => setNamaGtk(e.target.value)} placeholder="Nama Guru / Tendik" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" required />
          <input value={judulAtauStatus} onChange={(e) => setJudulAtauStatus(e.target.value)} placeholder={kategori === 'PRESENSI' ? 'Status (Hadir/Izin/Sakit/DL)' : 'Nomor SK / Judul PKG / Nama Diklat'} className="border border-slate-300 rounded-lg px-3 py-2 text-sm" required />
          <input type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          <input value={skorAtauJp} onChange={(e) => setSkorAtauJp(e.target.value)} placeholder={kategori === 'PKG' ? 'Nilai / Predikat PKG' : kategori === 'DIKLAT' ? 'Jumlah JP' : 'Jam / Beban Mengajar'} className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          <input value={keterangan} onChange={(e) => setKeterangan(e.target.value)} placeholder="Keterangan tambahan" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
        </div>
        <button type="submit" className="bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-800">Simpan Data Kepegawaian</button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2">
        <h4 className="font-semibold text-sm text-slate-800">Riwayat Kepegawaian & Kinerja ({items.length})</h4>
        {items.length === 0 ? <p className="text-xs text-slate-500">Belum ada data presensi, SK tugas, PKG, atau diklat.</p> : items.map((it) => (
          <div key={it.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg text-xs">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold text-[10px]">
                  {it.kategori === 'PRESENSI' && <UserCheck className="w-3 h-3" />}
                  {it.kategori === 'SK_TUGAS' && <FileBadge className="w-3 h-3" />}
                  {it.kategori === 'PKG' && <Award className="w-3 h-3" />}
                  {it.kategori === 'DIKLAT' && <GraduationCap className="w-3 h-3" />}
                  {it.kategori}
                </span>
                <span className="font-bold text-slate-900">{it.namaGtk}</span>
              </div>
              <p className="text-slate-600">{it.judulAtauStatus} • Tanggal: {it.tanggal} • {it.skorAtauJp}</p>
              {it.keterangan !== '-' && <p className="text-slate-400">{it.keterangan}</p>}
            </div>
            <button onClick={() => hapus(it.id)} className="text-red-500 p-1"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}
