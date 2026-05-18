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
    r"System_Resources\USER MANAGEMENT & AUTH MODULE.pdf",
    r"System_Resources\CORE MODULES, MODULE-WISE FEATURES & DB TABLES.pdf",
    r"System_Resources\MME_Executive_Summary.docx",
    r"System_Resources\SYSTEM ARCHITECTURE & COMPLETE SPECIFICATION.pdf"
]

with open("docs_output.txt", "w", encoding="utf-8") as out_file:
    for f in files:
        out_file.write(f"--- START OF {f} ---\n")
        if f.endswith('.pdf'):
            out_file.write(read_pdf(f) + "\n")
        elif f.endswith('.docx'):
            out_file.write(read_docx(f) + "\n")
        out_file.write(f"--- END OF {f} ---\n")

