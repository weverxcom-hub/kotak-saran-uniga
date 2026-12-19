"""Buku Pedoman Penggunaan Suara UNIGA Malang (docx).

Jalankan:  ~/.local/share/dosen-tools/venv/bin/python docs/pedoman/sumber/pedoman.py
Hasil:     docs/pedoman/Buku-Pedoman-Suara-UNIGA-Malang.docx
Isian bertanda [..] (sorot kuning) wajib dilengkapi kampus sebelum disahkan.
"""
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Cm, Pt

from gaya import (AKAR, ABU, EMAS, LOGO, NAVY, butir, dokumen, gambar, gambar_berdampingan,
                  isi, kepala_kaki, kotak, langkah, para, pindah_halaman, tabel)

URL = "https://suara.unigamalang.ac.id"
d = dokumen()
kepala_kaki(d, "Buku Pedoman Penggunaan Suara UNIGA Malang · v1.1")
H1 = lambda t: d.add_heading(t, level=1)
H2 = lambda t: d.add_heading(t, level=2)
H3 = lambda t: d.add_heading(t, level=3)

# ---------------------------------------------------------------- Sampul
para(d, sebelum=40)
p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.add_run().add_picture(str(LOGO), width=Cm(4.2))
para(d, sebelum=30)
para(d, "BUKU PEDOMAN PENGGUNAAN", tebal=True, ukuran=14, warna=EMAS, rata="tengah", sesudah=4)
para(d, "Suara UNIGA Malang", tebal=True, ukuran=30, warna=NAVY, rata="tengah", sesudah=6)
para(d, "Kotak Saran & Kritik dan Saluran Pelaporan Pelanggaran (Whistleblower)",
     ukuran=13, warna=NAVY, rata="tengah", sesudah=2)
para(d, "Universitas Gajayana Malang", ukuran=13, warna=NAVY, rata="tengah")
para(d, sebelum=60)
para(d, URL, tebal=True, ukuran=12, rata="tengah", sesudah=40)
para(d, "Berisi: cara pengisian untuk pengirim · panduan pengelola panel · tata kelola",
     ukuran=10, warna=ABU, rata="tengah", sesudah=2)
para(d, "Versi 1.1 · Desember 2026", ukuran=10, warna=ABU, rata="tengah", sesudah=2)
para(d, "Disusun untuk: [[unit pengelola yang ditetapkan Rektor]]", ukuran=10, warna=ABU, rata="tengah")
pindah_halaman(d)

# ---------------------------------------------------------------- Riwayat & daftar isi
H1("Riwayat Dokumen")
tabel(d, ["Versi", "Tanggal", "Perubahan", "Penyusun / Pengesah"], [
    ["1.0", "19 Desember 2026",
     "Penyusunan awal. Mencakup pembaruan aplikasi Desember 2026: pengirim dari masyarakat umum "
     "(calon mahasiswa, orang tua/wali, alumni, mitra, warga) dan pembaruan keamanan.",
     "[[nama penyusun]] / [[pengesah]]"],
    ["1.1", "19 Desember 2026",
     "Laporan kategori kekerasan/pelecehan seksual langsung ke peran Satgas PPKPT (tanpa voting); "
     "pernyataan kerahasiaan dipertegas; berkas data dibatasi pada pengelola.",
     "[[nama penyusun]] / [[pengesah]]"],
], [1.5, 3.0, 8.4, 3.6])

H1("Daftar Isi")
for no, judul in [
    ("BAB 1", "Pendahuluan"), ("", "1.1 Tentang Suara UNIGA Malang · 1.2 Siapa yang boleh mengirim · "
                                 "1.3 Dua saluran · 1.4 Prinsip · 1.5 Istilah"),
    ("BAB 2", "Cara Pengisian (untuk Pengirim)"), ("", "2.1 Membuka situs · 2.2 Mengirim Saran & Kritik · "
                                                     "2.3 Melaporkan pelanggaran · 2.4 Melacak laporan · "
                                                     "2.5 Tips menulis · 2.6 Pertanyaan umum"),
    ("BAB 3", "Panduan Pengelola Panel"), ("", "3.1 Peran & hak akses · 3.2 Masuk panel · 3.3 Rekap & filter · "
                                             "3.4 Verifikasi masukan · 3.5 Tindak lanjut · 3.6 Tampilan pimpinan · "
                                             "3.7 Whistleblower · 3.8 Kelola pengguna · 3.9 Kelola unit · "
                                             "3.10 Notifikasi · 3.11 Data & keamanan"),
    ("BAB 4", "Tata Kelola"),
    ("Lampiran", "A. Daftar status · B. Panduan singkat satu halaman · C. Kontak & isian kampus"),
]:
    p = d.add_paragraph(); p.paragraph_format.space_after = Pt(2 if not no else 1)
    if no:
        r = p.add_run(f"{no}  "); r.bold = True; r.font.color.rgb = NAVY
        r = p.add_run(judul); r.bold = True
    else:
        p.paragraph_format.left_indent = Cm(1.2)
        r = p.add_run(judul); r.font.size = Pt(9.5); r.font.color.rgb = ABU
para(d, "SOP penanganan (SOP-01 Saran & Kritik, SOP-02 Whistleblower) disusun sebagai dokumen terpisah "
        "dan menjadi pasangan buku ini.", miring=True, ukuran=9.5, warna=ABU, sebelum=8)
pindah_halaman(d)

# ---------------------------------------------------------------- BAB 1
H1("BAB 1  Pendahuluan")
H2("1.1 Tentang Suara UNIGA Malang")
para(d, f"Suara UNIGA Malang ({URL}) adalah saluran resmi Universitas Gajayana Malang untuk menerima "
        "saran, kritik, apresiasi, dan laporan dugaan pelanggaran. Aplikasi ini berjalan di peramban "
        "(HP maupun komputer), tidak perlu dipasang, dan tidak meminta pengirim membuat akun.", rata="rata")
para(d, "Buku ini menjelaskan cara mengisi formulir bagi pengirim, cara bekerja di panel bagi pengelola "
        "(admin, verifikator, pimpinan), serta usulan tata kelola. Prosedur kerja rinci ada di dokumen SOP.",
     rata="rata")

H2("1.2 Siapa yang boleh mengirim")
para(d, "Sejak pembaruan Desember 2026, siapa pun boleh mengirim, tidak hanya warga kampus. Pada formulir, "
        "pengirim memilih salah satu peran berikut:")
tabel(d, ["Pilihan peran", "Contoh", "Catatan pengisian"], [
    ["DOSEN", "Dosen tetap maupun tidak tetap", "Boleh mengisi NIDN bila memilih menyertakan identitas."],
    ["MAHASISWA", "Mahasiswa aktif S1, S2, S3", "Boleh mengisi NIM bila menyertakan identitas."],
    ["TENDIK", "Tenaga kependidikan & staf pendukung", "Boleh mengisi nomor induk pegawai."],
    ["MASYARAKAT UMUM", "Calon mahasiswa, orang tua/wali, alumni, mitra, warga",
     "Kolom NIM tidak ditampilkan. Unit dipilih sesuai hal yang dibicarakan; bila menyangkut kampus "
     "secara umum, pilih REKTORAT & UNIT PUSAT."],
    ["Lainnya", "Peran yang tidak ada di daftar", "Pengirim menuliskan perannya sendiri."],
], [3.4, 5.4, 7.7])

H2("1.3 Dua saluran dan perbedaannya")
tabel(d, ["Aspek", "Saran & Kritik", "Laporan Pelanggaran (Whistleblower)"], [
    ["Untuk", "Masukan tentang layanan akademik, administrasi, dan sarana prasarana.",
     "Dugaan korupsi/gratifikasi, kekerasan/pelecehan seksual, kecurangan akademik, konflik "
     "kepentingan, pelanggaran tata tertib pegawai."],
    ["Identitas", "Pengirim memilih: dengan identitas atau anonim.", "Anonim secara bawaan (direkomendasikan); "
     "identitas boleh disertakan."],
    ["Kode pelacakan", "Tidak ada.", "Ada: Case ID (format WB-YYYYMMDD-XXXXXXXX)."],
    ["Pengirim dapat memantau", "Tidak. Bila ingin dihubungi, cantumkan nomor HP/WA.",
     "Ya, di halaman Lacak: status dan catatan publik pengelola."],
    ["Diperiksa oleh", "Panel verifikator saran, lalu ditindaklanjuti pimpinan/unit.",
     "Panel verifikator WB, lalu ditindaklanjuti pimpinan sesuai kewenangan. Khusus kekerasan/pelecehan "
     "seksual: langsung Satgas PPKPT, tanpa panel."],
    ["Panjang isi", "Masukan 10–5.000 karakter.", "Detail laporan 30–5.000 karakter."],
], [3.2, 6.0, 7.3])

H2("1.4 Prinsip")
butir(d, "**Kerahasiaan.** Di panel, isi kiriman hanya dapat dibuka pengelola yang ditunjuk. Pada laporan "
         "pelanggaran, pimpinan melihat isi laporan tanpa identitas pelapor. Laporan kekerasan/pelecehan seksual "
         "hanya dapat dibuka Satgas PPKPT. Pengelola sistem yang memegang berkas data secara teknis tetap dapat "
         "membuka seluruh isi; karena itu jumlahnya dibatasi (lihat 3.11).")
butir(d, "**Anonimitas.** Pengirim boleh tidak mencantumkan nama. Alamat IP tidak disimpan bersama kiriman.")
butir(d, "**Itikad baik.** Pengirim menyatakan informasinya benar. Laporan palsu yang sengaja menyesatkan "
         "dapat dikenai sanksi etik atau hukum sesuai peraturan.")
butir(d, "**Keadilan bagi terlapor.** Laporan pelanggaran adalah dugaan, bukan putusan. Pihak yang disebut "
         "berhak atas klarifikasi sebelum ada kesimpulan.")
butir(d, "**Tidak ada balasan otomatis ke pihak lain.** Sistem tidak mengirim pemberitahuan kepada pihak yang "
         "dilaporkan.")

H2("1.5 Istilah")
tabel(d, ["Istilah", "Arti"], [
    ["Masukan", "Kiriman pada saluran Saran & Kritik."],
    ["Laporan / WB", "Kiriman pada saluran Whistleblower (laporan pelanggaran)."],
    ["Case ID", "Kode unik laporan pelanggaran, ditampilkan satu kali setelah laporan terkirim."],
    ["Panel verifikator", "Kelompok petugas yang menilai kelayakan kiriman. Ada panel saran dan panel WB."],
    ["Layak / Tidak layak / Abstain", "Tiga pilihan suara verifikator. Abstain dipakai bila ada konflik "
     "kepentingan atau di luar keahlian."],
    ["Terverifikasi / Ditolak", "Hasil akhir verifikasi setelah suara mayoritas tercapai."],
    ["Tindak lanjut", "Langkah perbaikan atau penanganan setelah kiriman terverifikasi."],
    ["Catatan publik", "Catatan pengelola pada laporan WB yang terlihat oleh pelapor di halaman Lacak."],
    ["Captcha", "Pemeriksaan singkat (Cloudflare Turnstile) untuk memastikan pengirim adalah manusia."],
], [4.2, 12.3])
pindah_halaman(d)

# ---------------------------------------------------------------- BAB 2
H1("BAB 2  Cara Pengisian (untuk Pengirim)")
H2("2.1 Membuka situs")
langkah(d, 1, f"Buka **{URL}** di peramban HP atau komputer (Chrome, Safari, Edge, Firefox).")
langkah(d, 2, "Pilih bahasa bila perlu (Indonesia / English) dari tombol bahasa di bagian atas.")
langkah(d, 3, "Di beranda, pilih saluran: **Tulis saran** untuk Saran & Kritik, atau **Buat laporan** untuk "
              "laporan pelanggaran.")
gambar_berdampingan(d, ("p01-beranda.png", "Beranda Suara UNIGA Malang"),
                    ("p02-beranda-saluran.png", "Dua saluran di beranda"), lebar_cm=6.3)

H2("2.2 Mengirim Saran & Kritik")
para(d, "Formulir terdiri atas empat bagian: Tentang Anda, Privasi, Masukan, lalu Tinjau & kirim.")
langkah(d, 1, "Buka menu **Saran & Kritik** (atau tombol **Tulis saran** di beranda).")
langkah(d, 2, "Pada **Saudara adalah**, ketuk salah satu kartu peran. Calon mahasiswa, orang tua/wali, alumni, "
              "mitra, dan warga memilih **MASYARAKAT UMUM**. Bila tidak ada yang cocok, pilih **Lainnya** "
              "lalu tuliskan peran Anda.")
gambar_berdampingan(d, ("s01-saran-atas.png", "Halaman Saran & Kritik"),
                    ("s02-saran-peran.png", "Pilihan peran pengirim"), lebar_cm=6.3)
langkah(d, 3, "Pilih **Fakultas** lalu **Program studi**. Untuk masyarakat umum, judul kolom berubah menjadi "
              "**Unit / program studi yang Anda maksud**: pilih unit yang dibicarakan. Untuk urusan kampus "
              "secara umum (pendaftaran, keuangan, layanan umum) atau bila ragu, pilih **REKTORAT & UNIT PUSAT**.")
langkah(d, 4, "Pada **Privasi & identitas Anda**, pilih **Tetap dengan identitas saya** (isi nama; NIM/NIDN "
              "opsional) atau **Sampaikan secara anonim** (nama tidak diminta).")
gambar_berdampingan(d, ("s03-saran-unit.png", "Pilihan unit dan petunjuknya"),
                    ("s04-saran-privasi.png", "Pilihan privasi"), lebar_cm=6.3)
langkah(d, 5, "Tulis **Masukan / saran / kritik / keluhan** minimal 10 karakter. Bila perlu, isi **Kronologi "
              "kejadian** (kapan, di mana, siapa) dan **Nomor HP/WA** bila bersedia dihubungi.")
langkah(d, 6, "Periksa ringkasan pada **Tinjau dan kirim**, selesaikan captcha bila muncul, lalu tekan "
              "**Kirim Masukan**.")
langkah(d, 7, "Layar **Terima kasih atas masukan Anda!** menandakan masukan tersimpan. Saluran ini tidak "
              "memberi kode pelacakan.")
gambar_berdampingan(d, ("s05-saran-isi.png", "Kolom masukan yang sudah diisi"),
                    ("s06-saran-kirim.png", "Captcha dan tombol Kirim Masukan"), lebar_cm=6.3)
gambar(d, "s07-saran-sukses.png", "Tanda masukan berhasil terkirim", lebar_cm=6.3)

H3("Ringkasan kolom formulir Saran & Kritik")
tabel(d, ["Kolom", "Wajib?", "Batas", "Keterangan"], [
    ["Saudara adalah", "Wajib", "Pilihan; Lainnya ≤ 100 karakter", "DOSEN, MAHASISWA, TENDIK, MASYARAKAT UMUM, Lainnya."],
    ["Fakultas & Program studi", "Wajib", "Pilihan", "Boleh tingkat fakultas saja."],
    ["Mode identitas", "Wajib", "Pilihan", "Dengan identitas / anonim."],
    ["Nama lengkap", "Wajib bila tidak anonim", "≤ 200 karakter", "Tidak diminta pada mode anonim."],
    ["NIM / NIDN / NIS", "Opsional", "≤ 60 karakter", "Tidak tampil untuk MASYARAKAT UMUM."],
    ["Masukan", "Wajib", "10–5.000 karakter", "Inti masukan."],
    ["Kronologi kejadian", "Opsional", "≤ 5.000 karakter", "Konteks pendukung."],
    ["Nomor HP / WA", "Opsional", "≤ 60 karakter", "Hanya dipakai untuk konfirmasi tindak lanjut."],
], [3.6, 2.8, 3.8, 6.3])

H2("2.3 Melaporkan pelanggaran (Whistleblower)")
kotak(d, "Sebelum melapor", [
    "Saluran ini untuk **dugaan pelanggaran**, bukan keluhan layanan biasa. Keluhan layanan dikirim lewat Saran & Kritik.",
    "Bila ada **bahaya langsung** terhadap keselamatan seseorang, hubungi juga [[nomor darurat / Satgas PPKPT kampus]].",
])
langkah(d, 1, "Buka menu **Whistleblower** (atau tombol **Buat laporan** di beranda). Baca **Pernyataan "
              "kerahasiaan & tanggung jawab**.")
langkah(d, 2, "**1. Tentang Anda**: pilih peran dan unit kerja/prodi. Bagi pihak luar, pilih unit tempat "
              "kejadian; bila tidak tahu, pilih **REKTORAT & UNIT PUSAT**.")
gambar_berdampingan(d, ("w01-wb-atas.png", "Halaman Whistleblower"),
                    ("w02-wb-tentang.png", "Bagian 1: Tentang Anda"), lebar_cm=6.3)
langkah(d, 3, "**2. Privasi pelapor**: **Anonim (direkomendasikan)** atau **Sertakan identitas** (nama wajib; "
              "nomor induk dan kontak email/WA opsional). Identitas hanya dapat dibuka panel verifikator WB dan admin.")
langkah(d, 4, "**3. Detail pelaporan**: pilih **Kategori pelanggaran**, isi **Pihak yang terlibat** bila tahu "
              "(boleh inisial/jabatan), **Detail pelaporan** minimal 30 karakter, dan **Kronologi & bukti pendukung**.")
gambar_berdampingan(d, ("w03-wb-privasi.png", "Bagian 2: Privasi pelapor"),
                    ("w04-wb-detail.png", "Bagian 3: Detail pelaporan"), lebar_cm=6.3)
langkah(d, 5, "**4. Pernyataan**: centang pernyataan bahwa laporan benar dan dapat dipertanggungjawabkan, "
              "selesaikan captcha, lalu tekan **Kirim Laporan**.")
langkah(d, 6, "Halaman **Laporan berhasil dikirim** menampilkan **Case ID**. Catat, salin, atau potret layar. "
              "Case ID hanya ditampilkan sekali.")
gambar_berdampingan(d, ("w05-wb-kirim.png", "Pernyataan, captcha, dan Kirim Laporan"),
                    ("w06-wb-caseid.png", "Case ID setelah laporan terkirim"), lebar_cm=6.3)

H3("Kategori pelanggaran")
tabel(d, ["Kategori", "Contoh"], [
    ["Korupsi / Gratifikasi", "Pungutan tidak resmi, penyalahgunaan anggaran, hadiah untuk memengaruhi keputusan."],
    ["Kekerasan / Pelecehan Seksual", "Kekerasan fisik, psikis, perundungan, kekerasan seksual (termasuk daring). "
     "**Langsung diteruskan hanya kepada Satgas PPKPT**; formulir menampilkan pemberitahuan ini."],
    ["Kecurangan Akademik (plagiarisme / joki)", "Plagiarisme, perjokian, manipulasi nilai atau data penelitian."],
    ["Konflik Kepentingan", "Penilaian atau pengadaan yang melibatkan keluarga/kepentingan pribadi."],
    ["Pelanggaran Tata Tertib Pegawai", "Pelanggaran disiplin dan kode etik pegawai."],
    ["Lainnya", "Pelanggaran lain yang tidak termasuk kategori di atas."],
], [5.5, 11.0])
H3("Ringkasan kolom formulir Whistleblower")
tabel(d, ["Kolom", "Wajib?", "Batas"], [
    ["Peran & Unit kerja / Prodi", "Wajib", "Pilihan"],
    ["Nama lengkap", "Wajib bila menyertakan identitas", "≤ 200 karakter"],
    ["NIM / NIP / NIDN", "Opsional (tidak tampil untuk MASYARAKAT UMUM)", "≤ 60 karakter"],
    ["Kontak (email / WA)", "Opsional", "≤ 100 karakter"],
    ["Kategori pelanggaran", "Wajib", "Pilihan"],
    ["Pihak yang terlibat", "Opsional", "≤ 500 karakter"],
    ["Detail pelaporan", "Wajib", "30–5.000 karakter"],
    ["Kronologi & bukti pendukung", "Opsional", "≤ 5.000 karakter"],
    ["Pernyataan kebenaran", "Wajib dicentang", "—"],
], [5.5, 6.5, 4.5])
kotak(d, "Bukti berupa berkas (foto, dokumen, rekaman)", [
    "Formulir tidak menerima unggahan berkas. Bukti dikirim menyusul ke email pengelola "
    "[[email resmi penerima bukti WB]] dengan subjek berisi **Case ID**.",
    "Saat ini situs menampilkan alamat humas@unigamalang.ac.id. Kampus disarankan menggantinya dengan "
    "email khusus SPI/Komisi Etik agar bukti laporan tidak melewati kotak surat umum.",
])

H2("2.4 Melacak laporan pelanggaran")
langkah(d, 1, "Buka menu **Lacak Case ID**, atau isi kotak **Punya Case ID?** di beranda.")
langkah(d, 2, "Masukkan Case ID persis seperti yang diterima (huruf besar dan tanda hubung), lalu tekan **Lacak**.")
langkah(d, 3, "Halaman menampilkan status, kategori, tanggal lapor, pembaruan terakhir, dan **catatan publik** "
              "pengelola. Isi laporan dan identitas tidak ditampilkan demi keamanan.")
gambar(d, "l01-lacak.png", "Hasil pelacakan Case ID (contoh)", lebar_cm=5.6)
tabel(d, ["Status di halaman Lacak", "Artinya"], [
    ["Diterima", "Laporan masuk dan menunggu verifikasi awal."],
    ["Sedang ditindaklanjuti", "Laporan sudah diverifikasi dan sedang ditangani."],
    ["Selesai", "Penanganan selesai; ringkasan hasil ada di catatan publik."],
    ["Ditolak / Tidak relevan", "Tidak dapat ditindaklanjuti (mis. di luar lingkup, data tidak cukup); "
     "alasan ada di catatan publik."],
], [5.0, 11.5])

H2("2.5 Tips menulis masukan dan laporan yang dapat ditindaklanjuti")
butir(d, "Sebutkan **apa, di mana, kapan**, dan **dampaknya**. Satu kiriman untuk satu persoalan.")
butir(d, "Tulis fakta yang Anda lihat atau alami; pisahkan dari dugaan.")
butir(d, "Usulkan perbaikan bila ada. Hindari kata kasar dan data pribadi orang lain yang tidak perlu.")
tabel(d, ["Kurang jelas", "Lebih mudah ditindaklanjuti"], [
    ["“Pelayanan kampus jelek.”",
     "“Loket keuangan Gedung A tutup sebelum jam 15.00 pada 2–4 Desember, padahal jadwalnya sampai 16.00. "
     "Mohon jam layanan ditepati atau diumumkan bila berubah.”"],
    ["“Ada dosen yang curang.”",
     "“Pada ujian [mata kuliah] tanggal [..] di ruang [..], jawaban dibagikan sebelum ujian lewat grup WA kelas. "
     "Saksi: beberapa mahasiswa kelas tersebut. Tangkapan layar dapat saya kirim dengan Case ID.”"],
], [5.0, 11.5])

H2("2.6 Pertanyaan umum")
for tanya, jawab in [
    ("Apakah identitas saya terlihat oleh orang yang saya laporkan?",
     "Tidak. Identitas hanya dapat dibuka pengelola yang ditunjuk; sistem tidak mengirim pemberitahuan ke pihak terlapor."),
    ("Apakah alamat IP saya disimpan?",
     "Tidak disimpan bersama kiriman. Alamat IP hanya dipakai sesaat untuk membatasi kiriman berulang."),
    ("Saya lupa atau kehilangan Case ID.",
     "Case ID tidak dapat ditampilkan ulang. Hubungi pengelola lewat email yang tertera di halaman Lacak, sebutkan "
     "perkiraan tanggal dan kategori laporan."),
    ("Muncul pesan “terlalu banyak percobaan”.",
     "Satu jaringan internet (mis. satu Wi-Fi) dapat mengirim paling banyak 20 kiriman per 10 menit. Tunggu sebentar lalu coba lagi."),
    ("Captcha tidak muncul atau gagal.",
     "Muat ulang halaman, matikan pemblokir iklan/VPN untuk situs ini, atau coba peramban lain."),
    ("Bisakah kiriman diubah atau dibatalkan?",
     "Tidak. Bila ada koreksi, kirim kiriman baru yang menyebut kiriman sebelumnya (untuk WB, sebutkan Case ID)."),
    ("Bagaimana saya tahu saran saya ditindaklanjuti?",
     "Saluran saran tidak punya pelacakan. Cantumkan nomor HP/WA bila ingin dihubungi. Rekap tindak lanjut "
     "[[diumumkan berkala oleh unit pengelola]]."),
]:
    p = para(d, "", sesudah=1); isi(p, f"**{tanya}**")
    para(d, jawab, sesudah=6, rata="rata")
pindah_halaman(d)

# ---------------------------------------------------------------- BAB 3
H1("BAB 3  Panduan Pengelola Panel")
H2("3.1 Peran dan hak akses")
para(d, "Panel pengelola ada di **/report** (tautan **Masuk pengelola** di kaki halaman). Ada lima peran:")
tabel(d, ["Kegiatan", "Admin", "Verifikator saran", "Verifikator WB", "Pimpinan", "Satgas PPKPT"], [
    ["Masuk panel dengan akun Google", "✓", "✓", "✓", "✓", "✓"],
    ["Melihat semua masukan saran (termasuk menunggu/ditolak, beserta identitas)", "✓", "✓", "—",
     "Hanya terverifikasi; yang ditolak hanya jumlah & alasan", "—"],
    ["Memberi suara verifikasi saran", "✓ bila verifikator < 3", "✓", "—", "—", "—"],
    ["Mengisi tindak lanjut saran", "✓", "—", "—", "✓", "—"],
    ["Melihat laporan WB beserta identitas pelapor (selain kekerasan seksual)", "✓", "—", "✓",
     "Hanya terverifikasi, tanpa identitas", "—"],
    ["Memberi suara verifikasi WB", "✓ bila verifikator WB < 3", "—", "✓", "—", "—"],
    ["Mengubah status & catatan publik WB (setelah terverifikasi)", "✓", "—", "—", "✓", "—"],
    ["Membuka & menangani laporan kekerasan/pelecehan seksual (tanpa voting)",
     "Hanya selama belum ada Satgas", "—", "Hanya jumlah", "Hanya jumlah", "✓"],
    ["Export CSV", "✓", "✓", "—", "✓ (sebatas yang boleh dilihat)", "✓ (laporan Satgas)"],
    ["Kelola Pengguna & Kelola Unit", "✓", "—", "—", "—", "—"],
], [4.6, 2.3, 2.0, 2.2, 2.9, 2.5], ukuran=8.5)
para(d, "Admin ditetapkan dalam konfigurasi server (bukan dari panel); perubahan admin dilakukan pengembang. "
        "Verifikator, pimpinan, dan Satgas ditambahkan admin lewat menu **Pengguna**. Satu orang boleh memegang "
        "lebih dari satu peran.", ukuran=10, rata="rata")

H2("3.2 Masuk panel")
langkah(d, 1, f"Buka **{URL}/report** lalu tekan tombol masuk Google.")
langkah(d, 2, "Pilih akun Google yang terdaftar. Akun yang tidak terdaftar ditolak dengan pesan "
              "“Akun Google ini tidak terdaftar sebagai pengelola”.")
langkah(d, 3, "Selesai bekerja, tekan **Keluar**, terutama pada komputer bersama.")
gambar(d, "a01-login-potong.png", "Halaman masuk panel pengelola", lebar_cm=9)
para(d, "Bila tombol Google tidak muncul, matikan pemblokir iklan untuk situs ini lalu muat ulang. "
        "Percobaan masuk dibatasi 5 kali per 15 menit.", ukuran=10)

H2("3.3 Rekap, filter, dan export")
para(d, "Tab **Kotak Saran** menampilkan ringkasan (total masukan, dengan identitas, anonim, bulan aktif), "
        "grafik per fakultas, unit, dan peran, lalu daftar masukan.", rata="rata")
gambar(d, "a02-rekap-atas.png", "Rekap Kotak Saran (contoh data)", lebar_cm=16)
butir(d, "**Filter & Pencarian**: saring menurut peran, unit/prodi, mode, kondisi, rentang tanggal, atau cari teks. "
         "**Reset filter** mengembalikan semua.")
butir(d, "**Export CSV** mengunduh data sesuai filter dan hak lihat Anda. Berkas berisi data pribadi: simpan di "
         "tempat aman dan jangan dibagikan di grup umum.")
butir(d, "Klik satu baris pada **Daftar Masukan** untuk membuka detailnya.")
gambar(d, "a03-daftar-masukan.png", "Daftar masukan dengan kondisi tiap kiriman", lebar_cm=16)

H2("3.4 Verifikasi masukan (verifikator)")
para(d, "Setiap masukan baru berstatus **Menunggu verifikasi**. Anggota panel menilai apakah masukan layak "
        "ditindaklanjuti.", rata="rata")
langkah(d, 1, "Buka detail masukan, baca isi dan kronologinya.")
langkah(d, 2, "Pilih **Layak**, **Tidak layak**, atau **Abstain**. Untuk Tidak layak dan Abstain, alasan wajib "
              "diisi (minimal 5 karakter). Alasan penolakan akan dibaca pimpinan.")
langkah(d, 3, "Simpan. Suara dapat diubah selama hasil belum diputus; yang berlaku suara terakhir.")
gambar(d, "a04-detail-verifikasi.png", "Detail masukan dan kotak suara verifikator", lebar_cm=16)
tabel(d, ["Aturan", "Penjelasan"], [
    ["Anggota panel", "Semua verifikator saran. Selama verifikator kurang dari 3 orang, admin ikut menjadi anggota panel."],
    ["Mayoritas", "Hasil diputus bila suara searah mencapai ⌊n/2⌋ + 1 dari anggota panel yang tidak abstain "
     "(3 anggota → 2 suara)."],
    ["Abstain", "Mengecilkan panel. Contoh: 3 anggota, 1 abstain → 2 anggota lainnya harus sepakat."],
    ["Hasil", "Terverifikasi → diteruskan ke tindak lanjut. Ditolak → tidak diteruskan; pimpinan hanya melihat "
     "jumlah dan alasannya."],
    ["Konflik kepentingan", "Verifikator yang disebut dalam masukan, atau punya hubungan dekat dengan pihak terkait, "
     "wajib memilih Abstain."],
], [3.6, 12.9])

H2("3.5 Tindak lanjut (pimpinan / admin)")
para(d, "Masukan **Terverifikasi** dapat diberi status tindak lanjut: **Belum ditindaklanjuti**, **Sedang "
        "ditindaklanjuti**, **Selesai**, atau **Tidak dapat ditindaklanjuti**, beserta catatan. Catatan tindak "
        "lanjut saran bersifat internal (tidak terlihat oleh pengirim).", rata="rata")
gambar(d, "a05-detail-tindak-lanjut.png", "Mengisi status dan catatan tindak lanjut", lebar_cm=16)
para(d, "Catatan yang baik menyebut langkah konkret, unit penanggung jawab, dan tanggal. Contoh: "
        "“Diteruskan ke Biro Keuangan 10/12; jam loket ditegaskan kembali lewat surat edaran 12/12.”",
     ukuran=10, miring=True)

H2("3.6 Tampilan pimpinan")
para(d, "Pimpinan melihat masukan yang sudah terverifikasi saja. Masukan yang menunggu tidak ditampilkan; "
        "yang ditolak hanya ditampilkan jumlah dan alasan penolakannya, sehingga pimpinan tetap dapat "
        "mengawasi kerja panel tanpa membuka isi yang tidak lolos.", rata="rata")
gambar(d, "a06-pimpinan-potong.png", "Rekap dari sisi pimpinan", lebar_cm=16)

H2("3.7 Laporan pelanggaran (Whistleblower)")
para(d, "Tab **Whistleblower** menampilkan rekap per kategori dan status serta daftar laporan. Verifikasi WB "
        "memakai aturan yang sama dengan saran, oleh panel verifikator WB.", rata="rata")
gambar(d, "a07-wb-rekap-potong.png", "Rekap laporan whistleblower", lebar_cm=16)
langkah(d, 1, "Panel verifikator WB memberi suara Layak / Tidak layak / Abstain pada tiap laporan.")
langkah(d, 2, "Setelah **Terverifikasi**, pimpinan/admin mengubah status (Diterima → Sedang ditindaklanjuti → "
              "Selesai, atau Ditolak / Tidak relevan) dan menulis **catatan publik**. Status tidak dapat diubah "
              "sebelum laporan terverifikasi.")
kotak(d, "Laporan kekerasan / pelecehan seksual", [
    "Laporan kategori ini **tidak masuk panel verifikator WB** dan tidak di-voting. Hanya akun berperan "
    "**satgas-ppkpt** yang dapat membukanya (lengkap dengan identitas pelapor), bertanda **Ditangani Satgas PPKPT**.",
    "Satgas langsung mengubah status dan catatan publik. Verifikator WB, pimpinan, dan admin hanya melihat jumlahnya.",
    "Selama belum ada akun Satgas terdaftar, admin yang membuka dan menanganinya supaya laporan tidak terlantar, "
    "lalu meneruskannya ke Satgas/pejabat berwenang.",
], warna="F1ECFB", garis="6D28D9")
gambar(d, "a08-wb-detail-potong.png", "Detail laporan, status, dan catatan publik", lebar_cm=16)
kotak(d, "Hati-hati dengan catatan publik", [
    "Catatan publik **terlihat oleh siapa pun yang memegang Case ID**. Jangan menulis nama terlapor, nama saksi, "
    "identitas pelapor, atau rincian pemeriksaan. Cukup tahap dan hasil umum, maks. 2.000 karakter.",
    "Contoh aman: “Laporan sudah diverifikasi dan diteruskan ke unit berwenang. Pemeriksaan sedang berjalan.”",
], warna="FDECEC", garis="B42318")

H2("3.8 Kelola Pengguna (admin)")
langkah(d, 1, "Buka tab **Pengguna**.")
langkah(d, 2, "Isi email Google petugas, pilih peran (**verifikator-saran**, **verifikator-wb**, **pimpinan**, "
              "atau **satgas-ppkpt**), lalu simpan. Petugas langsung dapat masuk.")
langkah(d, 3, "Untuk mencabut akses, hapus baris pengguna. Lakukan segera bila petugas pindah tugas.")
gambar(d, "a09-pengguna-potong.png", "Kelola pengguna panel", lebar_cm=15)
para(d, "Disarankan minimal 3 verifikator per panel agar admin tidak ikut memutus dan suara mayoritas bermakna. "
        "Penunjukan petugas sebaiknya berdasarkan [[SK Rektor tentang pengelola Suara UNIGA Malang]].",
     ukuran=10, rata="rata")

H2("3.9 Kelola Unit / Prodi (admin)")
para(d, "Daftar fakultas dan program studi pada formulir publik diatur di tab **Kelola Unit / Prodi**: tambah, "
        "ubah, nonaktifkan, atau hapus. Kosongkan kolom Prodi untuk entri tingkat fakultas. **Urutan** kecil "
        "tampil lebih dulu. Menonaktifkan lebih aman daripada menghapus karena data lama tetap terbaca.",
     rata="rata")
gambar(d, "a10-unit-potong.png", "Kelola daftar unit dan program studi", lebar_cm=15)

H2("3.10 Notifikasi")
para(d, "Saat ini pemberitahuan kiriman yang menunggu verifikasi dikirim lewat Telegram kepada [[pengelola sistem]] "
        "setiap 10 menit, dengan pengingat harian untuk kiriman yang menunggu lebih dari 3 hari. Petugas lain belum "
        "menerima notifikasi otomatis, sehingga verifikator perlu membuka panel secara berkala "
        "(usulan: setiap hari kerja).", rata="rata")

H2("3.11 Data dan keamanan")
butir(d, "Data tersimpan di Google Sheets milik universitas; aplikasi berjalan di Vercel. Folder berkas data "
         "dibatasi (19 Desember 2026): hanya pengelola sistem dan akun layanan aplikasi yang dapat membukanya. "
         "Pemegang akses berkas dapat membaca seluruh isi, termasuk laporan Satgas, sehingga daftarnya harus "
         "sesedikit mungkin dan ditinjau berkala.")
butir(d, "Pengamanan yang aktif: captcha Cloudflare Turnstile, pembatasan jumlah kiriman (20 per 10 menit), "
         "jebakan bot, penolakan isi berbahaya untuk spreadsheet, login Google untuk pengelola, dan sesi "
         "bertanda tangan. Uji keamanan terakhir: 18–19 Desember 2026.")
butir(d, "Jangan memotret layar panel untuk dibagikan, jangan meneruskan isi laporan WB ke grup percakapan, dan "
         "jangan mengunduh CSV ke perangkat pribadi tanpa kebutuhan.")
butir(d, "Pengelolaan data pribadi mengikuti UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.")
pindah_halaman(d)

# ---------------------------------------------------------------- BAB 4
H1("BAB 4  Tata Kelola")
kotak(d, "Status bagian ini", ["Isi bab ini adalah **usulan** untuk dibahas dan ditetapkan pimpinan. Angka waktu "
                              "dan nama unit bertanda kuning perlu diputuskan kampus."])
H2("4.1 Pengelola dan penanggung jawab")
tabel(d, ["Fungsi", "Usulan pemegang"], [
    ["Penanggung jawab layanan", "[[Wakil Rektor / unit yang ditunjuk]]"],
    ["Admin sistem", "[[unit TI / pengelola sistem]]"],
    ["Panel verifikator saran (≥ 3 orang)", "[[mis. unsur Penjaminan Mutu, Kemahasiswaan, BAU]]"],
    ["Panel verifikator WB (≥ 3 orang)", "[[mis. SPI, Komisi Etik]]"],
    ["Satgas PPKPT (peran satgas-ppkpt)", "[[Ketua/anggota Satgas PPKPT; bila belum terbentuk: dosen Psikologi atau "
     "konselor yang ditunjuk Rektor]]"],
    ["Pimpinan penerima tindak lanjut", "[[Rektor, Wakil Rektor, Dekan sesuai kewenangan]]"],
], [7.0, 9.5])
H2("4.2 Usulan batas waktu layanan")
tabel(d, ["Tahap", "Saran & Kritik", "Whistleblower"], [
    ["Verifikasi", "≤ 3 hari kerja", "≤ 3 hari kerja (kekerasan seksual: dibuka Satgas ≤ 1 hari kerja)"],
    ["Mulai tindak lanjut", "≤ 7 hari kerja setelah terverifikasi", "Sesuai prosedur unit berwenang"],
    ["Pembaruan status", "Setiap ada perkembangan", "Catatan publik minimal setiap 14 hari"],
    ["Rekap ke pimpinan", "Bulanan", "Bulanan (tanpa identitas)"],
], [3.8, 6.0, 6.7])
H2("4.3 Penanganan khusus")
butir(d, "**Kekerasan seksual dan perundungan**: aplikasi langsung meneruskan laporan kategori ini ke peran Satgas "
         "PPKPT, tanpa voting. Satgas menangani sesuai Permendikbudristek No. 55 Tahun 2024 tentang Pencegahan dan "
         "Penanganan Kekerasan di Lingkungan Perguruan Tinggi. Akun Satgas perlu didaftarkan sebelum layanan dibuka.")
butir(d, "**Korupsi dan gratifikasi**: diteruskan ke [[SPI / unit pengawasan internal]].")
butir(d, "**Laporan tentang verifikator atau pimpinan**: verifikator terkait abstain; bila menyangkut pimpinan "
         "penerima tindak lanjut, eskalasi ke [[pejabat satu tingkat di atasnya / Yayasan]].")
butir(d, "**Kiriman tidak pantas** (spam, iklan, kata kasar tanpa substansi): diputus Tidak layak dengan alasan singkat.")
H2("4.4 Pelaporan dan evaluasi")
butir(d, "Rekap bulanan ke pimpinan: jumlah kiriman per saluran, per unit, hasil verifikasi, dan status tindak lanjut.")
butir(d, "Ringkasan tahunan dapat diumumkan kepada sivitas sebagai bukti tindak lanjut, tanpa identitas.")
butir(d, "Usulan retensi: data dihapus atau dianonimkan [[.. tahun]] setelah kasus selesai, kecuali diperlukan "
         "untuk proses hukum.")
pindah_halaman(d)

# ---------------------------------------------------------------- Lampiran
H1("Lampiran A  Daftar Status")
tabel(d, ["Saluran", "Jenis status", "Nilai"], [
    ["Saran", "Hasil verifikasi", "Menunggu · Terverifikasi · Ditolak"],
    ["Saran", "Tindak lanjut", "Belum ditindaklanjuti · Sedang ditindaklanjuti · Selesai · Tidak dapat ditindaklanjuti"],
    ["Saran", "Kondisi (filter)", "Menunggu verifikasi · Ditolak verifikator · (status tindak lanjut)"],
    ["WB", "Hasil verifikasi", "Menunggu · Terverifikasi · Ditolak"],
    ["WB", "Status (terlihat di Lacak)", "Diterima · Sedang ditindaklanjuti · Selesai · Ditolak · Tidak relevan"],
    ["WB (kekerasan seksual)", "Penanda panel", "Ditangani Satgas PPKPT (tanpa hasil verifikasi panel)"],
], [2.5, 4.3, 9.7])

H1("Lampiran B  Panduan Singkat (dapat dicetak)")
para(d, "Suara UNIGA Malang: sampaikan saran, kritik, atau laporan pelanggaran", tebal=True, ukuran=13, warna=NAVY)
para(d, URL, tebal=True, ukuran=12)
tabel(d, ["Saran & Kritik", "Laporan Pelanggaran (Whistleblower)"], [
    [["1. Buka situs → Tulis saran", "2. Pilih peran (MASYARAKAT UMUM untuk pihak luar)",
      "3. Pilih unit yang dimaksud", "4. Pilih: dengan identitas atau anonim",
      "5. Tulis masukan (min. 10 karakter)", "6. Kirim Masukan"],
     ["1. Buka situs → Buat laporan", "2. Isi peran dan unit tempat kejadian",
      "3. Anonim (disarankan) atau sertakan identitas", "4. Pilih kategori, tulis detail (min. 30 karakter)",
      "5. Centang pernyataan → Kirim Laporan", "6. SIMPAN Case ID → pantau di menu Lacak"]],
], [8.25, 8.25], ukuran=10.5, zebra=False)
para(d, "Identitas Anda dilindungi. Alamat IP tidak disimpan bersama kiriman. Laporan palsu dapat dikenai sanksi.",
     ukuran=10)
para(d, "Bukti berkas laporan pelanggaran: kirim ke [[email resmi penerima bukti WB]] dengan menyebut Case ID.",
     ukuran=10)
para(d, "Disarankan dicetak bersama kode QR menuju situs dan ditempel di loket layanan, ruang tunggu PMB, dan papan "
        "pengumuman fakultas.", miring=True, ukuran=9, warna=ABU)

H1("Lampiran C  Kontak dan Isian Kampus")
tabel(d, ["Hal", "Isian"], [
    ["Unit pengelola layanan", "[[..]]"],
    ["Email resmi pengelola (dipakai di situs)", "[[..]] (saat ini: humas@unigamalang.ac.id)"],
    ["Email penerima bukti WB", "[[..]]"],
    ["Kontak Satgas PPKPT", "[[..]]"],
    ["Nomor SK penetapan pengelola", "[[..]]"],
    ["Pengembang / admin sistem", "[[..]]"],
], [7.0, 9.5])

out = AKAR / "Buku-Pedoman-Suara-UNIGA-Malang.docx"
d.save(out)
print(out)
