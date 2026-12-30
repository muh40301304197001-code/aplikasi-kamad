import React, { useState, useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  Users,
  Mail,
  ClipboardCheck,
  CalendarClock,
  Wallet,
  Building2,
  Trophy,
  Search,
  Printer,
  Download,
  CheckCircle2,
  Clock,
  Send,
  Plus,
  Trash2,
  Wifi,
  WifiOff,
  FileText,
  Eraser,
  BookOpen,
  UserCheck,
  Settings,
} from 'lucide-react';
import { KurikulumModule } from './KurikulumModule';
import { KepegawaianModule } from './KepegawaianModule';
import { PengaturanModule } from './PengaturanModule';
import {
  db,
  buatId,
  type SuratMasuk,
  type Disposisi,
  type StaffGTK,
  type Siswa,
  type Supervisi,
  type Rapat,
  type ActionItem,
  type RkamProgram,
  type KeuanganBku,
  type SarprasAset,
  type PrestasiHumas,
} from './db';

type Menu = 'dashboard' | 'persuratan' | 'kurikulum' | 'supervisi' | 'kepegawaian' | 'rapat' | 'keuangan' | 'sarpras' | 'prestasi' | 'laporan' | 'master' | 'pengaturan';

const rupiah = (n: number) => 'Rp ' + n.toLocaleString('id-ID');

export function App() {
  const [menu, setMenu] = useState<Menu>('dashboard');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [kataKunci, setKataKunci] = useState('');

  // Data state
  const [suratList, setSuratList] = useState<SuratMasuk[]>([]);
  const [disposisiList, setDisposisiList] = useState<Disposisi[]>([]);
  const [gtkList, setGtkList] = useState<StaffGTK[]>([]);
  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [supervisiList, setSupervisiList] = useState<Supervisi[]>([]);
  const [rapatList, setRapatList] = useState<Rapat[]>([]);
  const [actionList, setActionList] = useState<ActionItem[]>([]);
  const [rkamList, setRkamList] = useState<RkamProgram[]>([]);
  const [bkuList, setBkuList] = useState<KeuanganBku[]>([]);
  const [sarprasList, setSarprasList] = useState<SarprasAset[]>([]);
  const [prestasiList, setPrestasiList] = useState<PrestasiHumas[]>([]);
  const [outboxCount, setOutboxCount] = useState(0);

  // Form Surat & Disposisi
  const [noSurat, setNoSurat] = useState('');
  const [pengirim, setPengirim] = useState('');
  const [perihal, setPerihal] = useState('');
  const [disposisiSuratId, setDisposisiSuratId] = useState<string | null>(null);
  const [tujuan, setTujuan] = useState('Wakamad Kurikulum');
  const [instruksi, setInstruksi] = useState('');
  const [sifat, setSifat] = useState<'Biasa' | 'Penting' | 'Segera'>('Penting');
  const [tenggat, setTenggat] = useState(new Date().toISOString().slice(0, 10));

  // Form GTK & Siswa
  const [nip, setNip] = useState('');
  const [namaGtk, setNamaGtk] = useState('');
  const [jabatan, setJabatan] = useState('Guru');
  const [statusGtk, setStatusGtk] = useState<StaffGTK['statusKepegawaian']>('PNS');
  const [mapel, setMapel] = useState('');
  const [nisn, setNisn] = useState('');
  const [namaSiswa, setNamaSiswa] = useState('');
  const [kelas, setKelas] = useState('VII-A');

  // Form Supervisi
  const [supJenis, setSupJenis] = useState<'AKADEMIK' | 'MANAJERIAL'>('AKADEMIK');
  const [supTarget, setSupTarget] = useState('');
  const [supUnit, setSupUnit] = useState('');
  const [supTanggal, setSupTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [skor1, setSkor1] = useState(85);
  const [skor2, setSkor2] = useState(88);
  const [skor3, setSkor3] = useState(86);
  const [supTemuan, setSupTemuan] = useState('');
  const [supRtl, setSupRtl] = useState('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawing = useRef(false);

  // Form Rapat
  const [rapatJudul, setRapatJudul] = useState('');
  const [rapatTgl, setRapatTgl] = useState(new Date().toISOString().slice(0, 10));
  const [rapatPeserta, setRapatPeserta] = useState('Dewan Guru & Staf TU');
  const [rapatNotulen, setRapatNotulen] = useState('');
  const [aktifRapatId, setAktifRapatId] = useState<string | null>(null);
  const [tugasBaru, setTugasBaru] = useState('');
  const [picBaru, setPicBaru] = useState('');
  const [tenggatTugas, setTenggatTugas] = useState(new Date().toISOString().slice(0, 10));

  // Form RKAM & BKU
  const [rkamKode, setRkamKode] = useState('SNP-1');
  const [rkamNama, setRkamNama] = useState('');
  const [rkamSumber, setRkamSumber] = useState<'BOS' | 'Komite' | 'Hibah'>('BOS');
  const [rkamPagu, setRkamPagu] = useState('');
  const [bkuRkamId, setBkuRkamId] = useState('');
  const [bkuUraian, setBkuUraian] = useState('');
  const [bkuJenis, setBkuJenis] = useState<'MASUK' | 'KELUAR'>('KELUAR');
  const [bkuNominal, setBkuNominal] = useState('');

  // Form Sarpras
  const [kodeAset, setKodeAset] = useState('');
  const [namaBarang, setNamaBarang] = useState('');
  const [ruangan, setRuangan] = useState('');
  const [jumlahBarang, setJumlahBarang] = useState(1);
  const [kondisiBarang, setKondisiBarang] = useState<SarprasAset['kondisi']>('Baik');

  // Form Prestasi & Humas
  const [phKat, setPhKat] = useState<'PRESTASI' | 'HUMAS'>('PRESTASI');
  const [phJudul, setPhJudul] = useState('');
  const [phPihak, setPhPihak] = useState('');
  const [phTingkat, setPhTingkat] = useState('Kabupaten/Kota');
  const [phTgl, setPhTgl] = useState(new Date().toISOString().slice(0, 10));
  const [phKet, setPhKet] = useState('');

  const muatSemuaData = async () => {
    const [s, d, g, sw, sp, rp, act, rk, bk, sr, ph, ob] = await Promise.all([
      db.suratMasuk.filter((x) => !x.deletedAt).toArray(),
      db.disposisi.filter((x) => !x.deletedAt).toArray(),
      db.staffGtk.filter((x) => !x.deletedAt).toArray(),
      db.siswa.filter((x) => !x.deletedAt).toArray(),
      db.supervisi.filter((x) => !x.deletedAt).toArray(),
      db.rapat.filter((x) => !x.deletedAt).toArray(),
      db.actionItems.filter((x) => !x.deletedAt).toArray(),
      db.rkamPrograms.filter((x) => !x.deletedAt).toArray(),
      db.keuanganBku.filter((x) => !x.deletedAt).toArray(),
      db.sarprasAset.filter((x) => !x.deletedAt).toArray(),
      db.prestasiHumas.filter((x) => !x.deletedAt).toArray(),
      db.syncOutbox.count(),
    ]);
    setSuratList(s.reverse()); setDisposisiList(d.reverse()); setGtkList(g); setSiswaList(sw);
    setSupervisiList(sp.reverse()); setRapatList(rp.reverse()); setActionList(act.reverse());
    setRkamList(rk.reverse()); setBkuList(bk.reverse()); setSarprasList(sr.reverse());
    setPrestasiList(ph.reverse()); setOutboxCount(ob);
  };

  useEffect(() => {
    muatSemuaData();
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => { window.removeEventListener('online', onOnline); window.removeEventListener('offline', onOffline); };
  }, []);

  // Ekspor Backup JSON (Siap diunggah ke Google Drive)
  const unduhBackupJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      version: 'SIM-KAMAD-v1.0',
      data: { suratList, disposisiList, gtkList, siswaList, supervisiList, rapatList, actionList, rkamList, bkuList, sarprasList, prestasiList },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_sim-kamad_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Helper Canvas TTD Digital
  const getPos = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    if ('touches' in e) return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  const mulaiGambar = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.beginPath(); ctx.moveTo(x, y); isDrawing.current = true;
  };
  const gambarTtd = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.strokeStyle = '#0f172a'; ctx.lineTo(x, y); ctx.stroke();
  };
  const selesaiGambar = () => { isDrawing.current = false; };
  const hapusTtd = () => { canvasRef.current?.getContext('2d')?.clearRect(0, 0, 360, 110); };

  // Simpan Handlers
  const simpanSurat = async (e: React.FormEvent) => {
    e.preventDefault(); if (!noSurat || !pengirim || !perihal) return;
    const now = new Date().toISOString();
    const data: SuratMasuk = { id: buatId(), nomorSurat: noSurat, pengirim, perihal, tanggalSurat: now.slice(0, 10), status: 'Menunggu Disposisi', version: 1, updatedAt: now, syncStatus: 'PENDING_CREATE', deletedAt: null };
    await db.suratMasuk.add(data);
    await db.syncOutbox.add({ entityType: 'suratMasuk', entityId: data.id, action: 'CREATE', payload: JSON.stringify(data), createdAt: now });
    setNoSurat(''); setPengirim(''); setPerihal(''); muatSemuaData();
  };

  const simpanDisposisi = async (e: React.FormEvent) => {
    e.preventDefault(); if (!disposisiSuratId || !instruksi) return;
    const now = new Date().toISOString();
    const disp: Disposisi = { id: buatId(), suratId: disposisiSuratId, tujuan, instruksi, sifat, tenggat, statusTindakLanjut: 'Belum Dibaca', version: 1, updatedAt: now, syncStatus: 'PENDING_CREATE', deletedAt: null };
    await db.disposisi.add(disp);
    await db.suratMasuk.update(disposisiSuratId, { status: 'Sedang Diproses', updatedAt: now, syncStatus: 'PENDING_UPDATE' });
    await db.syncOutbox.add({ entityType: 'disposisi', entityId: disp.id, action: 'CREATE', payload: JSON.stringify(disp), createdAt: now });
    setDisposisiSuratId(null); setInstruksi(''); muatSemuaData();
  };

  const selesaikanSurat = async (id: string) => {
    const now = new Date().toISOString();
    await db.suratMasuk.update(id, { status: 'Selesai', updatedAt: now, syncStatus: 'PENDING_UPDATE' });
    await db.syncOutbox.add({ entityType: 'suratMasuk', entityId: id, action: 'UPDATE', payload: JSON.stringify({ status: 'Selesai', updatedAt: now }), createdAt: now });
    muatSemuaData();
  };

  const simpanSupervisi = async (e: React.FormEvent) => {
    e.preventDefault(); if (!supTarget) return;
    const now = new Date().toISOString();
    const rata = Number(((skor1 + skor2 + skor3) / 3).toFixed(1));
    const predikat = rata >= 91 ? 'Sangat Baik' : rata >= 81 ? 'Baik' : rata >= 71 ? 'Cukup' : 'Perlu Pembinaan';
    const data: Supervisi = { id: buatId(), jenis: supJenis, targetNama: supTarget, mapelAtauUnit: supUnit || '-', tanggal: supTanggal, skorPerencanaan: skor1, skorPelaksanaan: skor2, skorPenilaian: skor3, skorAkhir: rata, predikat, catatanTemuan: supTemuan, rtl: supRtl, ttdKamadDataUrl: canvasRef.current ? canvasRef.current.toDataURL('image/png') : '', version: 1, updatedAt: now, syncStatus: 'PENDING_CREATE', deletedAt: null };
    await db.supervisi.add(data);
    await db.syncOutbox.add({ entityType: 'supervisi', entityId: data.id, action: 'CREATE', payload: JSON.stringify(data), createdAt: now });
    setSupTarget(''); setSupUnit(''); setSupTemuan(''); setSupRtl(''); hapusTtd(); muatSemuaData();
  };

  const simpanRapat = async (e: React.FormEvent) => {
    e.preventDefault(); if (!rapatJudul) return;
    const now = new Date().toISOString();
    const data: Rapat = { id: buatId(), judul: rapatJudul, tanggal: rapatTgl, peserta: rapatPeserta, notulen: rapatNotulen, version: 1, updatedAt: now, syncStatus: 'PENDING_CREATE', deletedAt: null };
    await db.rapat.add(data);
    await db.syncOutbox.add({ entityType: 'rapat', entityId: data.id, action: 'CREATE', payload: JSON.stringify(data), createdAt: now });
    setRapatJudul(''); setRapatNotulen(''); muatSemuaData();
  };

  const simpanActionItem = async (e: React.FormEvent) => {
    e.preventDefault(); if (!aktifRapatId || !tugasBaru) return;
    const now = new Date().toISOString();
    const data: ActionItem = { id: buatId(), rapatId: aktifRapatId, tugas: tugasBaru, pic: picBaru || 'Umum', tenggat: tenggatTugas, status: 'Terbuka', version: 1, updatedAt: now, syncStatus: 'PENDING_CREATE', deletedAt: null };
    await db.actionItems.add(data);
    await db.syncOutbox.add({ entityType: 'actionItem', entityId: data.id, action: 'CREATE', payload: JSON.stringify(data), createdAt: now });
    setTugasBaru(''); setPicBaru(''); setAktifRapatId(null); muatSemuaData();
  };

  const simpanRkam = async (e: React.FormEvent) => {
    e.preventDefault(); if (!rkamNama || !rkamPagu) return;
    const now = new Date().toISOString();
    const data: RkamProgram = { id: buatId(), kodeSnp: rkamKode, namaKegiatan: rkamNama, sumberDana: rkamSumber, paguAnggaran: Number(rkamPagu), version: 1, updatedAt: now, syncStatus: 'PENDING_CREATE', deletedAt: null };
    await db.rkamPrograms.add(data);
    await db.syncOutbox.add({ entityType: 'rkamProgram', entityId: data.id, action: 'CREATE', payload: JSON.stringify(data), createdAt: now });
    setRkamNama(''); setRkamPagu(''); muatSemuaData();
  };

  const simpanBku = async (e: React.FormEvent) => {
    e.preventDefault(); if (!bkuUraian || !bkuNominal) return;
    const now = new Date().toISOString();
    const data: KeuanganBku = { id: buatId(), rkamId: bkuRkamId, tanggal: now.slice(0, 10), uraian: bkuUraian, jenis: bkuJenis, nominal: Number(bkuNominal), statusApproval: bkuJenis === 'KELUAR' && Number(bkuNominal) > 2000000 ? 'MENUNGGU' : 'DISETUJUI', version: 1, updatedAt: now, syncStatus: 'PENDING_CREATE', deletedAt: null };
    await db.keuanganBku.add(data);
    await db.syncOutbox.add({ entityType: 'keuanganBku', entityId: data.id, action: 'CREATE', payload: JSON.stringify(data), createdAt: now });
    setBkuUraian(''); setBkuNominal(''); muatSemuaData();
  };

  const simpanSarpras = async (e: React.FormEvent) => {
    e.preventDefault(); if (!namaBarang) return;
    const now = new Date().toISOString();
    const data: SarprasAset = { id: buatId(), kodeAset: kodeAset || '-', namaBarang, ruangan: ruangan || '-', jumlah: jumlahBarang, kondisi: kondisiBarang, version: 1, updatedAt: now, syncStatus: 'PENDING_CREATE', deletedAt: null };
    await db.sarprasAset.add(data);
    await db.syncOutbox.add({ entityType: 'sarprasAset', entityId: data.id, action: 'CREATE', payload: JSON.stringify(data), createdAt: now });
    setKodeAset(''); setNamaBarang(''); setRuangan(''); setJumlahBarang(1); muatSemuaData();
  };

  const simpanPrestasi = async (e: React.FormEvent) => {
    e.preventDefault(); if (!phJudul) return;
    const now = new Date().toISOString();
    const data: PrestasiHumas = { id: buatId(), kategori: phKat, judul: phJudul, pihakTerkait: phPihak || '-', tingkatAtauJenis: phTingkat, tanggal: phTgl, keterangan: phKet, version: 1, updatedAt: now, syncStatus: 'PENDING_CREATE', deletedAt: null };
    await db.prestasiHumas.add(data);
    await db.syncOutbox.add({ entityType: 'prestasiHumas', entityId: data.id, action: 'CREATE', payload: JSON.stringify(data), createdAt: now });
    setPhJudul(''); setPhPihak(''); setPhKet(''); muatSemuaData();
  };

  const simpanGtk = async (e: React.FormEvent) => {
    e.preventDefault(); if (!namaGtk) return;
    const now = new Date().toISOString();
    const data: StaffGTK = { id: buatId(), nipNuptk: nip || '-', namaLengkap: namaGtk, jabatan, statusKepegawaian: statusGtk, mapelAmpu: mapel || '-', version: 1, updatedAt: now, syncStatus: 'PENDING_CREATE', deletedAt: null };
    await db.staffGtk.add(data);
    await db.syncOutbox.add({ entityType: 'staffGtk', entityId: data.id, action: 'CREATE', payload: JSON.stringify(data), createdAt: now });
    setNip(''); setNamaGtk(''); setMapel(''); muatSemuaData();
  };

  const simpanSiswa = async (e: React.FormEvent) => {
    e.preventDefault(); if (!namaSiswa) return;
    const now = new Date().toISOString();
    const data: Siswa = { id: buatId(), nisn: nisn || '-', namaLengkap: namaSiswa, kelas, status: 'Aktif', version: 1, updatedAt: now, syncStatus: 'PENDING_CREATE', deletedAt: null };
    await db.siswa.add(data);
    await db.syncOutbox.add({ entityType: 'siswa', entityId: data.id, action: 'CREATE', payload: JSON.stringify(data), createdAt: now });
    setNisn(''); setNamaSiswa(''); muatSemuaData();
  };
const [loadingSheet, setLoadingSheet] = useState(false);

  const ambilDariSheet = async () => {
    const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbwADfn7AmYiYn-XSWq8V5X-nydrVFbgWVs9jAeBO1lEBihpOkhVqxC7SL42HdFKr5pI9w/exec';
    const KUNCI = 'Mas123456';

    if (!navigator.onLine) {
      alert('Tidak ada koneksi internet. Pastikan HP terhubung ke internet.');
      return;
    }

    setLoadingSheet(true);
    try {
      const res = await fetch(`${WEB_APP_URL}?kunci=${encodeURIComponent(KUNCI)}&aksi=ambil`);
      const json = await res.json();

      if (!json.ok || !json.data) {
        alert(json.error || 'Gagal membaca data dari Google Sheets.');
        return;
      }

      const d = json.data;
      const now = new Date().toISOString();
      const s = (v: unknown, fallback = '-') => String(v ?? fallback).trim() || fallback;
      const n = (v: unknown) => Number(String(v ?? 0).replace(/[^0-9.-]/g, '')) || 0;

      // 1. GTK (guru&staf)
      if (Array.isArray(d.guru) && d.guru.length > 0) {
        await db.staffGtk.clear();
        for (const x of d.guru) {
          const nama = s(x.Nama || x['Nama Lengkap'] || x.nama, '');
          if (!nama) continue;
          await db.staffGtk.add({
            id: buatId(),
           nipNuptk: s(x['NIP/NUPTK'] || x.NIP || x.NUPTK || x['NIP / NUPTK'] || x.nipNuptk),
namaLengkap: nama,
jabatan: s(x['Jabatan/Mapel'] || x.Jabatan || x.jabatan, 'Guru'),
            statusKepegawaian: (x.Status || x.statusKepegawaian || 'PNS') as StaffGTK['statusKepegawaian'],
            mapelAmpu: s(x.Mapel || x['Mapel Ampu'] || x.mapelAmpu),
            version: 1, updatedAt: now, syncStatus: 'SYNCED', deletedAt: null,
          });
        }
      }

      // 2. Siswa (siswa)
      if (Array.isArray(d.siswa) && d.siswa.length > 0) {
        await db.siswa.clear();
        for (const x of d.siswa) {
          const nama = s(x.Nama || x['Nama Lengkap'] || x.nama, '');
          if (!nama) continue;
          await db.siswa.add({
            id: buatId(),
            nisn: s(x.NISN || x.nisn),
            namaLengkap: nama,
            kelas: s(x.Kelas || x['Tingkat - Rombel'] || x.kelas),
            status: s(x.Status || x.status, 'Aktif'),
            version: 1, updatedAt: now, syncStatus: 'SYNCED', deletedAt: null,
          });
        }
      }

      // 3. Surat Masuk (surat)
      if (Array.isArray(d.surat) && d.surat.length > 0) {
        await db.suratMasuk.clear();
        for (const x of d.surat) {
          const perihal = s(x.Perihal || x.perihal, '');
          if (!perihal) continue;
          await db.suratMasuk.add({
            id: buatId(),
            nomorSurat: s(x['Nomor Surat'] || x.Nomor || x.nomorSurat),
            pengirim: s(x.Pengirim || x.pengirim),
            perihal,
            tanggalSurat: s(x.Tanggal || x.tanggalSurat, now.slice(0, 10)),
            status: s(x.Status || x.status, 'Menunggu Disposisi') as SuratMasuk['status'],
            version: 1, updatedAt: now, syncStatus: 'SYNCED', deletedAt: null,
          });
        }
      }

      // 4. Supervisi (supervisi)
      if (Array.isArray(d.supervisi) && d.supervisi.length > 0) {
        await db.supervisi.clear();
        for (const x of d.supervisi) {
          const target = s(x.Nama || x['Nama Guru'] || x.targetNama, '');
          if (!target) continue;
          const skor = n(x.Skor || x['Skor Akhir'] || x.skorAkhir || 85);
          await db.supervisi.add({
            id: buatId(),
            jenis: String(x.Jenis || x.jenis || 'AKADEMIK').toUpperCase() === 'MANAJERIAL' ? 'MANAJERIAL' : 'AKADEMIK',
            targetNama: target,
            mapelAtauUnit: s(x.Mapel || x.Unit || x.mapelAtauUnit),
            tanggal: s(x.Tanggal || x.tanggal, now.slice(0, 10)),
            skorPerencanaan: n(x.skorPerencanaan || skor),
            skorPelaksanaan: n(x.skorPelaksanaan || skor),
            skorPenilaian: n(x.skorPenilaian || skor),
            skorAkhir: skor,
            predikat: s(x.Predikat || x.predikat, skor >= 91 ? 'Sangat Baik' : skor >= 81 ? 'Baik' : 'Cukup'),
            catatanTemuan: s(x.Temuan || x.Catatan || x.catatanTemuan, ''),
            rtl: s(x.RTL || x.rtl, ''),
            ttdKamadDataUrl: s(x.ttdKamadDataUrl, ''),
            version: 1, updatedAt: now, syncStatus: 'SYNCED', deletedAt: null,
          });
        }
      }

      // 5. Agenda / Rapat (agenda)
      if (Array.isArray(d.agenda) && d.agenda.length > 0) {
        await db.rapat.clear();
        for (const x of d.agenda) {
          const judul = s(x.Judul || x.Agenda || x.Kegiatan || x.judul, '');
          if (!judul) continue;
          await db.rapat.add({
            id: buatId(),
            judul,
            tanggal: s(x.Tanggal || x.tanggal, now.slice(0, 10)),
            peserta: s(x.Peserta || x.peserta, 'Dewan Guru & Staf TU'),
            notulen: s(x.Notulen || x.Keterangan || x.notulen, ''),
            version: 1, updatedAt: now, syncStatus: 'SYNCED', deletedAt: null,
          });
        }
      }

      // 6. Keuangan / BKU (uang)
      if (Array.isArray(d.uang) && d.uang.length > 0) {
        await db.keuanganBku.clear();
        for (const x of d.uang) {
          const uraian = s(x.Uraian || x.Keterangan || x.Nama || x.uraian, '');
          if (!uraian) continue;
          const jenisRaw = String(x.Jenis || x.jenis || 'MASUK').toUpperCase();
          await db.keuanganBku.add({
            id: buatId(),
            rkamId: '',
            tanggal: s(x.Tanggal || x.tanggal, now.slice(0, 10)),
            uraian,
            jenis: jenisRaw.includes('KELUAR') ? 'KELUAR' : 'MASUK',
            nominal: n(x.Nominal || x.Jumlah || x.nominal),
            statusApproval: 'DISETUJUI',
            version: 1, updatedAt: now, syncStatus: 'SYNCED', deletedAt: null,
          });
        }
      }

      // 7. Sarpras (sapras)
      if (Array.isArray(d.sarpras) && d.sarpras.length > 0) {
        await db.sarprasAset.clear();
        for (const x of d.sarpras) {
          const barang = s(x['Nama Barang'] || x.Barang || x.Nama || x.namaBarang, '');
          if (!barang) continue;
          const kondisiRaw = s(x.Kondisi || x.kondisi, 'Baik');
          await db.sarprasAset.add({
            id: buatId(),
            kodeAset: s(x['Kode Aset'] || x.Kode || x.kodeAset),
            namaBarang: barang,
            ruangan: s(x.Ruangan || x.Lokasi || x.ruangan),
            jumlah: n(x.Jumlah || x.jumlah) || 1,
            kondisi: (kondisiRaw === 'Rusak Ringan' || kondisiRaw === 'Rusak Berat' ? kondisiRaw : 'Baik') as SarprasAset['kondisi'],
            version: 1, updatedAt: now, syncStatus: 'SYNCED', deletedAt: null,
          });
        }
      }

      await muatSemuaData();
      alert(
        `Sync berhasil!\n` +
        `• GTK: ${(d.guru || []).length}\n` +
        `• Siswa: ${(d.siswa || []).length}\n` +
        `• Surat: ${(d.surat || []).length}\n` +
        `• Supervisi: ${(d.supervisi || []).length}\n` +
        `• Agenda: ${(d.agenda || []).length}\n` +
        `• Keuangan: ${(d.uang || []).length}\n` +
        `• Sarpras: ${(d.sarpras || []).length}`
      );
    } catch (err) {
      const pesan = err instanceof Error ? err.message : String(err);
      alert('Gagal terhubung ke Google Sheets: ' + pesan);
    } finally {
      setLoadingSheet(false);
    }
  };
 
  const menunggu = suratList.filter((s) => s.status === 'Menunggu Disposisi').length;
  const tugasTerbuka = actionList.filter((a) => a.status === 'Terbuka').length;
  const totalPagu = rkamList.reduce((acc, x) => acc + x.paguAnggaran, 0);
  const totalSerapan = bkuList.filter((x) => x.jenis === 'KELUAR').reduce((acc, x) => acc + x.nominal, 0);
  const totalAsetRusak = sarprasList.filter((x) => x.kondisi !== 'Baik').length;

  // Pencarian Global sederhana
  const q = kataKunci.trim().toLowerCase();
  const hasilCari = q
    ? [
        ...suratList.filter((x) => x.perihal.toLowerCase().includes(q) || x.nomorSurat.toLowerCase().includes(q)).map((x) => ({ mod: 'Persuratan', judul: x.perihal, sub: x.nomorSurat })),
        ...supervisiList.filter((x) => x.targetNama.toLowerCase().includes(q)).map((x) => ({ mod: 'Supervisi', judul: x.targetNama, sub: `Skor ${x.skorAkhir} (${x.predikat})` })),
        ...gtkList.filter((x) => x.namaLengkap.toLowerCase().includes(q)).map((x) => ({ mod: 'GTK', judul: x.namaLengkap, sub: x.jabatan })),
        ...siswaList.filter((x) => x.namaLengkap.toLowerCase().includes(q)).map((x) => ({ mod: 'Siswa', judul: x.namaLengkap, sub: x.kelas })),
        ...sarprasList.filter((x) => x.namaBarang.toLowerCase().includes(q)).map((x) => ({ mod: 'Sarpras', judul: x.namaBarang, sub: `${x.ruangan} • ${x.kondisi}` })),
      ]
    : [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-emerald-900 text-white p-4 flex flex-col gap-5 shrink-0 print:hidden">
        <div>
          <h1 className="text-xl font-bold tracking-tight">SIM-KAMAD</h1>
          <p className="text-xs text-emerald-200">Manajemen Kepala Madrasah</p>
        </div>

        <nav className="flex md:flex-col gap-1 overflow-x-auto">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'persuratan', label: 'Persuratan & Disposisi', icon: Mail },
            { id: 'kurikulum', label: 'Kurikulum & Akademik', icon: BookOpen },
            { id: 'supervisi', label: 'Supervisi & TTD Digital', icon: ClipboardCheck },
            { id: 'kepegawaian', label: 'Kepegawaian & PKG', icon: UserCheck },
            { id: 'rapat', label: 'Rapat & Notulensi', icon: CalendarClock },
            { id: 'keuangan', label: 'RKAM & Keuangan (BKU)', icon: Wallet },
            { id: 'sarpras', label: 'Sarpras & Inventaris', icon: Building2 },
            { id: 'prestasi', label: 'Prestasi & Humas', icon: Trophy },
            { id: 'laporan', label: 'Pencarian & Laporan', icon: Search },
            { id: 'master', label: 'Data Induk GTK & Siswa', icon: Users },
            { id: 'pengaturan', label: 'Pengaturan & Sync Drive', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setMenu(item.id as Menu)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition whitespace-nowrap ${
                  menu === item.id ? 'bg-emerald-700 text-white' : 'text-emerald-100 hover:bg-emerald-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" /> {item.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto hidden md:block pt-4 border-t border-emerald-800 text-xs text-emerald-200">
          v1.0 • Offline-First (IndexedDB)
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-6 overflow-y-auto">
        <header className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {menu === 'dashboard' && 'Dashboard Eksekutif'}
              {menu === 'persuratan' && 'Administrasi & Persuratan'}
              {menu === 'kurikulum' && 'Kurikulum, Jadwal & Perangkat Ajar'}
              {menu === 'supervisi' && 'Supervisi Akademik & Manajerial'}
              {menu === 'kepegawaian' && 'Kepegawaian, Presensi GTK & PKG'}
              {menu === 'rapat' && 'Rapat, Notulensi & Action Items'}
              {menu === 'keuangan' && 'Program Kerja, RKAM & Keuangan'}
              {menu === 'sarpras' && 'Sarana, Prasarana & Inventaris'}
              {menu === 'prestasi' && 'Kesiswaan, Prestasi & Humas'}
              {menu === 'laporan' && 'Pencarian Global, Laporan & Backup'}
              {menu === 'master' && 'Data Induk Madrasah'}
              {menu === 'pengaturan' && 'Pengaturan Sistem, RBAC & Google Drive'}
            </h2>
            <p className="text-xs text-slate-500">Tahun Pelajaran 2026/2027</p>
          </div>
          <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium print:hidden ${isOnline ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
            {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            <span>{isOnline ? 'Online' : 'Offline'} • {outboxCount} Perubahan Menunggu Sync</span>
          </div>
        </header>

        {/* DASHBOARD */}
        {menu === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-xs text-slate-500">Surat Menunggu Disposisi</p>
                <p className="text-2xl font-bold text-amber-600 mt-1">{menunggu}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-xs text-slate-500">Total Supervisi</p>
                <p className="text-2xl font-bold text-emerald-700 mt-1">{supervisiList.length}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-xs text-slate-500">Serapan Anggaran RKAM</p>
                <p className="text-lg font-bold text-blue-700 mt-1">{rupiah(totalSerapan)}</p>
                <p className="text-[11px] text-slate-400">dari {rupiah(totalPagu)}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-xs text-slate-500">Prestasi & Humas / Aset Rusak</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">{prestasiList.length} / <span className="text-red-600">{totalAsetRusak}</span></p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-500" /> Action Items Rapat Belum Selesai ({tugasTerbuka})
              </h3>
              {actionList.filter((a) => a.status === 'Terbuka').length === 0 ? (
                <p className="text-sm text-slate-500">Belum ada tugas tindak lanjut rapat yang terbuka.</p>
              ) : (
                <div className="space-y-2">
                  {actionList.filter((a) => a.status === 'Terbuka').map((a) => (
                    <div key={a.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg text-xs">
                      <div>
                        <p className="font-semibold text-slate-800">{a.tugas}</p>
                        <p className="text-slate-500">PIC: {a.pic} • Tenggat: {a.tenggat}</p>
                      </div>
                      <button onClick={async () => { await db.actionItems.update(a.id, { status: 'Selesai' }); muatSemuaData(); }} className="bg-emerald-700 text-white px-3 py-1 rounded">Selesai</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* PRESTASI & HUMAS */}
        {menu === 'prestasi' && (
          <div className="space-y-6">
            <form onSubmit={simpanPrestasi} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="font-semibold text-slate-800">Catat Prestasi Siswa atau Kegiatan Humas</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <select value={phKat} onChange={(e) => setPhKat(e.target.value as 'PRESTASI' | 'HUMAS')} className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white">
                  <option value="PRESTASI">Prestasi / Lomba</option>
                  <option value="HUMAS">Humas / Kemitraan</option>
                </select>
                <input value={phJudul} onChange={(e) => setPhJudul(e.target.value)} placeholder="Judul Prestasi / Agenda Humas" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" required />
                <input value={phPihak} onChange={(e) => setPhPihak(e.target.value)} placeholder="Nama Siswa / Mitra" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                <input type="date" value={phTgl} onChange={(e) => setPhTgl(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input value={phTingkat} onChange={(e) => setPhTingkat(e.target.value)} placeholder="Tingkat (Sekolah/Kabupaten/Provinsi/Nasional)" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                <input value={phKet} onChange={(e) => setPhKet(e.target.value)} placeholder="Keterangan / Hasil" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
              </div>
              <button type="submit" className="bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium">Simpan Data</button>
            </form>

            <div className="space-y-2">
              {prestasiList.map((p) => (
                <div key={p.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${p.kategori === 'PRESTASI' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}`}>{p.kategori}</span>
                    <h4 className="font-bold text-slate-900 mt-1">{p.judul}</h4>
                    <p className="text-xs text-slate-500">{p.pihakTerkait} • {p.tingkatAtauJenis} • {p.tanggal}</p>
                    {p.keterangan && <p className="text-xs text-slate-600 mt-1">{p.keterangan}</p>}
                  </div>
                  <button onClick={async () => { await db.prestasiHumas.update(p.id, { deletedAt: new Date().toISOString() }); muatSemuaData(); }} className="text-red-500 p-1"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PENCARIAN GLOBAL, LAPORAN & BACKUP */}
        {menu === 'laporan' && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3 print:hidden">
              <h3 className="font-semibold text-slate-800">Pencarian Global Lintas Modul</h3>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input value={kataKunci} onChange={(e) => setKataKunci(e.target.value)} placeholder="Cari surat, guru, siswa, supervisi, atau aset sarpras..." className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              {q && (
                <div className="space-y-1.5 pt-2">
                  {hasilCari.length === 0 ? (
                    <p className="text-xs text-slate-500">Tidak ada data yang cocok dengan "{kataKunci}".</p>
                  ) : (
                    hasilCari.map((h, i) => (
                      <div key={i} className="text-xs bg-slate-50 p-2 rounded flex justify-between">
                        <span><strong>{h.judul}</strong> — {h.sub}</span>
                        <span className="text-emerald-700 font-medium">{h.mod}</span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-900">Ringkasan Laporan Eksekutif Madrasah</h3>
                  <p className="text-xs text-slate-500">Dicetak pada {new Date().toLocaleDateString('id-ID')}</p>
                </div>
                <div className="flex gap-2 print:hidden">
                  <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 bg-slate-800 text-white px-3 py-2 rounded-lg text-xs font-medium"><Printer className="w-4 h-4" /> Cetak / PDF</button>
                  <button onClick={unduhBackupJson} className="inline-flex items-center gap-1.5 bg-emerald-700 text-white px-3 py-2 rounded-lg text-xs font-medium"><Download className="w-4 h-4" /> Backup JSON (Drive)</button>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Surat Masuk</p><p className="font-bold text-lg">{suratList.length}</p></div>
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Supervisi Selesai</p><p className="font-bold text-lg">{supervisiList.length}</p></div>
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Total Pagu RKAM</p><p className="font-bold text-sm mt-1">{rupiah(totalPagu)}</p></div>
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Total Serapan BKU</p><p className="font-bold text-sm mt-1">{rupiah(totalSerapan)}</p></div>
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Total GTK / Siswa</p><p className="font-bold text-lg">{gtkList.length} / {siswaList.length}</p></div>
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Total Aset Sarpras</p><p className="font-bold text-lg">{sarprasList.length}</p></div>
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Agenda Rapat</p><p className="font-bold text-lg">{rapatList.length}</p></div>
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Prestasi & Humas</p><p className="font-bold text-lg">{prestasiList.length}</p></div>
              </div>
            </div>
          </div>
        )}

        {/* PERSURATAN */}
        {menu === 'persuratan' && (
          <div className="space-y-6">
            <form onSubmit={simpanSurat} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="font-semibold text-slate-800 flex items-center gap-2"><Plus className="w-4 h-4 text-emerald-600" /> Input Surat Masuk</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input value={noSurat} onChange={(e) => setNoSurat(e.target.value)} placeholder="No. Surat" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" required />
                <input value={pengirim} onChange={(e) => setPengirim(e.target.value)} placeholder="Pengirim" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" required />
                <input value={perihal} onChange={(e) => setPerihal(e.target.value)} placeholder="Perihal" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" required />
              </div>
              <button type="submit" className="bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-800">Simpan Surat</button>
            </form>
            {disposisiSuratId && (
              <form onSubmit={simpanDisposisi} className="bg-amber-50 p-4 rounded-xl border border-amber-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-amber-900 flex items-center gap-2"><Send className="w-4 h-4" /> Lembar Disposisi</h3>
                  <button type="button" onClick={() => setDisposisiSuratId(null)} className="text-xs text-amber-700 underline">Tutup</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <select value={tujuan} onChange={(e) => setTujuan(e.target.value)} className="border border-amber-300 rounded-lg px-3 py-2 text-sm bg-white">
                    <option>Wakamad Kurikulum</option><option>Wakamad Kesiswaan</option><option>Kepala TU / Operator</option><option>Bendahara</option><option>Guru / Wali Kelas</option>
                  </select>
                  <select value={sifat} onChange={(e) => setSifat(e.target.value as Disposisi['sifat'])} className="border border-amber-300 rounded-lg px-3 py-2 text-sm bg-white">
                    <option value="Biasa">Biasa</option><option value="Penting">Penting</option><option value="Segera">Segera</option>
                  </select>
                  <input type="date" value={tenggat} onChange={(e) => setTenggat(e.target.value)} className="border border-amber-300 rounded-lg px-3 py-2 text-sm bg-white" />
                </div>
                <textarea value={instruksi} onChange={(e) => setInstruksi(e.target.value)} placeholder="Instruksi disposisi" className="w-full border border-amber-300 rounded-lg px-3 py-2 text-sm bg-white" rows={2} required />
                <button type="submit" className="bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-medium">Kirim Disposisi</button>
              </form>
            )}
            <div className="space-y-3">
              {suratList.map((s) => (
                <div key={s.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-mono text-slate-500">{s.nomorSurat} • {s.tanggalSurat}</p>
                      <h4 className="font-bold text-slate-900">{s.perihal}</h4>
                      <p className="text-xs text-slate-600">Dari: {s.pengirim}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${s.status === 'Selesai' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>{s.status}</span>
                      {s.status !== 'Selesai' && (
                        <>
                          <button onClick={() => setDisposisiSuratId(s.id)} className="text-xs bg-amber-100 text-amber-800 px-3 py-1 rounded-lg">Disposisi</button>
                          <button onClick={() => selesaikanSurat(s.id)} className="text-xs bg-emerald-700 text-white px-3 py-1 rounded-lg inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Selesai</button>
                        </>
                      )}
                    </div>
                  </div>
                  {disposisiList.filter((d) => d.suratId === s.id).map((d) => (
                    <p key={d.id} className="text-xs text-slate-600 bg-slate-50 p-2 rounded"><strong>Tujuan: {d.tujuan}</strong> ({d.sifat} • Tenggat {d.tenggat}): "{d.instruksi}"</p>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* KURIKULUM */}
        {menu === 'kurikulum' && <KurikulumModule onDataChange={muatSemuaData} />}

        {/* SUPERVISI */}
        {menu === 'supervisi' && (
          <div className="space-y-6">
            <form onSubmit={simpanSupervisi} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-semibold text-slate-800">Instrumen Penilaian Supervisi (Offline-Ready)</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <select value={supJenis} onChange={(e) => setSupJenis(e.target.value as 'AKADEMIK' | 'MANAJERIAL')} className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white">
                  <option value="AKADEMIK">Supervisi Akademik</option><option value="MANAJERIAL">Supervisi Manajerial</option>
                </select>
                <input value={supTarget} onChange={(e) => setSupTarget(e.target.value)} placeholder="Nama Guru / Staf" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" required />
                <input value={supUnit} onChange={(e) => setSupUnit(e.target.value)} placeholder="Mapel / Unit Kerja" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                <input type="date" value={supTanggal} onChange={(e) => setSupTanggal(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50 p-3 rounded-lg">
                <div><label className="text-xs font-medium text-slate-600">1. Perencanaan (0-100)</label><input type="number" min={0} max={100} value={skor1} onChange={(e) => setSkor1(Number(e.target.value))} className="w-full mt-1 border border-slate-300 rounded px-2 py-1 text-sm bg-white" /></div>
                <div><label className="text-xs font-medium text-slate-600">2. Pelaksanaan (0-100)</label><input type="number" min={0} max={100} value={skor2} onChange={(e) => setSkor2(Number(e.target.value))} className="w-full mt-1 border border-slate-300 rounded px-2 py-1 text-sm bg-white" /></div>
                <div><label className="text-xs font-medium text-slate-600">3. Penilaian/Evaluasi (0-100)</label><input type="number" min={0} max={100} value={skor3} onChange={(e) => setSkor3(Number(e.target.value))} className="w-full mt-1 border border-slate-300 rounded px-2 py-1 text-sm bg-white" /></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <textarea value={supTemuan} onChange={(e) => setSupTemuan(e.target.value)} placeholder="Catatan Temuan Observasi" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" rows={2} />
                <textarea value={supRtl} onChange={(e) => setSupRtl(e.target.value)} placeholder="Rencana Tindak Lanjut (RTL)" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" rows={2} />
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between max-w-sm">
                  <label className="text-xs font-medium text-slate-700">Tanda Tangan Digital (Mouse / Sentuh)</label>
                  <button type="button" onClick={hapusTtd} className="text-xs text-slate-500 hover:text-red-600 inline-flex items-center gap-1"><Eraser className="w-3.5 h-3.5" /> Bersihkan</button>
                </div>
                <canvas ref={canvasRef} width={360} height={110} onMouseDown={mulaiGambar} onMouseMove={gambarTtd} onMouseUp={selesaiGambar} onMouseLeave={selesaiGambar} onTouchStart={mulaiGambar} onTouchMove={gambarTtd} onTouchEnd={selesaiGambar} className="border border-dashed border-slate-400 rounded-lg bg-white cursor-crosshair touch-none" />
              </div>
              <button type="submit" className="bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium">Simpan Berita Acara Supervisi</button>
            </form>
            <div className="space-y-3">
              <h3 className="font-semibold text-slate-800 flex items-center gap-2"><FileText className="w-4 h-4 text-slate-500" /> Riwayat Supervisi ({supervisiList.length})</h3>
              {supervisiList.map((sp) => (
                <div key={sp.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">{sp.jenis}</span>
                    <h4 className="font-bold text-slate-900">{sp.targetNama} <span className="font-normal text-xs text-slate-500">({sp.mapelAtauUnit})</span></h4>
                    <p className="text-xs text-slate-500">Tanggal: {sp.tanggal} • Skor Akhir: <strong>{sp.skorAkhir}</strong> ({sp.predikat})</p>
                  </div>
                  {sp.ttdKamadDataUrl && <div className="text-center"><img src={sp.ttdKamadDataUrl} alt="TTD Kamad" className="h-14 border border-slate-200 rounded bg-white p-1" /><p className="text-[10px] text-slate-500 mt-1">TTD Kepala Madrasah</p></div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* KEPEGAWAIAN */}
        {menu === 'kepegawaian' && <KepegawaianModule onDataChange={muatSemuaData} />}

        {/* RAPAT */}
        {menu === 'rapat' && (
          <div className="space-y-6">
            <form onSubmit={simpanRapat} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="font-semibold text-slate-800">Catat Agenda & Notulen Rapat</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input value={rapatJudul} onChange={(e) => setRapatJudul(e.target.value)} placeholder="Judul Rapat" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" required />
                <input type="date" value={rapatTgl} onChange={(e) => setRapatTgl(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                <input value={rapatPeserta} onChange={(e) => setRapatPeserta(e.target.value)} placeholder="Peserta Rapat" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
              </div>
              <textarea value={rapatNotulen} onChange={(e) => setRapatNotulen(e.target.value)} placeholder="Ringkasan Notulen" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" rows={3} />
              <button type="submit" className="bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium">Simpan Notulen</button>
            </form>
            {aktifRapatId && (
              <form onSubmit={simpanActionItem} className="bg-blue-50 p-4 rounded-xl border border-blue-200 space-y-3">
                <div className="flex items-center justify-between"><h4 className="font-semibold text-blue-900 text-sm">Tambah Action Item</h4><button type="button" onClick={() => setAktifRapatId(null)} className="text-xs text-blue-700 underline">Tutup</button></div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  <input value={tugasBaru} onChange={(e) => setTugasBaru(e.target.value)} placeholder="Tugas" className="border border-blue-300 rounded px-3 py-1.5 text-sm bg-white" required />
                  <input value={picBaru} onChange={(e) => setPicBaru(e.target.value)} placeholder="PIC" className="border border-blue-300 rounded px-3 py-1.5 text-sm bg-white" />
                  <input type="date" value={tenggatTugas} onChange={(e) => setTenggatTugas(e.target.value)} className="border border-blue-300 rounded px-3 py-1.5 text-sm bg-white" />
                </div>
                <button type="submit" className="bg-blue-700 text-white px-4 py-1.5 rounded text-xs font-medium">Simpan Tugas</button>
              </form>
            )}
            <div className="space-y-3">
              {rapatList.map((r) => (
                <div key={r.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div><p className="text-xs text-slate-500">{r.tanggal} • Peserta: {r.peserta}</p><h4 className="font-bold text-slate-900">{r.judul}</h4></div>
                    <button onClick={() => setAktifRapatId(r.id)} className="text-xs bg-blue-100 text-blue-800 px-3 py-1 rounded-lg">+ Action Item</button>
                  </div>
                  {r.notulen && <p className="text-xs text-slate-700 whitespace-pre-line bg-slate-50 p-2 rounded">{r.notulen}</p>}
                  {actionList.filter((a) => a.rapatId === r.id).map((a) => (
                    <div key={a.id} className="flex items-center justify-between text-xs bg-blue-50/50 p-2 rounded border border-blue-100">
                      <span><strong>{a.tugas}</strong> — PIC: {a.pic} ({a.tenggat})</span>
                      <span className={`px-2 py-0.5 rounded-full ${a.status === 'Selesai' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>{a.status}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* KEUANGAN & RKAM */}
        {menu === 'keuangan' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <form onSubmit={simpanRkam} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                <h3 className="font-semibold text-slate-800">Pos Anggaran RKAM</h3>
                <div className="grid grid-cols-2 gap-2">
                  <select value={rkamKode} onChange={(e) => setRkamKode(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white">
                    <option value="SNP-1">Standar Isi</option><option value="SNP-2">Standar Proses</option><option value="SNP-5">Standar Sarpras</option><option value="SNP-6">Standar Pengelolaan</option><option value="SNP-7">Standar Pembiayaan</option>
                  </select>
                  <select value={rkamSumber} onChange={(e) => setRkamSumber(e.target.value as RkamProgram['sumberDana'])} className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white">
                    <option value="BOS">BOS</option><option value="Komite">Komite</option><option value="Hibah">Hibah</option>
                  </select>
                </div>
                <input value={rkamNama} onChange={(e) => setRkamNama(e.target.value)} placeholder="Nama Kegiatan RKAM" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" required />
                <input type="number" value={rkamPagu} onChange={(e) => setRkamPagu(e.target.value)} placeholder="Pagu Anggaran (Rp)" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" required />
                <button type="submit" className="w-full bg-emerald-700 text-white py-2 rounded-lg text-sm font-medium">Tambah Pagu RKAM</button>
              </form>
              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2">
                <h4 className="font-semibold text-sm text-slate-800">Daftar Pagu ({rupiah(totalPagu)})</h4>
                {rkamList.map((rk) => (
                  <div key={rk.id} className="p-2.5 bg-slate-50 rounded-lg text-xs flex justify-between items-center">
                    <div><p className="font-semibold text-slate-800">{rk.namaKegiatan}</p><p className="text-slate-500">{rk.kodeSnp} • {rk.sumberDana}</p></div>
                    <span className="font-bold text-emerald-700">{rupiah(rk.paguAnggaran)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <form onSubmit={simpanBku} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                <h3 className="font-semibold text-slate-800">Buku Kas Umum (BKU)</h3>
                <select value={bkuRkamId} onChange={(e) => setBkuRkamId(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white">
                  <option value="">-- Pilih Pos RKAM --</option>
                  {rkamList.map((rk) => (<option key={rk.id} value={rk.id}>{rk.namaKegiatan}</option>))}
                </select>
                <input value={bkuUraian} onChange={(e) => setBkuUraian(e.target.value)} placeholder="Uraian Transaksi" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" required />
                <div className="grid grid-cols-2 gap-2">
                  <select value={bkuJenis} onChange={(e) => setBkuJenis(e.target.value as 'MASUK' | 'KELUAR')} className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"><option value="KELUAR">Pengeluaran</option><option value="MASUK">Pemasukan</option></select>
                  <input type="number" value={bkuNominal} onChange={(e) => setBkuNominal(e.target.value)} placeholder="Nominal (Rp)" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" required />
                </div>
                <button type="submit" className="w-full bg-blue-700 text-white py-2 rounded-lg text-sm font-medium">Catat Transaksi BKU</button>
              </form>
              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2">
                <h4 className="font-semibold text-sm text-slate-800">Riwayat Transaksi ({bkuList.length})</h4>
                {bkuList.map((bk) => (
                  <div key={bk.id} className="p-2.5 bg-slate-50 rounded-lg text-xs flex justify-between items-center">
                    <div><p className="font-semibold text-slate-800">{bk.uraian}</p><p className="text-slate-500">{bk.tanggal}</p></div>
                    <div className="text-right">
                      <p className={`font-bold ${bk.jenis === 'MASUK' ? 'text-emerald-700' : 'text-red-600'}`}>{bk.jenis === 'MASUK' ? '+' : '-'}{rupiah(bk.nominal)}</p>
                      {bk.statusApproval === 'MENUNGGU' ? (
                        <button onClick={async () => { await db.keuanganBku.update(bk.id, { statusApproval: 'DISETUJUI' }); muatSemuaData(); }} className="mt-1 bg-amber-500 text-white px-2 py-0.5 rounded text-[10px]">Setujui Kamad</button>
                      ) : (<span className="text-[10px] text-emerald-700 font-medium">Disetujui</span>)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SARPRAS */}
        {menu === 'sarpras' && (
          <div className="space-y-6">
            <form onSubmit={simpanSarpras} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="font-semibold text-slate-800">Tambah Inventaris / Aset Madrasah</h3>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                <input value={kodeAset} onChange={(e) => setKodeAset(e.target.value)} placeholder="Kode Aset" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                <input value={namaBarang} onChange={(e) => setNamaBarang(e.target.value)} placeholder="Nama Barang" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" required />
                <input value={ruangan} onChange={(e) => setRuangan(e.target.value)} placeholder="Ruangan" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                <input type="number" min={1} value={jumlahBarang} onChange={(e) => setJumlahBarang(Number(e.target.value))} placeholder="Jumlah" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                <select value={kondisiBarang} onChange={(e) => setKondisiBarang(e.target.value as SarprasAset['kondisi'])} className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white">
                  <option value="Baik">Baik</option><option value="Rusak Ringan">Rusak Ringan</option><option value="Rusak Berat">Rusak Berat</option>
                </select>
              </div>
              <button type="submit" className="bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium">Simpan Aset</button>
            </form>
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2">
              <h4 className="font-semibold text-sm text-slate-800">Daftar Inventaris ({sarprasList.length})</h4>
              {sarprasList.map((sr) => (
                <div key={sr.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg text-xs">
                  <div><p className="font-semibold text-slate-800">{sr.namaBarang} ({sr.jumlah} unit)</p><p className="text-slate-500">Kode: {sr.kodeAset} • Ruangan: {sr.ruangan}</p></div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full font-medium ${sr.kondisi === 'Baik' ? 'bg-emerald-100 text-emerald-800' : sr.kondisi === 'Rusak Ringan' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'}`}>{sr.kondisi}</span>
                    <button onClick={async () => { await db.sarprasAset.update(sr.id, { deletedAt: new Date().toISOString() }); muatSemuaData(); }} className="text-red-500 p-1"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PENGATURAN & SYNC DRIVE */}
        {menu === 'pengaturan' && <PengaturanModule outboxCount={outboxCount} onDataChange={muatSemuaData} />}

        {/* DATA INDUK */}
        {menu === 'master' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <form onSubmit={simpanGtk} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                <h3 className="font-semibold text-slate-800">Tambah Data GTK</h3>
                <input value={nip} onChange={(e) => setNip(e.target.value)} placeholder="NIP / NUPTK / PegID" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                <input value={namaGtk} onChange={(e) => setNamaGtk(e.target.value)} placeholder="Nama Lengkap & Gelar" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" required />
                <div className="grid grid-cols-2 gap-2">
                  <input value={jabatan} onChange={(e) => setJabatan(e.target.value)} placeholder="Jabatan" className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                  <select value={statusGtk} onChange={(e) => setStatusGtk(e.target.value as StaffGTK['statusKepegawaian'])} className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"><option value="PNS">PNS</option><option value="PPPK">PPPK</option><option value="GTY">GTY</option><option value="GTT">GTT</option><option value="Tendik">Tendik</option></select>
                </div>
                <input value={mapel} onChange={(e) => setMapel(e.target.value)} placeholder="Mapel Ampu" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                <button type="submit" className="w-full bg-emerald-700 text-white py-2 rounded-lg text-sm font-medium">Simpan GTK</button>
              </form>
              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2">
                <h4 className="font-semibold text-sm text-slate-800">Daftar GTK ({gtkList.length})</h4>
                {gtkList.map((g) => (
                  <div key={g.id} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg text-xs">
                    <div><p className="font-semibold text-slate-800">{g.namaLengkap}</p><p className="text-slate-500">{g.nipNuptk} • {g.jabatan} ({g.statusKepegawaian})</p></div>
                    <button onClick={async () => { await db.staffGtk.update(g.id, { deletedAt: new Date().toISOString() }); muatSemuaData(); }} className="text-red-500 p-1"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <form onSubmit={simpanSiswa} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                <h3 className="font-semibold text-slate-800">Tambah Data Siswa</h3>
                <input value={nisn} onChange={(e) => setNisn(e.target.value)} placeholder="NISN" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                <input value={namaSiswa} onChange={(e) => setNamaSiswa(e.target.value)} placeholder="Nama Lengkap Siswa" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" required />
                <input value={kelas} onChange={(e) => setKelas(e.target.value)} placeholder="Kelas / Rombel" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
                <button type="submit" className="w-full bg-blue-700 text-white py-2 rounded-lg text-sm font-medium">Simpan Siswa</button>
              </form>
              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-semibold text-sm text-slate-800">Daftar Siswa ({siswaList.length})</h4>
                  <button
                    type="button"
                    onClick={ambilDariSheet}
                    disabled={loadingSheet}
                    className="bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-400 text-white px-3 py-1.5 rounded-lg text-xs font-medium"
                  >
                    {loadingSheet ? 'Mengambil...' : 'Ambil dari Sheet'}
                  </button>
                </div>
                {siswaList.map((sw) => (
                  <div key={sw.id} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg text-xs">
                    <div><p className="font-semibold text-slate-800">{sw.namaLengkap}</p><p className="text-slate-500">NISN: {sw.nisn} • Kelas: {sw.kelas}</p></div>
                    <button onClick={async () => { await db.siswa.update(sw.id, { deletedAt: new Date().toISOString() }); muatSemuaData(); }} className="text-red-500 p-1"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
              </div>
            </div>
        )}
      </main>
    </div>
  );
}

export default App;
