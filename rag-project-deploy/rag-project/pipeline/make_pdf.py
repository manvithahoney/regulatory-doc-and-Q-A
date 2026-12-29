"""
make_pdf.py
Renders data/fmvss301.txt into a real, paginated PDF (data/fmvss301.pdf).
Each clause (S1, S2, S5.1, S6.2(a), ...) becomes its own paragraph so that
page numbers land exactly where a citation needs to point.
"""
import re
from pathlib import Path
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "data" / "fmvss301.txt"
OUT = ROOT / "data" / "fmvss301.pdf"

CLAUSE_RE = re.compile(r"^(S\d+(?:\.\d+)?(?:\([a-z]\))?(?:\(\d+\))?(?:\([iv]+\))?)\s")

def build():
    text = SRC.read_text()
    blocks = [b.strip() for b in text.split("\n\n") if b.strip()]

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle("DocTitle", parent=styles["Title"], fontSize=14)
    header_style = ParagraphStyle("DocHeader", parent=styles["Normal"], fontSize=9, textColor="#555555")
    clause_style = ParagraphStyle(
        "Clause", parent=styles["Normal"], fontSize=10, leading=14, spaceAfter=10, alignment=4
    )

    story = []
    story.append(Paragraph("49 CFR &sect;571.301 &mdash; Standard No. 301; Fuel System Integrity", title_style))
    story.append(Paragraph(
        "Federal Motor Vehicle Safety Standards &middot; NHTSA &middot; Title 49, Subtitle B, "
        "Chapter V, Part 571, Subpart B &middot; Source: Electronic Code of Federal Regulations (public domain)",
        header_style
    ))
    story.append(Spacer(1, 0.25 * inch))

    for block in blocks:
        block = block.replace("&", "&amp;")
        story.append(Paragraph(block, clause_style))

    def footer(canvas, doc):
        canvas.saveState()
        canvas.setFont("Helvetica", 8)
        canvas.drawCentredString(letter[0] / 2, 0.5 * inch, f"Page {doc.page} — 49 CFR 571.301")
        canvas.restoreState()

    doc = SimpleDocTemplate(
        str(OUT), pagesize=letter,
        topMargin=0.9 * inch, bottomMargin=0.9 * inch,
        leftMargin=0.9 * inch, rightMargin=0.9 * inch,
    )
    doc.build(story, onFirstPage=footer, onLaterPages=footer)
    print(f"Wrote {OUT}")

if __name__ == "__main__":
    build()
