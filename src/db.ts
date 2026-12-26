import Dexie, { type Table } from 'dexie';

export type SyncStatus = 'SYNCED' | 'PENDING_CREATE' | 'PENDING_UPDATE' | 'PENDING_DELETE';

export interface BaseEntity {
  id: string;
  version: number;
  updatedAt: string;
  syncStatus: SyncStatus;
  deletedAt: string | null;
}

export interface SuratMasuk extends BaseEntity {
  nomorSurat: string;
  pengirim: string;
  perihal: string;
  tanggalSurat: string;
  status: 'Menunggu Disposisi' | 'Sedang Diproses' | 'Selesai';
}

export interface Disposisi extends BaseEntity {
  suratId: string;
  tujuan: string;
  instruksi: string;
  sifat: 'Biasa' | 'Penting' | 'Segera';
  tenggat: string;
  statusTindakLanjut: 'Belum Dibaca' | 'Dikerjakan' | 'Selesai';
}

export interface StaffGTK extends BaseEntity {
  nipNuptk: string;
  namaLengkap: string;
  jabatan: string;
  statusKepegawaian: 'PNS' | 'PPPK' | 'GTY' | 'GTT' | 'Tendik';
  mapelAmpu: string;
}

export interface Siswa extends BaseEntity {
  nisn: string;
  namaLengkap: string;
  kelas: string;
  status: 'Aktif' | 'Lulus' | 'Mutasi';
}

export interface Supervisi extends BaseEntity {
  jenis: 'AKADEMIK' | 'MANAJERIAL';
  targetNama: string;
  mapelAtauUnit: string;
  tanggal: string;
  skorPerencanaan: number;
  skorPelaksanaan: number;
  skorPenilaian: number;
  skorAkhir: number;
  predikat: string;
  catatanTemuan: string;
  rtl: string;
  ttdKamadDataUrl: string;
}

export interface Rapat extends BaseEntity {
  judul: string;
  tanggal: string;
  peserta: string;
  notulen: string;
}

export interface ActionItem extends BaseEntity {
  rapatId: string;
  tugas: string;
  pic: string;
  tenggat: string;
  status: 'Terbuka' | 'Selesai';
}

export interface RkamProgram extends BaseEntity {
  kodeSnp: string;
  namaKegiatan: string;
  sumberDana: 'BOS' | 'Komite' | 'Hibah';
  paguAnggaran: number;
}

export interface KeuanganBku extends BaseEntity {
  rkamId: string;
  tanggal: string;
  uraian: string;
  jenis: 'MASUK' | 'KELUAR';
  nominal: number;
  statusApproval: 'MENUNGGU' | 'DISETUJUI';
}

export interface SarprasAset extends BaseEntity {
  kodeAset: string;
  namaBarang: string;
  ruangan: string;
  jumlah: number;
  kondisi: 'Baik' | 'Rusak Ringan' | 'Rusak Berat';
}

export interface PrestasiHumas extends BaseEntity {
  kategori: 'PRESTASI' | 'HUMAS';
  judul: string;
  pihakTerkait: string;
  tingkatAtauJenis: string;
  tanggal: string;
  keterangan: string;
}

export interface KepegawaianItem extends BaseEntity {
  kategori: 'PRESENSI' | 'SK_TUGAS' | 'PKG' | 'DIKLAT';
  namaGtk: string;
  judulAtauStatus: string;
  tanggal: string;
  skorAtauJp: string;
  keterangan: string;
}

export interface KurikulumItem extends BaseEntity {
  kategori: 'JADWAL' | 'PERANGKAT' | 'KALENDER';
  judul: string;
  kelasAtauMapel: string;
  guruPengampu: string;
  tanggalAtauHari: string;
  status: 'Aktif' | 'Siap Ditelaah' | 'Tervalidasi';
}

export interface OutboxMutation {
  id?: number;
  entityType:
    | 'suratMasuk'
    | 'disposisi'
    | 'staffGtk'
    | 'siswa'
    | 'supervisi'
    | 'rapat'
    | 'actionItem'
    | 'rkamProgram'
    | 'keuanganBku'
    | 'sarprasAset'
    | 'prestasiHumas'
    | 'kurikulumItem'
    | 'kepegawaianItem';
  entityId: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  payload: string;
  createdAt: string;
}

export class SimKamadDB extends Dexie {
  suratMasuk!: Table<SuratMasuk, string>;
  disposisi!: Table<Disposisi, string>;
  staffGtk!: Table<StaffGTK, string>;
  siswa!: Table<Siswa, string>;
  supervisi!: Table<Supervisi, string>;
  rapat!: Table<Rapat, string>;
  actionItems!: Table<ActionItem, string>;
  rkamPrograms!: Table<RkamProgram, string>;
  keuanganBku!: Table<KeuanganBku, string>;
  sarprasAset!: Table<SarprasAset, string>;
  prestasiHumas!: Table<PrestasiHumas, string>;
  kurikulumItems!: Table<KurikulumItem, string>;
  kepegawaianItems!: Table<KepegawaianItem, string>;
  syncOutbox!: Table<OutboxMutation, number>;

  constructor() {
    super('SimKamadDB_v6');
    this.version(6).stores({
      suratMasuk: 'id, nomorSurat, status, syncStatus, updatedAt',
      disposisi: 'id, suratId, tujuan, statusTindakLanjut, syncStatus',
      staffGtk: 'id, nipNuptk, jabatan, syncStatus',
      siswa: 'id, nisn, kelas, status, syncStatus',
      supervisi: 'id, jenis, targetNama, tanggal, syncStatus',
      rapat: 'id, tanggal, syncStatus',
      actionItems: 'id, rapatId, pic, status, syncStatus',
      rkamPrograms: 'id, kodeSnp, sumberDana, syncStatus',
      keuanganBku: 'id, rkamId, jenis, statusApproval, syncStatus',
      sarprasAset: 'id, kodeAset, kondisi, syncStatus',
      prestasiHumas: 'id, kategori, tanggal, syncStatus',
      kurikulumItems: 'id, kategori, status, syncStatus',
      kepegawaianItems: 'id, kategori, tanggal, syncStatus',
      syncOutbox: '++id, entityType, entityId, createdAt',
    });
  }
}

export const db = new SimKamadDB();

export function buatId(): string {
  return crypto.randomUUID();
}
