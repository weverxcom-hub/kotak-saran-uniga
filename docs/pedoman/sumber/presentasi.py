"""Presentasi pimpinan: Suara UNIGA Malang (pptx 16:9, python-pptx).

Jalankan:  ~/.local/share/dosen-tools/venv/bin/python docs/pedoman/sumber/presentasi.py
Hasil:     docs/pedoman/Presentasi-Pimpinan-Suara-UNIGA-Malang.pptx
"""
from pathlib import Path

from PIL import Image
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Emu, Inches, Pt

SUMBER = Path(__file__).resolve().parent
AKAR = SUMBER.parent
GB = AKAR / "gambar"

NAVY = RGBColor(0x1F, 0x2A, 0x5C)
NAVY2 = RGBColor(0x2E, 0x3B, 0x73)
EMAS = RGBColor(0xC8, 0x9B, 0x1E)
EMAS_TUA = RGBColor(0x8A, 0x67, 0x00)
ES = RGBColor(0xE8, 0xEB, 0xF5)
PUTIH = RGBColor(0xFF, 0xFF, 0xFF)
TEKS = RGBColor(0x1E, 0x23, 0x30)
ABU = RGBColor(0x5B, 0x61, 0x6E)
MERAH = RGBColor(0xB4, 0x23, 0x18)
JUDUL_F, BADAN_F = "Cambria", "Calibri"

prs = Presentation()
prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
KOSONG = prs.slide_layouts[6]
W = 13.333


def latar(s, warna):
    f = s.background.fill
    f.solid(); f.fore_color.rgb = warna


def kotak(s, x, y, w, h, warna, bentuk=MSO_SHAPE.ROUNDED_RECTANGLE, nama=None, garis=None):
    sh = s.shapes.add_shape(bentuk, Inches(x), Inches(y), Inches(w), Inches(h))
    sh.fill.solid(); sh.fill.fore_color.rgb = warna
    if garis:
        sh.line.color.rgb = garis; sh.line.width = Pt(1)
    else:
        sh.line.fill.background()
    sh.shadow.inherit = False
    if bentuk == MSO_SHAPE.ROUNDED_RECTANGLE:
        sh.adjustments[0] = 0.08
    if nama:
        sh.name = nama
    return sh


def teks(s, x, y, w, h, isi, ukuran=16, tebal=False, warna=TEKS, font=BADAN_F, rata=PP_ALIGN.LEFT,
         tengah_v=False, miring=False, spasi=4):
    """isi: str, atau list baris; baris = str atau list (teks, opsi) untuk run campuran."""
    tb = s.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame; tf.word_wrap = True
    tf.margin_left = tf.margin_right = Inches(0.05); tf.margin_top = tf.margin_bottom = Inches(0.03)
    if tengah_v:
        tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    baris = isi if isinstance(isi, list) else [isi]
    for i, b in enumerate(baris):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = rata; p.space_after = Pt(spasi)
        runs = b if isinstance(b, list) else [(b, {})]
        for t, o in runs:
            r = p.add_run(); r.text = t
            f = r.font
            f.name = o.get("font", font); f.size = Pt(o.get("ukuran", ukuran))
            f.bold = o.get("tebal", tebal); f.italic = o.get("miring", miring)
            f.color.rgb = o.get("warna", warna)
    return tb


def gambar(s, nama, x, y, w=None, h=None, bingkai=True):
    path = GB / nama if not Path(nama).is_absolute() else Path(nama)
    iw, ih = Image.open(path).size
    if w and not h:
        h = w * ih / iw
    elif h and not w:
        w = h * iw / ih
    if bingkai:
        b = kotak(s, x - 0.06, y - 0.06, w + 0.12, h + 0.12, PUTIH, garis=RGBColor(0xD5, 0xD9, 0xE4))
        b.adjustments[0] = 0.03
    s.shapes.add_picture(str(path), Inches(x), Inches(y), Inches(w), Inches(h))
    return w, h


def judul(s, t, sub=None):
    teks(s, 0.6, 0.42, 12.1, 0.8, t, ukuran=32, tebal=True, warna=NAVY, font=JUDUL_F)
    if sub:
        teks(s, 0.6, 1.17, 12.1, 0.45, sub, ukuran=16, warna=ABU)


def kaki(s, no, gelap=False):
    w = PUTIH if gelap else ABU
    teks(s, 0.6, 7.0, 8, 0.3, "Suara UNIGA Malang · suara.unigamalang.ac.id", ukuran=10, warna=w)
    teks(s, 11.9, 7.0, 0.85, 0.3, str(no), ukuran=10, warna=w, rata=PP_ALIGN.RIGHT)


def lencana(s, x, y, isi, d=0.55, warna=EMAS, warna_teks=NAVY, ukuran=16):
    c = kotak(s, x, y, d, d, warna, bentuk=MSO_SHAPE.OVAL)
    tf = c.text_frame; tf.margin_left = tf.margin_right = 0
    p = tf.paragraphs[0]; p.alignment = PP_ALIGN.CENTER
    r = p.add_run(); r.text = isi; r.font.size = Pt(ukuran); r.font.bold = True
    r.font.color.rgb = warna_teks; r.font.name = BADAN_F
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    return c


def slide(gelap=False):
    s = prs.slides.add_slide(KOSONG)
    latar(s, NAVY if gelap else PUTIH)
    return s


no = 0

# 1 ------------------------------------------------------------- Judul
s = slide(True); no += 1
s.shapes.add_picture(str(SUMBER / "logo.png"), Inches(0.8), Inches(0.75), Inches(1.25))
teks(s, 0.8, 2.35, 7.6, 0.4, "LAPORAN KESIAPAN LAYANAN · DESEMBER 2026", ukuran=14, tebal=True, warna=EMAS)
teks(s, 0.8, 2.8, 7.8, 1.2, "Suara UNIGA Malang", ukuran=48, tebal=True, warna=PUTIH, font=JUDUL_F)
teks(s, 0.8, 3.85, 7.4, 1.0, "Kotak Saran & Kritik dan Saluran Pelaporan Pelanggaran (Whistleblower) "
     "Universitas Gajayana Malang", ukuran=20, warna=RGBColor(0xCA, 0xD3, 0xEE))
teks(s, 0.8, 5.6, 7.4, 0.4, "Disampaikan kepada Pimpinan Universitas", ukuran=14, warna=PUTIH)
gambar(s, "p01-beranda.png", 9.55, 0.7, h=6.1)
s.notes_slide.notes_text_frame.text = (
    "Tujuan paparan: melaporkan bahwa layanan Suara UNIGA Malang siap diuji coba, menjelaskan cara kerjanya, "
    "dan meminta beberapa keputusan pimpinan agar layanan berjalan resmi.")

# 2 ------------------------------------------------------------- Ringkasan
s = slide(); no += 1
judul(s, "Siap uji coba; tata kelola perlu ditetapkan")
kartu = [
    ("1", "Siap uji coba", "Formulir saran dan whistleblower berjalan di situs resmi, dapat diisi "
     "dari HP tanpa akun; pengelola resmi belum ditunjuk."),
    ("2", "Terbuka untuk publik", "Sejak Desember 2026 calon mahasiswa, orang tua/wali, alumni, mitra, "
     "dan warga dapat mengirim."),
    ("3", "Sudah diuji", "Uji fungsi dan keamanan 18–19 Desember 2026; pustaka aplikasi diperbarui "
     "ke versi terbaru."),
    ("4", "Perlu keputusan", "SK pengelola, panel verifikator, akun Satgas PPKPT, pengesahan SOP, dan "
     "email resmi penerima bukti."),
]
for i, (n, j, d) in enumerate(kartu):
    x = 0.6 + i * 3.08
    kotak(s, x, 1.95, 2.85, 4.4, ES if n != "4" else RGBColor(0xFB, 0xF1, 0xD6))
    lencana(s, x + 0.3, 2.25, n)
    teks(s, x + 0.3, 3.05, 2.35, 0.9, j, ukuran=22, tebal=True, warna=NAVY, font=JUDUL_F)
    teks(s, x + 0.3, 3.95, 2.35, 2.3, d, ukuran=16)
kaki(s, no)
s.notes_slide.notes_text_frame.text = (
    "Empat pesan utama. Poin 4 adalah inti permintaan kepada pimpinan dan dibahas di slide terakhir.")

# 3 ------------------------------------------------------------- Dua saluran
s = slide(); no += 1
judul(s, "Dua saluran dengan tujuan berbeda", "Satu alamat, dua pintu: perbaikan layanan dan dugaan pelanggaran")
gambar(s, "p02-beranda-saluran.png", 0.75, 1.9, h=4.85)
kol = [
    ("Saran & Kritik", ["Layanan akademik, administrasi, sarana prasarana",
                        "Boleh dengan identitas atau anonim",
                        "Diverifikasi panel, lalu ditindaklanjuti pimpinan/unit"]),
    ("Whistleblower", ["Korupsi, kekerasan/pelecehan seksual, kecurangan akademik, konflik kepentingan, "
                       "pelanggaran tata tertib",
                       "Anonim secara bawaan; pelapor mendapat Case ID",
                       "Status dapat dipantau pelapor di halaman Lacak"]),
]
for i, (j, isi) in enumerate(kol):
    x = 4.15 + i * 4.45
    kotak(s, x, 1.9, 4.2, 4.85, ES)
    teks(s, x + 0.3, 2.1, 3.7, 0.6, j, ukuran=22, tebal=True, warna=NAVY, font=JUDUL_F)
    for k, b in enumerate(isi):
        lencana(s, x + 0.3, 2.9 + k * 1.25, str(k + 1), d=0.4, ukuran=12)
        teks(s, x + 0.85, 2.85 + k * 1.25, 3.15, 1.2, b, ukuran=15)
kaki(s, no)

# 4 ------------------------------------------------------------- Pengirim
s = slide(); no += 1
judul(s, "Kini siapa pun dapat menyampaikan suara",
      "Sebelumnya pilihan peran hanya untuk sivitas, sehingga calon mahasiswa dan orang tua tidak dapat mengisi")
peran = [("DOSEN", "Dosen tetap & tidak tetap"), ("MAHASISWA", "S1, S2, S3"),
         ("TENDIK", "Tenaga kependidikan & staf"),
         ("MASYARAKAT UMUM", "Calon mahasiswa, orang tua/wali, alumni, mitra, warga"),
         ("Lainnya", "Pengirim menuliskan perannya")]
for i, (p, d) in enumerate(peran):
    y = 1.95 + i * 0.95
    baru = p == "MASYARAKAT UMUM"
    kotak(s, 0.6, y, 6.6, 0.8, RGBColor(0xFB, 0xF1, 0xD6) if baru else ES)
    teks(s, 0.85, y + 0.08, 2.6, 0.65, p, ukuran=16, tebal=True, warna=NAVY, tengah_v=True)
    teks(s, 3.35, y + 0.08, 3.0, 0.65, d, ukuran=14, tengah_v=True)
    if baru:
        lencana(s, 6.45, y + 0.1, "BARU", d=0.6, warna=EMAS_TUA, warna_teks=PUTIH, ukuran=9)
teks(s, 0.6, 6.7, 6.6, 0.35, "Nomor induk tidak diminta dan tidak disimpan untuk masyarakat umum.",
     ukuran=12, miring=True, warna=ABU)
gambar(s, "s02-saran-peran.png", 8.0, 1.95, h=4.75)
kaki(s, no)
s.notes_slide.notes_text_frame.text = (
    "Pilihan dijaga tetap lima agar tidak membingungkan. Pihak luar diarahkan memilih unit yang dimaksud, "
    "atau REKTORAT & UNIT PUSAT bila ragu.")

# 5 ------------------------------------------------------------- Cara mengirim
s = slide(); no += 1
judul(s, "Mengirim saran: empat langkah, sekitar 5 menit")
langkah = [("s02-saran-peran.png", "Pilih peran"), ("s04-saran-privasi.png", "Pilih identitas atau anonim"),
           ("s05-saran-isi.png", "Tulis masukan"), ("s07-saran-sukses.png", "Kirim, selesai")]
for i, (g, t) in enumerate(langkah):
    x = 0.6 + i * 3.1
    lencana(s, x, 1.55, str(i + 1))
    teks(s, x + 0.65, 1.55, 2.3, 0.55, t, ukuran=16, tebal=True, warna=NAVY, tengah_v=True)
    iw, ih = Image.open(GB / g).size
    h = min(4.0, 2.75 * ih / iw)
    gambar(s, g, x + 0.05, 2.35, h=h)
teks(s, 0.6, 6.55, 12, 0.4, "Captcha dan batas 20 kiriman per 10 menit mencegah spam tanpa meminta pengirim membuat akun.",
     ukuran=13, miring=True, warna=ABU)
kaki(s, no)

# 6 ------------------------------------------------------------- WB
s = slide(); no += 1
judul(s, "Pelapor terlindungi dan tetap dapat memantau")
gambar(s, "w06-wb-caseid.png", 0.75, 1.55, h=5.2)
gambar(s, "l01-lacak.png", 3.85, 1.55, h=5.2)
poin = [("Anonim secara bawaan", "Nama tidak diminta; alamat IP tidak disimpan bersama laporan."),
        ("Case ID", "Kode unik seperti WB-20261219-7KQ4M2XP, ditampilkan sekali setelah laporan terkirim."),
        ("Lacak", "Pelapor melihat status dan catatan publik, tanpa isi laporan dan identitas."),
        ("Pimpinan", "Melihat laporan terverifikasi tanpa identitas pelapor.")]
for i, (j, d) in enumerate(poin):
    y = 1.6 + i * 1.3
    lencana(s, 6.4, y, str(i + 1))
    teks(s, 7.1, y - 0.05, 5.6, 0.45, j, ukuran=18, tebal=True, warna=NAVY)
    teks(s, 7.1, y + 0.4, 5.6, 0.8, d, ukuran=15)
kaki(s, no)

# 7 ------------------------------------------------------------- Alur penanganan
s = slide(); no += 1
judul(s, "Setiap kiriman diperiksa panel lebih dulu",
      "Mengurangi kiriman tidak pantas di meja pimpinan tanpa menghilangkan jejaknya")
tahap = [("Kiriman masuk", "Tersimpan otomatis; pengelola diberi notifikasi"),
         ("Verifikasi panel", "≥ 3 verifikator: Layak / Tidak layak / Abstain; mayoritas memutus"),
         ("Tindak lanjut", "Pimpinan menetapkan unit dan mencatat status"),
         ("Selesai & rekap", "Status akhir; rekap bulanan ke pimpinan")]
for i, (j, d) in enumerate(tahap):
    x = 0.6 + i * 3.15
    kotak(s, x, 2.2, 2.75, 2.7, NAVY if i in (1, 2) else ES)
    gelap = i in (1, 2)
    lencana(s, x + 0.25, 2.45, str(i + 1), warna=EMAS if gelap else NAVY, warna_teks=NAVY if gelap else PUTIH)
    teks(s, x + 0.25, 3.15, 2.3, 0.55, j, ukuran=19, tebal=True, warna=PUTIH if gelap else NAVY, font=JUDUL_F)
    teks(s, x + 0.25, 3.75, 2.3, 1.1, d, ukuran=14, warna=PUTIH if gelap else TEKS)
    if i < 3:
        a = kotak(s, x + 2.8, 3.35, 0.3, 0.4, EMAS, bentuk=MSO_SHAPE.RIGHT_ARROW)
kotak(s, 0.6, 5.3, 12.1, 1.35, RGBColor(0xFB, 0xF1, 0xD6))
teks(s, 0.85, 5.4, 11.6, 1.2, [
    [("Kiriman yang ditolak tidak hilang: ", {"tebal": True, "warna": NAVY}),
     ("pimpinan tetap melihat jumlah dan alasan penolakannya, sehingga kerja panel dapat diawasi.", {})],
    [("Verifikator yang berkonflik kepentingan wajib Abstain; ", {"tebal": True, "warna": NAVY}),
     ("laporan kekerasan seksual langsung dan hanya ke Satgas PPKPT, tanpa voting.", {})]], ukuran=15, tengah_v=True)
kaki(s, no)

# 8 ------------------------------------------------------------- Peran & tampilan pimpinan
s = slide(); no += 1
judul(s, "Akses dibagi per peran")
peran = [("Admin", "Semua fitur, kelola pengguna dan daftar unit"),
         ("Verifikator saran", "Menilai kelayakan masukan"),
         ("Verifikator WB", "Menilai laporan pelanggaran, melihat identitas pelapor"),
         ("Pimpinan", "Hanya yang terverifikasi; mengisi tindak lanjut"),
         ("Satgas PPKPT", "Satu-satunya pembuka laporan kekerasan seksual")]
for i, (p, d) in enumerate(peran):
    y = 1.55 + i * 0.98
    kotak(s, 0.6, y, 5.3, 0.88, ES if i < 4 else RGBColor(0xFB, 0xF1, 0xD6))
    teks(s, 0.85, y + 0.06, 4.9, 0.4, p, ukuran=16, tebal=True, warna=NAVY)
    teks(s, 0.85, y + 0.44, 4.9, 0.42, d, ukuran=13)
teks(s, 0.6, 6.5, 5.3, 0.4, "Masuk hanya dengan akun Google yang didaftarkan admin.", ukuran=13, miring=True, warna=ABU)
gambar(s, "a06-pimpinan-potong.png", 6.45, 1.6, w=6.25)
teks(s, 6.45, 5.55, 6.25, 0.4, "Tampilan rekap dari sisi pimpinan (contoh data)", ukuran=12, miring=True, warna=ABU)
kaki(s, no)

# 9 ------------------------------------------------------------- Keamanan
s = slide(); no += 1
judul(s, "Keamanan sudah diuji dan diperbarui")
angka = [("89", "uji otomatis lulus"), ("10", "pemeriksaan keamanan di situs produksi lulus"),
         ("0", "kerentanan pustaka yang diketahui (npm audit, 19-12-2026)")]
for i, (a, d) in enumerate(angka):
    x = 0.6 + i * 2.55
    kotak(s, x, 1.65, 2.35, 2.55, NAVY)
    teks(s, x + 0.2, 1.8, 1.95, 1.1, a, ukuran=54, tebal=True, warna=EMAS, font=JUDUL_F)
    teks(s, x + 0.2, 2.9, 1.95, 1.25, d, ukuran=14, warna=PUTIH)
langkah = ["Captcha Cloudflare dan pembatasan jumlah kiriman",
           "Isi berbahaya untuk spreadsheet dinetralkan",
           "Login pengelola dengan Google, sesi bertanda tangan",
           "Kerangka aplikasi diperbarui ke Next.js 16"]
for i, t in enumerate(langkah):
    y = 4.5 + i * 0.52
    lencana(s, 0.6, y + 0.04, "✓", d=0.36, warna=EMAS, ukuran=12)
    teks(s, 1.1, y, 6.6, 0.45, t, ukuran=15)
kotak(s, 8.4, 1.65, 4.3, 4.85, RGBColor(0xFB, 0xF1, 0xD6))
teks(s, 8.65, 1.85, 3.8, 0.5, "Masih terbuka", ukuran=20, tebal=True, warna=NAVY, font=JUDUL_F)
teks(s, 8.65, 2.45, 3.85, 4.0, [
    "Akun verifikator, pimpinan, dan Satgas PPKPT belum didaftarkan di panel.",
    "Kebijakan retensi data dan cadangan berkala belum ditetapkan.",
    "Email penerima bukti WB masih humas@: sebaiknya email khusus SPI/Komisi Etik.",
], ukuran=15, spasi=10)
kaki(s, no)
s.notes_slide.notes_text_frame.text = (
    "Angka 89 = jumlah uji otomatis (vitest) setelah fitur Satgas PPKPT, 19-12-2026. Angka lain berasal dari laporan uji 18-19 Desember 2026 (docs/uji-2026-12-18-pengirim-umum.xlsx dan "
    "scripts/uji-keamanan.mjs). Belum ada data jumlah kiriman yang disajikan di sini.")

# 10 ------------------------------------------------------------- Keputusan
s = slide(); no += 1
judul(s, "Lima keputusan yang dimohonkan kepada pimpinan")
kep = [("SK pengelola", "Menetapkan unit pengelola dan admin sistem"),
       ("Panel verifikator", "3 orang untuk saran, 3 untuk WB (SPI/Komisi Etik), dan akun Satgas PPKPT"),
       ("Pengesahan SOP", "SOP-01 Saran & Kritik dan SOP-02 Whistleblower, termasuk batas waktu"),
       ("Email bukti WB", "Alamat resmi khusus penerima bukti, menggantikan humas@"),
       ("Sosialisasi", "QR di loket layanan, ruang PMB, papan fakultas, dan web kampus")]
for i, (j, d) in enumerate(kep):
    y = 1.55 + i * 1.05
    lencana(s, 0.6, y + 0.12, str(i + 1), d=0.6, ukuran=18)
    teks(s, 1.4, y + 0.02, 3.2, 0.85, j, ukuran=20, tebal=True, warna=NAVY, font=JUDUL_F, tengah_v=True)
    teks(s, 4.6, y + 0.02, 5.2, 0.85, d, ukuran=15, tengah_v=True)
kotak(s, 10.25, 1.55, 2.45, 5.1, ES)
teks(s, 10.45, 1.7, 2.1, 0.8, "Dokumen pendukung", ukuran=16, tebal=True, warna=NAVY)
teks(s, 10.45, 2.45, 2.1, 4.1, ["Buku Pedoman Penggunaan v1.1", "SOP-01 & SOP-02 (draf)",
                                "Laporan uji Desember 2026"], ukuran=14, spasi=12)
kaki(s, no)

# 11 ------------------------------------------------------------- Langkah 30 hari
s = slide(); no += 1
judul(s, "Rencana 30 hari setelah keputusan")
minggu = [("Minggu 1", ["SK pengelola terbit", "Akun verifikator, pimpinan & Satgas didaftarkan"]),
          ("Minggu 2", ["Pelatihan singkat panel (1 jam)", "Uji coba internal: kirim, verifikasi, tindak lanjut"]),
          ("Minggu 3", ["SOP disahkan", "QR dan poster dipasang; tautan di web kampus"]),
          ("Minggu 4", ["Rekap pertama ke pimpinan", "Evaluasi batas waktu dan perbaikan"])]
kotak(s, 0.6, 3.05, 12.1, 0.08, NAVY, bentuk=MSO_SHAPE.RECTANGLE)
for i, (m, isi) in enumerate(minggu):
    x = 0.6 + i * 3.1
    lencana(s, x + 1.1, 2.78, str(i + 1), d=0.62)
    teks(s, x, 1.85, 2.85, 0.5, m, ukuran=20, tebal=True, warna=NAVY, font=JUDUL_F, rata=PP_ALIGN.CENTER)
    kotak(s, x, 3.75, 2.85, 2.6, ES)
    teks(s, x + 0.2, 3.9, 2.45, 2.4, isi, ukuran=15, spasi=12)
kaki(s, no)

# 12 ------------------------------------------------------------- Penutup
s = slide(True); no += 1
teks(s, 0.8, 1.6, 7.5, 1.0, "Terima kasih", ukuran=48, tebal=True, warna=PUTIH, font=JUDUL_F)
teks(s, 0.8, 2.75, 7.4, 1.2, "Suara yang didengar dan ditindaklanjuti membangun kepercayaan "
     "mahasiswa, orang tua, dan masyarakat kepada UNIGA Malang.", ukuran=20, warna=RGBColor(0xCA, 0xD3, 0xEE))
teks(s, 0.8, 4.4, 7.4, 0.5, "suara.unigamalang.ac.id", ukuran=26, tebal=True, warna=EMAS)
teks(s, 0.8, 5.05, 7.4, 0.5, "Pertanyaan dan diskusi", ukuran=16, warna=PUTIH)
kotak(s, 9.0, 1.6, 3.4, 3.4, PUTIH)
s.shapes.add_picture(str(SUMBER / "qr-suara.png"), Inches(9.15), Inches(1.75), Inches(3.1), Inches(3.1))
teks(s, 9.0, 5.15, 3.4, 0.4, "Pindai untuk membuka situs", ukuran=13, warna=PUTIH, rata=PP_ALIGN.CENTER)

out = AKAR / "Presentasi-Pimpinan-Suara-UNIGA-Malang.pptx"
prs.save(out)
print(out, no, "slide")
