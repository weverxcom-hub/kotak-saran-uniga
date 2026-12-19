"""Gaya & fungsi bantu bersama untuk dokumen Word Suara UNIGA Malang.

Dipakai oleh pedoman.py dan sop.py. Jalankan dengan venv yang punya
python-docx + pillow (di wvxserver: ~/.local/share/dosen-tools/venv).
"""
from pathlib import Path

from docx import Document
from docx.enum.section import WD_ORIENT
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_COLOR_INDEX
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

AKAR = Path(__file__).resolve().parent.parent
GAMBAR = AKAR / "gambar"
LOGO = Path(__file__).resolve().parent / "logo.png"

NAVY = RGBColor(0x1F, 0x2A, 0x5C)
EMAS = RGBColor(0xA6, 0x7C, 0x00)
ABU = RGBColor(0x55, 0x5B, 0x66)
FONT = "Arial"


def dokumen(landscape: bool = False) -> Document:
    d = Document()
    s = d.sections[0]
    s.page_height, s.page_width = Cm(29.7), Cm(21.0)
    if landscape:
        s.orientation = WD_ORIENT.LANDSCAPE
        s.page_width, s.page_height = Cm(29.7), Cm(21.0)
    s.left_margin = s.right_margin = Cm(2.2)
    s.top_margin = s.bottom_margin = Cm(2.0)

    st = d.styles
    normal = st["Normal"]
    normal.font.name = FONT
    normal.font.size = Pt(11)
    normal.element.rPr.rFonts.set(qn("w:eastAsia"), FONT)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.15
    for nama, ukuran, warna, sebelum, sesudah in [
        ("Title", 26, NAVY, 0, 6),
        ("Heading 1", 16, NAVY, 18, 8),
        ("Heading 2", 13, NAVY, 14, 6),
        ("Heading 3", 11.5, NAVY, 10, 4),
    ]:
        h = st[nama]
        h.font.name = FONT
        h.font.size = Pt(ukuran)
        h.font.bold = True
        h.font.color.rgb = warna
        h.element.rPr.rFonts.set(qn("w:eastAsia"), FONT)
        h.element.rPr.rFonts.set(qn("w:ascii"), FONT)
        h.element.rPr.rFonts.set(qn("w:hAnsi"), FONT)
        for a in ("w:asciiTheme", "w:hAnsiTheme", "w:eastAsiaTheme", "w:cstheme"):
            if h.element.rPr.rFonts.get(qn(a)) is not None:
                del h.element.rPr.rFonts.attrib[qn(a)]
        pf = h.paragraph_format
        pf.space_before = Pt(sebelum)
        pf.space_after = Pt(sesudah)
        pf.keep_with_next = True
    for nama in ("List Bullet", "List Bullet 2"):
        st[nama].font.name = FONT
        st[nama].font.size = Pt(11)
        st[nama].paragraph_format.space_after = Pt(3)
    return d


def _field(run, instr: str):
    """Field Word standar: begin / instrText / separate / hasil / end di run terpisah."""
    import copy
    p = run._r.getparent()
    rpr = run._r.rPr
    def r_baru(*anak):
        r = OxmlElement("w:r")
        if rpr is not None:
            r.append(copy.deepcopy(rpr))
        for a in anak:
            r.append(a)
        return r
    a = OxmlElement("w:fldChar"); a.set(qn("w:fldCharType"), "begin")
    b = OxmlElement("w:instrText"); b.set(qn("xml:space"), "preserve"); b.text = f" {instr} "
    c = OxmlElement("w:fldChar"); c.set(qn("w:fldCharType"), "separate")
    t = OxmlElement("w:t"); t.text = "1"
    e = OxmlElement("w:fldChar"); e.set(qn("w:fldCharType"), "end")
    idx = list(p).index(run._r)
    for k, el in enumerate((a, b, c, t, e)):
        p.insert(idx + 1 + k, r_baru(el))
    p.remove(run._r)


def kepala_kaki(d: Document, judul: str):
    for s in d.sections:
        s.different_first_page_header_footer = True
        hp = s.header.paragraphs[0]
        hp.text = ""
        r = hp.add_run(judul); r.font.size = Pt(8.5); r.font.color.rgb = ABU
        hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        fp = s.footer.paragraphs[0]
        fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = fp.add_run("Halaman "); r.font.size = Pt(9); r.font.color.rgb = ABU
        r2 = fp.add_run(); r2.font.size = Pt(9); r2.font.color.rgb = ABU
        _field(r2, "PAGE")


def para(d, teks: str = "", *, tebal=False, miring=False, ukuran=None, warna=None,
         rata=None, sesudah=None, sebelum=None, gaya=None):
    p = d.add_paragraph(style=gaya) if gaya else d.add_paragraph()
    if teks:
        isi(p, teks, tebal=tebal, miring=miring, ukuran=ukuran, warna=warna)
    if rata == "tengah":
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    elif rata == "kanan":
        p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    elif rata == "rata":
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    if sesudah is not None:
        p.paragraph_format.space_after = Pt(sesudah)
    if sebelum is not None:
        p.paragraph_format.space_before = Pt(sebelum)
    return p


def isi(p, teks: str, *, tebal=False, miring=False, ukuran=None, warna=None):
    """Teks dengan markah sederhana: **tebal** dan [[isian]] (disorot kuning)."""
    import re
    for bag in re.split(r"(\*\*.+?\*\*|\[\[.+?\]\])", teks):
        if not bag:
            continue
        if bag.startswith("**"):
            r = p.add_run(bag[2:-2]); r.bold = True
        elif bag.startswith("[["):
            r = p.add_run("[" + bag[2:-2] + "]"); r.font.highlight_color = WD_COLOR_INDEX.YELLOW
        else:
            r = p.add_run(bag); r.bold = tebal
        r.italic = miring or r.italic
        if ukuran:
            r.font.size = Pt(ukuran)
        if warna:
            r.font.color.rgb = warna
    return p


def butir(d, teks: str, level: int = 1):
    p = d.add_paragraph(style="List Bullet" if level == 1 else "List Bullet 2")
    isi(p, teks)
    return p


def langkah(d, no, teks: str):
    p = d.add_paragraph()
    p.paragraph_format.left_indent = Cm(0.9)
    p.paragraph_format.first_line_indent = Cm(-0.9)
    p.paragraph_format.space_after = Pt(4)
    r = p.add_run(f"{no}.\t"); r.bold = True; r.font.color.rgb = NAVY
    p.paragraph_format.tab_stops.add_tab_stop(Cm(0.9))
    isi(p, teks)
    return p


def shading(cell, warna_hex: str):
    tcPr = cell._tc.get_or_add_tcPr()
    sh = OxmlElement("w:shd")
    sh.set(qn("w:val"), "clear"); sh.set(qn("w:color"), "auto"); sh.set(qn("w:fill"), warna_hex)
    tcPr.append(sh)


def lebar_kolom(tabel, lebar_cm):
    tabel.autofit = False
    tblPr = tabel._tbl.tblPr
    for lama in tblPr.findall(qn("w:tblW")):
        tblPr.remove(lama)
    tw = OxmlElement("w:tblW"); tw.set(qn("w:w"), str(int(sum(lebar_cm) * 567))); tw.set(qn("w:type"), "dxa")
    tblPr.append(tw)
    lay = OxmlElement("w:tblLayout"); lay.set(qn("w:type"), "fixed"); tblPr.append(lay)
    for i, w in enumerate(lebar_cm):
        tabel.columns[i].width = Cm(w)
    for baris in tabel.rows:
        for i, w in enumerate(lebar_cm):
            baris.cells[i].width = Cm(w)


def ulang_judul(baris):
    trPr = baris._tr.get_or_add_trPr()
    el = OxmlElement("w:tblHeader"); el.set(qn("w:val"), "true")
    trPr.append(el)


def jangan_pecah(baris):
    trPr = baris._tr.get_or_add_trPr()
    el = OxmlElement("w:cantSplit"); el.set(qn("w:val"), "true")
    trPr.append(el)


def tabel(d, judul_kolom, baris_data, lebar_cm, *, ukuran=9.5, warna_judul="1F2A5C", zebra=True):
    t = d.add_table(rows=1, cols=len(judul_kolom))
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, j in enumerate(judul_kolom):
        c = t.rows[0].cells[i]
        c.text = ""
        r = c.paragraphs[0].add_run(j); r.bold = True; r.font.size = Pt(ukuran); r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
        shading(c, warna_judul)
        c.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
    ulang_judul(t.rows[0])
    for n, br in enumerate(baris_data):
        row = t.add_row()
        jangan_pecah(row)
        for i, v in enumerate(br):
            c = row.cells[i]
            c.text = ""
            bagian = v if isinstance(v, list) else [v]
            for k, tks in enumerate(bagian):
                p = c.paragraphs[0] if k == 0 else c.add_paragraph()
                p.paragraph_format.space_after = Pt(1)
                isi(p, str(tks), ukuran=ukuran)
            if zebra and n % 2 == 1:
                shading(c, "F3F4F8")
    lebar_kolom(t, lebar_cm)
    d.add_paragraph().paragraph_format.space_after = Pt(2)
    return t


_no_gambar = {"n": 0}


def gambar(d, nama: str, keterangan: str, lebar_cm: float = 15.5, bab: str = ""):
    _no_gambar["n"] += 1
    p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.keep_with_next = True
    p.paragraph_format.space_after = Pt(2)
    p.add_run().add_picture(str(GAMBAR / nama), width=Cm(lebar_cm))
    k = d.add_paragraph(); k.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = k.add_run(f"Gambar {bab}{_no_gambar['n']}. {keterangan}"); r.italic = True; r.font.size = Pt(9); r.font.color.rgb = ABU
    k.paragraph_format.space_after = Pt(10)


def gambar_berdampingan(d, kiri, kanan, lebar_cm: float = 7.2, bab: str = ""):
    """kiri/kanan = (nama_file, keterangan)."""
    t = d.add_table(rows=2, cols=2)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, (nama, ket) in enumerate((kiri, kanan)):
        if not nama:
            continue
        _no_gambar["n"] += 1
        c = t.rows[0].cells[i]; c.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.TOP
        p = c.paragraphs[0]; p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.add_run().add_picture(str(GAMBAR / nama), width=Cm(lebar_cm))
        k = t.rows[1].cells[i].paragraphs[0]; k.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = k.add_run(f"Gambar {bab}{_no_gambar['n']}. {ket}"); r.italic = True; r.font.size = Pt(9); r.font.color.rgb = ABU
    jangan_pecah(t.rows[0])
    lebar_kolom(t, [8.3, 8.3])
    d.add_paragraph().paragraph_format.space_after = Pt(4)


def kotak(d, judul: str, baris: list[str], warna="FFF7E0", garis="A67C00", lebar=16.4):
    """Kotak catatan/peringatan satu sel."""
    t = d.add_table(rows=1, cols=1)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    c = t.rows[0].cells[0]
    shading(c, warna)
    tcPr = c._tc.get_or_add_tcPr()
    b = OxmlElement("w:tcBorders")
    for sisi in ("top", "left", "bottom", "right"):
        e = OxmlElement(f"w:{sisi}")
        e.set(qn("w:val"), "single"); e.set(qn("w:sz"), "12" if sisi == "left" else "4"); e.set(qn("w:color"), garis)
        b.append(e)
    tcPr.append(b)
    p = c.paragraphs[0]
    r = p.add_run(judul); r.bold = True; r.font.size = Pt(10); r.font.color.rgb = NAVY
    for teks in baris:
        q = c.add_paragraph(); q.paragraph_format.space_after = Pt(2)
        isi(q, teks, ukuran=10)
    # Kotak tidak boleh terbelah ke halaman berikutnya.
    t.rows[0]._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))
    lebar_kolom(t, [lebar])
    d.add_paragraph().paragraph_format.space_after = Pt(2)


def pindah_halaman(d):
    d.add_paragraph().add_run().add_break(WD_BREAK.PAGE)
