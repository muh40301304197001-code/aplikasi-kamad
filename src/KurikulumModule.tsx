import React, { useState, useEffect } from 'react';
import { Plus, Trash2, BookOpen, Calendar, FileCheck } from 'lucide-react';
import { db, buatId, type KurikulumItem } from './db';

export function KurikulumModule({ onDataChange }: { onDataChange: () => void }) {
  const [items, setItems] = useState<KurikulumItem[]>([]);
  const [kategori, setKategori] = useState<KurikulumItem['kategori']>('JADWAL');
  const [judul, setJudul] = useState('');
  const [kelasAtauMapel, setKelasAtauMapel] = useState('');
  const [guruPengampu, setGuruPengampu] = useState('');
  const [tanggalAtauHari, setTanggalAtauHari] = useState('');
  const [status, setStatus] = useState<KurikulumItem['status']>('Aktif');

  const muatData = async () => {
    const data = await db.kurikulumItems.filter((x) => !x.deletedAt).toArray();
    setItems(data.reverse());
  };

  useEffect(() => { muatData(); }, []);

  const simpan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!judul) return;
    const now = new Date().toISOString();
    const baru: KurikulumItem = {
      id: buatId(), kategori, judul,
      kelasAtauMapel: kelasAtauMapel || '-', guruPengampu: guruPengampu || '-',
      tanggalAtauHari: tanggalAtauHari || '-', status,
      version: 1, updatedAt: now, syncStatus: 'PENDING_CREATE', deletedAt: null,
    };
    await db.kurikulumItems.add(baru);
    await db.syncOutbox.add({ entityType: 'kurikulumItem', entityId: baru.id, action: 'CREATE', payload: JSON.stringify(baru), createdAt: now });
    setJudul(''); setKelasAtauMapel(''); setGuruPengampu(''); setTanggalAtauHari('');
    await muatData(); onDataChange();
  };

  const hapus = async (id: string) => {
    const now = new Date().toISOString();
    await db.kurikulumItems.update(id, { deletedAt: now, syncStatus: 'PENDING_DELETE' });
    await db.syncOutbox.add({ entityType: 'kurikulumItem', entityId: id, action: 'DELETE', payload: JSON.stringify({ id, deletedAt: now }), createdAt: now });
    await muatData(); onDataChange();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={simpan} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <h3 className="font-semibold text-slate-800 flex items-center gap-2"><Plus className="w-4 h-4 text-emerald-600" /> Tambah Data Kurikulum & Akademik</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select value={kategori} onChange={(e) => setKategori(e.target.value as KurikulumItem['kategori'])} className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white">
            <option value="JADWAL">Jadwal Pelajaran</option>
            <option value="PERANGKAT">Perangkat Ajar (Modul/ATP/Prota)</option>
            <option value="KALENDER">Kalender Pendidikan</option>
          </select>
          <input value={judul} onChange={(e) => setJudul(e.target.value)} placeholder="Judul / Nama Mapel / Agenda" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" required />
          <input value={kelasAtauMapel} onChange={(e) => setKelasAtauMapel(e.target.value)} placeholder="Kelas / Rombel / Semester" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          <input value={guruPengampu} onChange={(e) => setGuruPengampu(e.target.value)} placeholder="Guru Pengampu / PIC" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          <input value={tanggalAtauHari} onChange={(e) => setTanggalAtauHari(e.target.value)} placeholder="Hari & Jam / Tanggal" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          <select value={status} onChange={(e) => setStatus(e.target.value as KurikulumItem['status'])} className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white">
            <option value="Aktif">Aktif</option>
            <option value="Siap Ditelaah">Siap Ditelaah</option>
            <option value="Tervalidasi">Tervalidasi</option>
          </select>
        </div>
        <button type="submit" className="bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium">Simpan Kurikulum</button>
      </form>
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2">
        <h4 className="font-semibold text-sm text-slate-800">Daftar Kurikulum & Akademik ({items.length})</h4>
        {items.length === 0 ? <p className="text-xs text-slate-500">Belum ada data.</p> : items.map((it) => (
          <div key={it.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg text-xs">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold text-[10px]">
                  {it.kategori === 'JADWAL' && <Calendar className="w-3 h-3" />}
                  {it.kategori === 'PERANGKAT' && <FileCheck className="w-3 h-3" />}
                  {it.kategori === 'KALENDER' && <BookOpen className="w-3 h-3" />}
                  {it.kategori}
                </span>
                <span className="font-bold text-slate-900">{it.judul}</span>
              </div>
              <p className="text-slate-500">{it.kelasAtauMapel} • Guru/PIC: {it.guruPengampu} • Waktu: {it.tanggalAtauHari}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-medium">{it.status}</span>
              <button onClick={() => hapus(it.id)} className="text-red-500 p-1"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
