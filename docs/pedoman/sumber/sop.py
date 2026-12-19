"""SOP Suara UNIGA Malang (docx, A4 lanskap), format mengikuti PermenPAN-RB No. 35 Tahun 2012.

Jalankan:  ~/.local/share/dosen-tools/venv/bin/python docs/pedoman/sumber/sop.py
Hasil:     docs/pedoman/SOP-Suara-UNIGA-Malang.docx
Isian [..] (kuning) dilengkapi kampus; dasar hukum diperiksa bagian hukum sebelum disahkan.
"""
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Cm, Pt, RGBColor

from gaya import (AKAR, ABU, LOGO, NAVY, dokumen, isi, jangan_pecah, kepala_kaki, kotak,
                  lebar_kolom, para, pindah_halaman, shading, ulang_judul)

d = dokumen(landscape=True)
kepala_kaki(d, "SOP Suara UNIGA Malang · v1.1 (draf untuk pengesahan)")
LEBAR = 25.3
PUTIH = RGBColor(0xFF, 0xFF, 0xFF)


def sel(c, teks, *, ukuran=9, tebal=False, tengah=False, warna=None, isi_warna=None):
    c.text = ""
    bag = teks if isinstance(teks, list) else [teks]
    for k, t in enumerate(bag):
        p = c.paragraphs[0] if k == 0 else c.add_paragraph()
        p.paragraph_format.space_after = Pt(1)
        if tengah:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        isi(p, t, ukuran=ukuran, tebal=tebal, warna=warna)
    if isi_warna:
        shading(c, isi_warna)
    c.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER


# ---------------------------------------------------------------- Sampul ringkas
para(d, sebelum=30)
p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.add_run().add_picture(str(LOGO), width=Cm(3.2))
para(d, "STANDAR OPERASIONAL PROSEDUR", tebal=True, ukuran=13, warna=NAVY, rata="tengah", sebelum=12, sesudah=2)
para(d, "Layanan Suara UNIGA Malang", tebal=True, ukuran=24, warna=NAVY, rata="tengah", sesudah=2)
para(d, "Universitas Gajayana Malang", ukuran=13, warna=NAVY, rata="tengah", sesudah=18)
t = d.add_table(rows=3, cols=2); t.style = "Table Grid"; t.alignment = WD_TABLE_ALIGNMENT.CENTER
for i, (a, b) in enumerate([("SOP-01", "Penanganan Saran & Kritik"),
                            ("SOP-02", "Penanganan Laporan Pelanggaran (Whistleblower)"),
                            ("Pasangan", "Buku Pedoman Penggunaan Suara UNIGA Malang v1.1")]):
    sel(t.rows[i].cells[0], a, ukuran=11, tebal=True, isi_warna="E8EBF5")
    sel(t.rows[i].cells[1], b, ukuran=11)
lebar_kolom(t, [3.5, 12.5])
para(d, sebelum=14)
kotak(d, "Status dokumen: DRAF untuk dibahas dan disahkan", [
    "Isian bertanda kuning (nomor, tanggal, unit, pejabat) dilengkapi kampus. Daftar dasar hukum perlu "
    "diperiksa bagian hukum. Batas waktu pada kolom Mutu Baku adalah **usulan**.",
    "Simbol bagan alir: **○ Mulai/Selesai**, **▭ Kegiatan**, **◇ Keputusan**. Angka di kolom Keterangan "
    "menunjukkan langkah berikutnya.",
], lebar=16)
pindah_halaman(d)


def identitas(kode, nama, dasar, kualifikasi, keterkaitan, peralatan, peringatan, pencatatan):
    t = d.add_table(rows=6, cols=3); t.style = "Table Grid"; t.alignment = WD_TABLE_ALIGNMENT.CENTER
    kiri = t.cell(0, 0).merge(t.cell(5, 0))
    kiri.text = ""
    p = kiri.paragraphs[0]; p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.add_run().add_picture(str(LOGO), width=Cm(2.3))
    for teks, uk in [("UNIVERSITAS GAJAYANA MALANG", 11), ("[[Unit pengelola layanan]]", 10)]:
        q = kiri.add_paragraph(); q.alignment = WD_ALIGN_PARAGRAPH.CENTER
        isi(q, teks, ukuran=uk, tebal=uk == 11)
    kiri.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
    for i, (a, b) in enumerate([
        ("Nomor SOP", f"{kode} / [[nomor registrasi]]"),
        ("Tanggal Pembuatan", "19 Desember 2026"),
        ("Tanggal Revisi", "—"),
        ("Tanggal Efektif", "[[tanggal]]"),
        ("Disahkan oleh", ["Rektor Universitas Gajayana Malang", "", "", "[[nama Rektor]]"]),
        ("Nama SOP", nama),
    ]):
        sel(t.cell(i, 1), a, tebal=True, ukuran=10, isi_warna="E8EBF5")
        sel(t.cell(i, 2), b, ukuran=10 if a != "Nama SOP" else 12, tebal=a == "Nama SOP")
    lebar_kolom(t, [7.5, 4.8, 13.0])

    t2 = d.add_table(rows=6, cols=2); t2.style = "Table Grid"; t2.alignment = WD_TABLE_ALIGNMENT.CENTER
    pasangan = [("Dasar Hukum", dasar, "Kualifikasi Pelaksana", kualifikasi),
                ("Keterkaitan", keterkaitan, "Peralatan / Perlengkapan", peralatan),
                ("Peringatan", peringatan, "Pencatatan dan Pendataan", pencatatan)]
    for r, (j1, i1, j2, i2) in enumerate(pasangan):
        sel(t2.cell(r * 2, 0), j1, tebal=True, ukuran=10, warna=PUTIH, isi_warna="1F2A5C")
        sel(t2.cell(r * 2, 1), j2, tebal=True, ukuran=10, warna=PUTIH, isi_warna="1F2A5C")
        for c, daftar in ((0, i1), (1, i2)):
            cell = t2.cell(r * 2 + 1, c); cell.text = ""
            for k, baris in enumerate(daftar):
                q = cell.paragraphs[0] if k == 0 else cell.add_paragraph()
                q.paragraph_format.space_after = Pt(1)
                q.paragraph_format.left_indent = Cm(0.5); q.paragraph_format.first_line_indent = Cm(-0.5)
                isi(q, f"{k + 1}.  {baris}", ukuran=9)
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.TOP
    lebar_kolom(t2, [12.65, 12.65])


AKTOR_WARNA = "DCE3F5"


def alur(judul_aktor, langkah):
    """langkah: (kegiatan, indeks_aktor, simbol, kelengkapan, waktu, output, keterangan)."""
    na = len(judul_aktor)
    t = d.add_table(rows=2, cols=2 + na + 4); t.style = "Table Grid"; t.alignment = WD_TABLE_ALIGNMENT.CENTER
    h0, h1 = t.rows[0].cells, t.rows[1].cells
    for i, j in [(0, "No"), (1, "Kegiatan")]:
        sel(t.cell(0, i).merge(t.cell(1, i)), j, tebal=True, tengah=True, warna=PUTIH, isi_warna="1F2A5C")
    sel(t.cell(0, 2).merge(t.cell(0, 1 + na)), "Pelaksana", tebal=True, tengah=True, warna=PUTIH, isi_warna="1F2A5C")
    for k, a in enumerate(judul_aktor):
        sel(t.cell(1, 2 + k), a, tebal=True, tengah=True, ukuran=7.5, warna=PUTIH, isi_warna="2E3B73")
    m = 2 + na
    sel(t.cell(0, m).merge(t.cell(0, m + 2)), "Mutu Baku", tebal=True, tengah=True, warna=PUTIH, isi_warna="1F2A5C")
    for k, a in enumerate(["Kelengkapan", "Waktu", "Output"]):
        sel(t.cell(1, m + k), a, tebal=True, tengah=True, ukuran=8.5, warna=PUTIH, isi_warna="2E3B73")
    sel(t.cell(0, m + 3).merge(t.cell(1, m + 3)), "Keterangan", tebal=True, tengah=True, warna=PUTIH, isi_warna="1F2A5C")
    ulang_judul(t.rows[0]); ulang_judul(t.rows[1])
    for no, (keg, ia, sim, kel, wkt, out, ket) in enumerate(langkah, 1):
        r = t.add_row(); jangan_pecah(r)
        sel(r.cells[0], str(no), tengah=True)
        sel(r.cells[1], keg)
        for k in range(na):
            c = r.cells[2 + k]
            if k == ia:
                sel(c, sim, tengah=True, ukuran=16, tebal=True, warna=NAVY, isi_warna=AKTOR_WARNA)
            else:
                c.text = ""
        sel(r.cells[m], kel, ukuran=8.5)
        sel(r.cells[m + 1], wkt, ukuran=8.5)
        sel(r.cells[m + 2], out, ukuran=8.5)
        sel(r.cells[m + 3], ket, ukuran=8.5)
    lebar_aktor = 1.75 if na <= 5 else 1.45
    lebar_kolom(t, [0.9, 5.9] + [lebar_aktor] * na + [2.6, 2.1, 2.4, LEBAR - 0.9 - 5.9 - lebar_aktor * na - 7.1])


MULAI, PROSES, PUTUS = "○", "▭", "◇"
DASAR_UMUM = [
    "Undang-Undang Nomor 12 Tahun 2012 tentang Pendidikan Tinggi.",
    "Undang-Undang Nomor 14 Tahun 2008 tentang Keterbukaan Informasi Publik.",
    "Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.",
    "Peraturan Menteri PAN-RB Nomor 35 Tahun 2012 tentang Pedoman Penyusunan SOP Administrasi Pemerintahan "
    "(acuan format).",
]

# ================================================================ SOP-01
d.add_heading("SOP-01  Penanganan Saran & Kritik", level=1)
identitas(
    "SOP-01", "Penanganan Saran & Kritik melalui Suara UNIGA Malang",
    DASAR_UMUM + ["[[Statuta Universitas Gajayana Malang]].",
                  "[[SK Rektor tentang Pengelola Layanan Suara UNIGA Malang]]."],
    ["Admin: memahami panel Suara UNIGA Malang dan pengolahan data.",
     "Verifikator: pegawai/dosen yang ditunjuk, memahami layanan kampus, menjaga kerahasiaan.",
     "Pimpinan/unit: berwenang menetapkan dan melaksanakan perbaikan layanan."],
    ["SOP-02 Penanganan Laporan Pelanggaran (Whistleblower).",
     "Buku Pedoman Penggunaan Suara UNIGA Malang.",
     "[[SOP penjaminan mutu / evaluasi layanan unit]]."],
    ["Komputer/HP dengan internet.", "Akun Google terdaftar sebagai pengelola.",
     "Aplikasi Suara UNIGA Malang (" + "suara.unigamalang.ac.id/report)."],
    ["Masukan yang tidak diverifikasi dalam batas waktu menghambat perbaikan dan menurunkan kepercayaan.",
     "Identitas pengirim dan isi masukan tidak boleh disebarkan di luar petugas berwenang.",
     "Verifikator yang berkonflik kepentingan wajib Abstain."],
    ["Data masukan, suara verifikator, dan tindak lanjut tercatat otomatis di Google Sheets universitas.",
     "Rekap bulanan (Export CSV) disimpan oleh [[unit pengelola]].",
     "Laporan tindak lanjut unit disimpan sebagai arsip [[unit terkait]]."],
)
pindah_halaman(d)
para(d, "Bagan alir SOP-01  Penanganan Saran & Kritik", tebal=True, ukuran=12, warna=NAVY)
A1 = ["Pengirim", "Sistem", "Admin", "Verifi­kator saran", "Pimpinan / Unit"]
alur(A1, [
    ("Mengisi formulir Saran & Kritik (peran, unit, mode identitas, masukan) dan mengirim.", 0, MULAI,
     "Formulir lengkap, captcha", "5–10 menit", "Masukan terkirim", "Lanjut ke 2"),
    ("Memeriksa isian, menyimpan ke Sheet dengan status Menunggu verifikasi, mengirim notifikasi ke pengelola.",
     1, PROSES, "—", "Seketika; notifikasi ≤ 10 menit", "Data tersimpan", "Otomatis"),
    ("Memantau kiriman baru dan memastikan panel verifikator lengkap (≥ 3 orang).", 2, PROSES,
     "Daftar kiriman Menunggu", "Setiap hari kerja", "Kiriman siap dinilai", "Lanjut ke 4"),
    ("Menilai masukan: Layak / Tidak layak / Abstain dengan alasan (wajib untuk Tidak layak dan Abstain).",
     3, PROSES, "Isi masukan, kriteria kelayakan", "≤ 3 hari kerja (usulan)", "Suara verifikator",
     "Konflik kepentingan → Abstain"),
    ("Apakah suara mayoritas sudah tercapai?", 1, PUTUS, "Suara panel",
     "Seketika", "Terverifikasi / Ditolak", "Ya-Terverifikasi → 7; Ya-Ditolak → 6; Belum → 4"),
    ("Menerima ringkasan masukan yang ditolak (jumlah dan alasan) sebagai bahan pengawasan.", 4, MULAI,
     "Alasan penolakan", "Rekap bulanan", "Arsip penolakan", "Selesai"),
    ("Menetapkan tindak lanjut dan unit penanggung jawab; mengubah status menjadi Sedang ditindaklanjuti "
     "dengan catatan.", 4, PROSES, "Masukan terverifikasi", "≤ 7 hari kerja (usulan)",
     "Penugasan unit", "Lanjut ke 8"),
    ("Melaksanakan perbaikan layanan dan melaporkan hasilnya kepada pimpinan.", 4, PROSES,
     "Penugasan", "Sesuai bobot masalah", "Laporan perbaikan", "Bila ada kontak, pengirim dapat dihubungi"),
    ("Memperbarui status menjadi Selesai atau Tidak dapat ditindaklanjuti dengan catatan tindak lanjut.", 2, PROSES,
     "Laporan unit", "≤ 2 hari kerja setelah laporan", "Status akhir", "Admin atau pimpinan"),
    ("Menyusun rekap bulanan (jumlah, unit, hasil verifikasi, status tindak lanjut) untuk pimpinan.", 2, MULAI,
     "Export CSV", "Minggu pertama tiap bulan", "Laporan rekap", "Selesai"),
])

pindah_halaman(d)
# ================================================================ SOP-02
d.add_heading("SOP-02  Penanganan Laporan Pelanggaran (Whistleblower)", level=1)
identitas(
    "SOP-02", "Penanganan Laporan Pelanggaran (Whistleblower) melalui Suara UNIGA Malang",
    DASAR_UMUM + [
        "Peraturan Mendikbudristek Nomor 55 Tahun 2024 tentang Pencegahan dan Penanganan Kekerasan di "
        "Lingkungan Perguruan Tinggi.",
        "[[Statuta, kode etik dosen/pegawai/mahasiswa UNIGA Malang]].",
        "[[SK Rektor tentang Pengelola Layanan Suara UNIGA Malang dan Satgas PPKPT]]."],
    ["Verifikator WB: unsur [[SPI / Komisi Etik]], berintegritas, memahami kerahasiaan dan perlindungan pelapor.",
     "Satgas PPKPT (akun satgas-ppkpt): satu-satunya yang membuka laporan kekerasan/pelecehan seksual.",
     "Pimpinan: berwenang memerintahkan pemeriksaan dan menjatuhkan keputusan."],
    ["SOP-01 Penanganan Saran & Kritik.", "[[SOP Satgas PPKPT]].", "[[SOP pemeriksaan SPI / Komisi Etik]].",
     "Buku Pedoman Penggunaan Suara UNIGA Malang."],
    ["Komputer/HP dengan internet; akun Google terdaftar; aplikasi Suara UNIGA Malang (panel /report).",
     "Email khusus penerima bukti: [[email resmi penerima bukti WB]].", "Ruang pemeriksaan yang menjaga kerahasiaan."],
    ["Identitas pelapor, isi laporan, dan bukti **dilarang** disebarkan; kebocoran dapat membahayakan pelapor.",
     "Laporan adalah dugaan; terlapor berhak memberi klarifikasi sebelum ada keputusan.",
     "Catatan publik terlihat oleh pemegang Case ID: tanpa nama/rincian. Laporan tentang verifikator atau "
     "pimpinan mengikuti jalur eskalasi (langkah 5 dan 9)."],
    ["Laporan, Case ID, suara verifikator, status, dan catatan publik tercatat otomatis di Sheet.",
     "Berkas pemeriksaan disimpan oleh unit berwenang dengan akses terbatas.",
     "Rekap bulanan ke pimpinan tanpa identitas pelapor."],
)
pindah_halaman(d)
para(d, "Bagan alir SOP-02  Penanganan Laporan Pelanggaran (Whistleblower)", tebal=True, ukuran=12, warna=NAVY)
A2 = ["Pelapor", "Sistem", "Admin", "Verifi­kator WB", "Pim­pinan / Unit", "Satgas PPKPT"]
alur(A2, [
    ("Mengisi laporan (kategori, detail, kronologi), menyetujui pernyataan, mengirim, dan menyimpan Case ID. "
     "Bukti berkas dikirim menyusul ke email resmi dengan Case ID.", 0, MULAI,
     "Formulir lengkap, captcha", "10–20 menit", "Case ID", "Lanjut ke 2"),
    ("Menyimpan laporan dengan status Diterima, membuat Case ID, mengirim notifikasi ke pengelola.", 1, PROSES,
     "—", "Seketika; notifikasi ≤ 10 menit", "Data tersimpan", "Otomatis"),
    ("Apakah kategori laporan Kekerasan/Pelecehan Seksual?", 1, PUTUS, "Kategori laporan", "Seketika",
     "Jalur penanganan", "Ya → 4; Tidak → 5 (otomatis)"),
    ("Membuka laporan di panel (hanya akun Satgas, tanpa voting), menangani sesuai [[SOP Satgas PPKPT]] "
     "(pendampingan, perlindungan, pemeriksaan), lalu memperbarui status dan catatan publik tanpa nama/rincian.",
     5, PROSES, "Akun satgas-ppkpt, laporan, bukti", "Dibuka ≤ 1 hari kerja; catatan publik ≤ 14 hari",
     "Status di halaman Lacak", "Belum ada Satgas terdaftar → admin yang membuka & meneruskan. Lanjut ke 13"),
    ("Memeriksa laporan baru kategori lain. Bila ada bahaya langsung, segera diteruskan ke pejabat berwenang "
     "tanpa menunggu langkah 6.", 2, PROSES,
     "Daftar laporan baru", "Setiap hari kerja", "Laporan siap dinilai",
     "Bukti email dicocokkan dengan Case ID"),
    ("Menilai kelayakan (dalam lingkup, cukup informasi untuk ditelusuri): Layak / Tidak layak / Abstain dengan "
     "alasan.", 3, PROSES, "Isi laporan, bukti", "≤ 3 hari kerja (usulan)", "Suara verifikator",
     "Bila laporan menyangkut dirinya → Abstain"),
    ("Apakah suara mayoritas sudah tercapai?", 1, PUTUS, "Suara panel", "Seketika",
     "Terverifikasi / Ditolak", "Ya-Terverifikasi → 9; Ya-Ditolak → 8; Belum → 6"),
    ("Mengubah status menjadi Ditolak atau Tidak relevan dan menulis catatan publik berisi alasan umum.", 4, MULAI,
     "Alasan panel", "≤ 2 hari kerja", "Catatan publik", "Selesai"),
    ("Menetapkan penanganan sesuai kategori: korupsi/gratifikasi → [[SPI]]; kecurangan akademik → "
     "[[Komisi Etik/Senat]]; tata tertib pegawai → [[unit SDM]]. Bila menyangkut pimpinan, eskalasi ke "
     "[[pejabat di atasnya / Yayasan]]. Status → Sedang ditindaklanjuti.", 4, PROSES,
     "Laporan terverifikasi", "≤ 5 hari kerja (usulan)", "Penugasan pemeriksaan", "Lanjut ke 10"),
    ("Melakukan pemeriksaan/klarifikasi kepada pihak terkait dengan menjaga identitas pelapor; memberi "
     "perlindungan atau pemulihan bila perlu.", 4, PROSES, "Surat tugas, bukti",
     "Sesuai peraturan unit berwenang", "Berita acara / laporan hasil", "Catatan publik diperbarui ≤ 14 hari"),
    ("Menetapkan keputusan (sanksi, pemulihan, atau tidak terbukti) sesuai peraturan yang berlaku.", 4, PUTUS,
     "Laporan hasil pemeriksaan", "Sesuai peraturan", "Keputusan", "Lanjut ke 12"),
    ("Mengubah status menjadi Selesai dengan catatan publik ringkas tanpa nama dan rincian pemeriksaan.", 2, PROSES,
     "Keputusan", "≤ 2 hari kerja", "Status akhir di halaman Lacak", "Admin atau pimpinan"),
    ("Menyusun rekap bulanan tanpa identitas (jumlah per kategori, status, lama penanganan; laporan Satgas "
     "hanya jumlah) untuk pimpinan.", 2, MULAI, "Data panel", "Minggu pertama tiap bulan", "Laporan rekap",
     "Selesai"),
])

para(d, sebelum=10)
para(d, "Ditetapkan di Malang, [[tanggal]]", ukuran=10, rata="kanan", sesudah=1)
para(d, "Rektor Universitas Gajayana Malang", ukuran=10, rata="kanan", sesudah=36)
para(d, "[[nama Rektor]]", ukuran=10, rata="kanan", tebal=True)

out = AKAR / "SOP-Suara-UNIGA-Malang.docx"
d.save(out)
print(out)
