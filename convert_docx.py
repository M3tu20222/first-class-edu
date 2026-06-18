"""
DOCX to Markdown Converter
Converts Turkish curriculum plans from DOCX to Markdown format
"""

import os
import sys
import re
from pathlib import Path
from docx import Document
from docx.table import Table
from docx.text.paragraph import Paragraph

# Fix Windows console encoding
if sys.platform == 'win32':
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

BASE_DIR = Path(r"E:\MeTuProjects\ikinci-sınıf\drive-download-20260613T174007Z-3-001")
OUTPUT_DIR = Path(r"E:\MeTuProjects\ikinci-sınıf\curriculum-md")

OUTPUT_DIR.mkdir(exist_ok=True)


def extract_tables_and_text(doc: Document) -> list:
    """Extract both tables and paragraphs in document order"""
    elements = []
    i = 0
    # doc.iter_body_elements() gives us paragraphs and tables in order
    for element in doc.element.body:
        if element.tag.endswith('p'):
            # This is a paragraph
            para = doc.paragraphs[i]
            if para.text.strip():
                elements.append(('paragraph', para))
            i += 1
        elif element.tag.endswith('tbl'):
            # This is a table
            for table in doc.tables:
                if table._element == element:
                    elements.append(('table', table))
                    break
    return elements


def format_table_as_markdown(table: Table) -> str:
    """Convert a Word table to Markdown table format"""
    if not table.rows:
        return ""

    rows = []
    for row in table.rows:
        cells = []
        for cell in row.cells:
            text = cell.text.strip()
            # Clean up extra whitespace
            text = re.sub(r'\s+', ' ', text)
            cells.append(text)
        rows.append(cells)

    if not rows or not rows[0]:
        return ""

    # Find the header row (usually first row with bold text or just first row)
    header_idx = 0
    for i, row in enumerate(rows):
        if any(cell for cell in row if cell):  # First non-empty row
            header_idx = i
            break

    # Build markdown table
    md_lines = []

    # Header
    md_lines.append("| " + " | ".join(rows[header_idx]) + " |")
    md_lines.append("|" + "|".join(["---"] * len(rows[header_idx])) + "|")

    # Data rows
    for row in rows[header_idx+1:]:
        md_lines.append("| " + " | ".join(row) + " |")

    return "\n".join(md_lines)


def convert_docx_to_md(docx_path: Path) -> str:
    """Convert a single DOCX file to Markdown"""
    doc = Document(docx_path)

    md_content = []

    # Document title (from filename)
    title = docx_path.stem.replace(" (2025-2026)", "")
    md_content.append(f"# {title}\n")

    # Process elements in order
    elements = extract_tables_and_text(doc)

    current_section = ""

    for elem_type, element in elements:
        if elem_type == 'paragraph':
            text = element.text.strip()
            if not text:
                continue

            # Check if it's a heading (bold text or numbered/lettered list)
            if element.runs and element.runs[0].bold:
                # It's likely a heading
                level = 1 if text.startswith(("I.", "II.", "III.", "IV.", "V.")) else 2
                md_content.append(f"\n{'#' * (level + 1)} {text}\n")
            elif re.match(r'^[A-Z][a-z]+\s+\d+', text):
                # Looks like a week/section header
                md_content.append(f"\n## {text}\n")
            else:
                md_content.append(f"{text}\n")

        elif elem_type == 'table':
            table_md = format_table_as_markdown(element)
            if table_md:
                md_content.append(f"\n{table_md}\n")

    return "\n".join(md_content)


def main():
    """Convert all DOCX files in the drive-download folder"""
    docx_files = sorted(BASE_DIR.glob("*.docx"))

    print(f"Found {len(docx_files)} DOCX files to convert:")
    for f in docx_files:
        print(f"  - {f.name}")

    for docx_file in docx_files:
        print(f"\nConverting {docx_file.name}...")
        try:
            md_content = convert_docx_to_md(docx_file)

            # Output filename
            output_name = docx_file.stem.replace(" (2025-2026)", "").lower()
            output_name = re.sub(r'[^\w\s-]', '', output_name)
            output_name = output_name.replace(' ', '-')

            output_path = OUTPUT_DIR / f"{output_name}.md"

            with open(output_path, 'w', encoding='utf-8') as f:
                f.write(md_content)

            print(f"  ✓ Saved to {output_path.name}")
        except Exception as e:
            print(f"  ✗ Error: {e}")

    print(f"\n✓ All files converted to {OUTPUT_DIR}")


if __name__ == "__main__":
    main()
