import os
from pypdf import PdfReader
from docx import Document
import sys

def read_pdf(file_path):
    try:
        reader = PdfReader(file_path)
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\n"
        return text
    except Exception as e:
        return f"Error reading PDF {file_path}: {e}"

def read_docx(file_path):
    try:
        doc = Document(file_path)
        return "\n".join([p.text for p in doc.paragraphs])
    except Exception as e:
        return f"Error reading DOCX {file_path}: {e}"

files = [
    r"System_Resources\CORE MODULES, MODULE-WISE FEATURES & DB TABLES.pdf",
    r"System_Resources\UGANDA MARKET MASTER - MARKET MANAGEMENT INFORMATION SYSTEM (MMIS).md",
    r"System_Resources\COMPONENT ARCHITECTURE OVERVIEW.pdf",
    r"System_Resources\Market level seeding_implementation_plan.md",
    r"System_Resources\Master Task List.md",
    r"README.md"
]

with open("docs_output_3.txt", "w", encoding="utf-8") as out_file:
    for f in files:
        out_file.write(f"--- START OF {f} ---\n")
        if f.endswith('.pdf'):
            out_file.write(read_pdf(f) + "\n")
        elif f.endswith('.docx'):
            out_file.write(read_docx(f) + "\n")
        elif f.endswith('.md'):
            with open(f, 'r', encoding='utf-8') as md_file:
                out_file.write(md_file.read() + "\n")
        out_file.write(f"--- END OF {f} ---\n")

