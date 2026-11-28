import os
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

def set_cell_background(cell, fill_hex):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), fill_hex)
    tcPr.append(shd)

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement('w:tcMar')
    for m, val in [('w:top', top), ('w:bottom', bottom), ('w:left', left), ('w:right', right)]:
        node = OxmlElement(m)
        node.set(qn('w:w'), str(val))
        node.set(qn('w:type'), 'dxa')
        tcMar.append(node)
    tcPr.append(tcMar)

def create_report():
    doc = Document()

    # Set Margins (1 inch all around)
    for section in doc.sections:
        section.top_margin = Inches(1.0)
        section.bottom_margin = Inches(1.0)
        section.left_margin = Inches(1.0)
        section.right_margin = Inches(1.0)

    # Styles
    navy = RGBColor(16, 44, 87)
    slate = RGBColor(71, 85, 105)
    charcoal = RGBColor(30, 41, 59)
    green = RGBColor(22, 101, 52)

    # ----------------------------------------------------
    # COVER PAGE
    # ----------------------------------------------------
    p_uni = doc.add_paragraph()
    p_uni.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_uni = p_uni.add_run("SALIM HABIB UNIVERSITY (SHU)")
    r_uni.font.name = "Arial"
    r_uni.font.size = Pt(20)
    r_uni.font.bold = True
    r_uni.font.color.rgb = navy

    p_dept = doc.add_paragraph()
    p_dept.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_dept = p_dept.add_run("Department of Computer Science\nFaculty of Information Technology")
    r_dept.font.name = "Arial"
    r_dept.font.size = Pt(12)
    r_dept.font.color.rgb = slate

    # Logo Placeholder Box
    doc.add_paragraph()
    table_logo = doc.add_table(rows=1, cols=1)
    table_logo.alignment = WD_TABLE_ALIGNMENT.CENTER
    c_logo = table_logo.cell(0, 0)
    c_logo.width = Inches(3.2)
    set_cell_background(c_logo, "F1F5F9")
    set_cell_margins(c_logo, top=260, bottom=260, left=200, right=200)
    p_box = c_logo.paragraphs[0]
    p_box.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_box1 = p_box.add_run("[ INSERT SALIM HABIB UNIVERSITY LOGO HERE ]\n")
    r_box1.font.name = "Arial"
    r_box1.font.size = Pt(10)
    r_box1.font.bold = True
    r_box1.font.color.rgb = slate
    r_box2 = p_box.add_run("(Right-click box -> Add Image or Replace with official SHU Crest)")
    r_box2.font.name = "Arial"
    r_box2.font.size = Pt(8.5)
    r_box2.font.italic = True
    r_box2.font.color.rgb = slate

    doc.add_paragraph()

    # Course / Title
    p_course = doc.add_paragraph()
    p_course.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_course = p_course.add_run("OBJECT-ORIENTED PROGRAMMING (CS-201)\nSEMESTER FINAL PROJECT REPORT")
    r_course.font.name = "Arial"
    r_course.font.size = Pt(13)
    r_course.font.bold = True
    r_course.font.color.rgb = slate

    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_title = p_title.add_run("LOST & FOUND CAMPUS HUB")
    r_title.font.name = "Arial"
    r_title.font.size = Pt(24)
    r_title.font.bold = True
    r_title.font.color.rgb = navy

    p_sub = doc.add_paragraph()
    p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_sub = p_sub.add_run("An Automated Campus Item Recovery & Matching System Developed in C++")
    r_sub.font.name = "Arial"
    r_sub.font.size = Pt(11)
    r_sub.font.italic = True
    r_sub.font.color.rgb = charcoal

    p_space = doc.add_paragraph()
    p_space.paragraph_format.space_after = Pt(20)

    # Details Table (Students + Teacher)
    meta_table = doc.add_table(rows=1, cols=2)
    meta_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    meta_table.autofit = False

    cell_left = meta_table.cell(0, 0)
    cell_right = meta_table.cell(0, 1)
    cell_left.width = Inches(3.2)
    cell_right.width = Inches(3.2)
    set_cell_background(cell_left, "F8FAFC")
    set_cell_background(cell_right, "F8FAFC")
    set_cell_margins(cell_left, top=140, bottom=140, left=180, right=180)
    set_cell_margins(cell_right, top=140, bottom=140, left=180, right=180)

    p_subm = cell_left.paragraphs[0]
    r_subm_h = p_subm.add_run("SUBMITTED BY:\n")
    r_subm_h.font.name = "Arial"
    r_subm_h.font.bold = True
    r_subm_h.font.size = Pt(10)
    r_subm_h.font.color.rgb = navy

    students_info = [
        "1. [Student Name 1]\n   ID: [SHU-XXXX-XXXX]\n",
        "2. [Student Name 2]\n   ID: [SHU-XXXX-XXXX]\n",
        "3. [Student Name 3]\n   ID: [SHU-XXXX-XXXX]"
    ]
    for s in students_info:
        r_s = p_subm.add_run(s + "\n")
        r_s.font.name = "Arial"
        r_s.font.size = Pt(9.5)
        r_s.font.color.rgb = charcoal

    p_teach = cell_right.paragraphs[0]
    r_teach_h = p_teach.add_run("SUBMITTED TO:\n")
    r_teach_h.font.name = "Arial"
    r_teach_h.font.bold = True
    r_teach_h.font.size = Pt(10)
    r_teach_h.font.color.rgb = navy

    teach_info = (
        "Course Instructor:\n"
        "[Teacher / Instructor Name]\n"
        "Department of Computer Science\n"
        "Salim Habib University\n\n"
        "Academic Session: 2026\n"
        "Submission Date: November 2026"
    )
    r_ti = p_teach.add_run(teach_info)
    r_ti.font.name = "Arial"
    r_ti.font.size = Pt(9.5)
    r_ti.font.color.rgb = charcoal

    # Page Break after Cover
    doc.add_page_break()

    # Helper function for Headings
    def add_custom_heading(text, level=1):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(14)
        p.paragraph_format.space_after = Pt(6)
        r = p.add_run(text)
        r.font.name = "Arial"
        r.font.bold = True
        if level == 1:
            r.font.size = Pt(16)
            r.font.color.rgb = navy
        elif level == 2:
            r.font.size = Pt(13)
            r.font.color.rgb = slate
        elif level == 3:
            r.font.size = Pt(11)
            r.font.color.rgb = charcoal
        return p

    def add_body_p(text, bold_prefix=""):
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(6)
        p.paragraph_format.line_spacing = 1.15
        if bold_prefix:
            rb = p.add_run(bold_prefix)
            rb.font.name = "Calibri"
            rb.font.size = Pt(11)
            rb.font.bold = True
            rb.font.color.rgb = charcoal
        r = p.add_run(text)
        r.font.name = "Calibri"
        r.font.size = Pt(11)
        r.font.color.rgb = charcoal
        return p

    def add_callout(text, title="NOTE"):
        tbl = doc.add_table(rows=1, cols=1)
        tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
        cell = tbl.cell(0, 0)
        cell.width = Inches(6.5)
        set_cell_background(cell, "F8FAFC")
        set_cell_margins(cell, top=100, bottom=100, left=150, right=150)
        p = cell.paragraphs[0]
        r1 = p.add_run(f"[{title}] ")
        r1.font.bold = True
        r1.font.size = Pt(10)
        r1.font.color.rgb = navy
        r2 = p.add_run(text)
        r2.font.size = Pt(10)
        r2.font.color.rgb = charcoal
        p_sp = doc.add_paragraph()
        p_sp.paragraph_format.space_after = Pt(4)

    # ----------------------------------------------------
    # TABLE OF CONTENTS / EXECUTIVE SUMMARY
    # ----------------------------------------------------
    add_custom_heading("Executive Summary", level=1)
    add_body_p(
        "The 'Lost & Found Campus Hub' is an Object-Oriented university system developed in C++ to address the recurring "
        "problem of misplaced personal belongings across Salim Habib University campus. The system allows students and faculty "
        "to report lost or found items, while providing administrative oversight and an intelligent dual-tier matching engine. "
        "Built strictly around core Object-Oriented Programming (OOP) paradigms, the system demonstrates the practical "
        "application of classes, encapsulation, inheritance, polymorphism, abstract base classes, STL vectors, and file persistence. "
        "The project is structured with 100% computational logic residing in C++, complemented by an automated static visualization "
        "bridge for browser-based reporting."
    )

    # ----------------------------------------------------
    # CHAPTER 1: PROBLEM STATEMENT & MOTIVATION
    # ----------------------------------------------------
    add_custom_heading("1. Problem Statement & Motivation", level=1)
    add_body_p(
        "In university environments such as Salim Habib University (SHU), hundreds of students and staff members move across "
        "diverse facilities daily—including lecture halls, computing labs, cafeterias, the central library, and sports grounds. "
        "Items such as student ID cards, smartphones, usb drives, backpacks, calculators, and notebooks are frequently misplaced.",
        bold_prefix="Background: "
    )
    add_body_p(
        "1. Decentralized Information: Lost notices are casually posted on unofficial WhatsApp groups or physical noticeboards where they are quickly buried.\n"
        "2. Manual Retrieval Burden: Found items deposited at admin offices often sit unclaimed indefinitely due to lack of an automated matching mechanism.\n"
        "3. Lack of Systematic Classification: No categorization exists regarding item type, timestamp, or campus location, preventing fast cross-referencing.",
        bold_prefix="Existing Flaws: "
    )
    add_body_p(
        "The 'Lost & Found Campus Hub' solves these bottlenecks by introducing a centralized, algorithmic repository where items "
        "are entered with structured attributes (category, location, date, contact info). The built-in matching engine automatically "
        "pairs reported lost belongings with newly discovered items and notifies administrators of potential matches.",
        bold_prefix="Proposed Solution: "
    )

    # ----------------------------------------------------
    # CHAPTER 2: OBJECT-ORIENTED PROGRAMMING (OOP) CONCEPTS
    # ----------------------------------------------------
    add_custom_heading("2. Object-Oriented Programming (OOP) Concepts Employed", level=1)
    add_body_p(
        "The project was intentionally designed as an academic benchmark to showcase all fundamental and intermediate concepts of "
        "Object-Oriented Programming in C++. The implementation maps to the syllabus requirements as follows:"
    )

    oop_table = doc.add_table(rows=1, cols=3)
    oop_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    hdr = oop_table.rows[0].cells
    hdr[0].text = "OOP Concept"
    hdr[1].text = "Implementation in System"
    hdr[2].text = "Code Location / Details"
    for i in range(3):
        set_cell_background(hdr[i], "1E293B")
        hdr[i].paragraphs[0].runs[0].font.color.rgb = RGBColor(255, 255, 255)
        hdr[i].paragraphs[0].runs[0].font.bold = True
        hdr[i].paragraphs[0].runs[0].font.size = Pt(10)

    rows_data = [
        ("Classes & Objects", "Base class Item, derived classes LostItem and FoundItem, and controller class LostFoundSystem.", "main.cpp"),
        ("Abstraction", "Item defines pure virtual methods getType() and getStatusText(), making it an abstract base class that cannot be instantiated directly.", "Item base class definition"),
        ("Encapsulation", "Sensitive attributes (id, category, location, isRecovered, isReturned) are protected/private with explicit public accessors (getId(), getCategory()) and mutators.", "All item classes"),
        ("Inheritance", "LostItem and FoundItem inherit all common attributes and base behaviors from Item via public inheritance (class LostItem : public Item).", "LostItem & FoundItem"),
        ("Polymorphism", "Virtual destructor and overridden virtual functions (getType(), getStatusText(), display()) evaluated dynamically.", "virtual display() override"),
        ("Parameterized Constructors", "Explicit initialization lists for base and derived classes passing values safely up the inheritance hierarchy via Item(id, ...).", "Item & derived constructors"),
        ("STL Data Management", "Dynamic collections managed using std::vector<LostItem> and std::vector<FoundItem>, eliminating raw array limits and memory leaks.", "LostFoundSystem vectors"),
        ("Algorithmic Sorting", "Custom lambda comparator passed to std::sort to group Strong matches ahead of Possible matches.", "findMatches() method"),
        ("Data Persistence", "File stream I/O (ifstream / ofstream) reading and writing delimited records to data.txt across program sessions.", "saveToFile(), loadFromFile()")
    ]

    for concept, impl, loc in rows_data:
        row = oop_table.add_row().cells
        row[0].text = concept
        row[1].text = impl
        row[2].text = loc
        for j in range(3):
            set_cell_margins(row[j], top=70, bottom=70, left=100, right=100)
            p = row[j].paragraphs[0]
            if len(p.runs) > 0:
                p.runs[0].font.size = Pt(9)
                p.runs[0].font.name = "Calibri"

    p_sp2 = doc.add_paragraph()
    p_sp2.paragraph_format.space_after = Pt(8)

    # ----------------------------------------------------
    # CHAPTER 3: CLASS DESIGN & ARCHITECTURE
    # ----------------------------------------------------
    add_custom_heading("3. Class Hierarchy & Architectural Design", level=1)
    add_body_p(
        "The project follows a clean model-controller architectural separation entirely realized in standard C++:"
    )

    add_custom_heading("3.1 Base Class: Item (Abstract)", level=2)
    add_body_p(
        "Serves as the generalized ancestor for any campus property record. Encapsulates common identifiers: id, category, location, date, "
        "description, reporterName, and contact. Declares pure virtual methods: virtual string getType() const = 0; and virtual string getStatusText() const = 0;."
    )

    add_custom_heading("3.2 Derived Class: LostItem", level=2)
    add_body_p(
        "Inherits from Item. Adds private attribute bool isRecovered. Overrides getType() to return 'LOST' and getStatusText() to reflect recovery state."
    )

    add_custom_heading("3.3 Derived Class: FoundItem", level=2)
    add_body_p(
        "Inherits from Item. Adds private attributes bool isHandedToAdmin and bool isReturned. Overrides getType() to return 'FOUND' and provides fine-grained custody state tracking."
    )

    add_custom_heading("3.4 Controller Class: LostFoundSystem", level=2)
    add_body_p(
        "Acts as the central engine managing the system lifecycle. Maintains std::vector<LostItem> and std::vector<FoundItem>, generates auto-incrementing unique IDs, executes the matching algorithm, controls file persistence, and updates the output presentation bridge."
    )

    # ----------------------------------------------------
    # CHAPTER 4: UNIQUE MATCHING ALGORITHM
    # ----------------------------------------------------
    add_custom_heading("4. The Unique Matching Engine", level=1)
    add_body_p(
        "The standout functional contribution of this semester project is its intelligent pairing logic implemented in LostFoundSystem::findMatches(). "
        "Instead of forcing manual search through raw logs, the engine cross-evaluates active records using normalized, case-insensitive string parsing:"
    )

    add_body_p(
        "1. Strong Match (Verified Match): Occurs when both Item Category (e.g., 'wallet') AND Campus Location (e.g., 'library') match identically between an unrecovered LostItem and an unreturned FoundItem.\n"
        "2. Possible Match (Tentative Match): Occurs when the Item Category matches, but the reported location differs (accounting for items that may have been carried or relocated by other students across campus).\n"
        "3. Priority Sorting: All identified match instances are assembled into MatchResult structures and passed through std::sort with a custom lambda expression, ensuring Strong matches appear first.",
        bold_prefix="Dual-Tier Criteria: "
    )

    add_body_p(
        "When an administrator marks a FoundItem as returned to its rightful owner (Option 6), the system queries the active database and automatically transitions the corresponding LostItem state to 'RECOVERED'. This ensures database consistency without redundant manual operations.",
        bold_prefix="Automated State Reconciliation: "
    )

    # ----------------------------------------------------
    # CHAPTER 5: PRESENTATION LAYER (BRIEF FOR TEACHER)
    # ----------------------------------------------------
    add_custom_heading("5. Visual Presentation Layer (File-Based Bridge)", level=1)
    add_body_p(
        "To provide a modern, student-friendly presentation without introducing unnecessary web server complexities, the system utilizes a simple static file generation technique. "
        "All computational logic, record filtering, and matching algorithms execute 100% inside C++. Once processing is complete, the C++ controller outputs a serialized data file ('data.js') and invokes the operating system's default browser shell (via system(\"start frontend\\\\index.html\")). "
        "A lightweight HTML/CSS layout reads this generated data to present the results cleanly in tabular cards and match comparison rows. This architecture maintains strict adherence to pure C++ backend processing while offering an intuitive visual interface.",
        bold_prefix="Architectural Note: "
    )
    add_callout(
        "The system does not require any web server, socket connections, external networking libraries, or third-party frameworks. "
        "All data validation, algorithmic sorting, and state mutation are executed solely within the compiled C++ binary.",
        title="VIVA HIGHLIGHT"
    )

    # ----------------------------------------------------
    # CHAPTER 6: FILE STORAGE & PERSISTENCE
    # ----------------------------------------------------
    add_custom_heading("6. Data Storage & System Persistence", level=1)
    add_body_p(
        "The system persists all item records in a flat delimited format within 'data.txt' using standard C++ file streams (std::ifstream / std::ofstream).",
        bold_prefix="Storage Architecture: "
    )
    add_body_p(
        "LOST|id|category|location|date|description|reporterName|contact|isRecovered\n"
        "FOUND|id|category|location|date|description|reporterName|contact|isHandedToAdmin|isReturned",
        bold_prefix="Delimited Schema: "
    )
    add_body_p(
        "Upon program boot, loadFromFile() parses existing records, restores item vectors, and calculates the next available ID sequence. On program termination (Option 0), saveToFile() flushes all active records back to disk.",
        bold_prefix="Boot & Exit Flow: "
    )

    # ----------------------------------------------------
    # CHAPTER 7: EXECUTION GUIDE & MENU SPECIFICATION
    # ----------------------------------------------------
    add_custom_heading("7. Execution Guide & Terminal Menu", level=1)
    add_body_p(
        "The application is compiled using the provided 'run.bat' batch script or standard GCC / MinGW toolchain with C++17 support:\n\n"
        "   g++ -std=c++17 -Wall -o LostFoundHub.exe main.cpp\n"
        "   LostFoundHub.exe\n",
        bold_prefix="Compilation Command: "
    )

    add_body_p(
        "+--------------------------------------+\n"
        "|     Lost & Found Campus Hub          |\n"
        "|     University C++ OOP Project       |\n"
        "+--------------------------------------+\n"
        "|  1.  Report Lost Item                |\n"
        "|  2.  Report Found Item               |\n"
        "|  3.  View Matches          [browser] |\n"
        "|  4.  View Lost Items       [browser] |\n"
        "|  5.  View Found Items      [browser] |\n"
        "|  6.  Mark Item as Returned           |\n"
        "|  7.  Admin Dashboard       [browser] |\n"
        "|  0.  Save & Exit                     |\n"
        "+--------------------------------------+",
        bold_prefix="Console Interface: "
    )

    # ----------------------------------------------------
    # CHAPTER 8: CONCLUSION
    # ----------------------------------------------------
    add_custom_heading("8. Conclusion & Learning Outcomes", level=1)
    add_body_p(
        "The 'Lost & Found Campus Hub' project successfully delivers a practical, real-world utility tailored to the needs of Salim Habib University students and campus administration. "
        "By structuring the problem through Object-Oriented principles, the team achieved complete modularity, clean code encapsulation, and resilient file persistence. "
        "The project demonstrates mastery of abstract classes, dynamic dispatch through polymorphism, safe memory and collection management with C++ STL, and clean algorithmic problem-solving."
    )

    # Save Document
    doc_path = r"d:\LostFoundHub\Lost_and_Found_Campus_Hub_Project_Report.docx"
    doc.save(doc_path)
    print(f"Report generated successfully at: {doc_path}")

if __name__ == "__main__":
    create_report()
