---
name: mou
description: "Use when the user asks to create, draft, or generate an MOU, memorandum of understanding, or partnership agreement. Also triggers on 'make an MOU from this proposal/deck/document.' Extracts party details, project scope, and terms from uploaded documents (proposals, pitch decks, meeting notes, term sheets) or direct answers. Outputs a published Artifact (interactive HTML), DOCX, and PDF. Do NOT use for NDAs (use draft-nda), binding contracts, or investment term sheets."
---

# MOU Generation Skill

Generate professional Memorandums of Understanding (MOUs) from contextual input such as proposals, pitch decks, meeting notes, or direct user answers. Default output is a published Artifact (interactive HTML page), plus DOCX and PDF file downloads.

## Trigger

Use when the user asks to create, draft, or generate an MOU, memorandum of understanding, or partnership agreement. Also when they say "make an MOU from this proposal/deck/document."

## Information Gathering

Before generating, collect the required details. The user may provide a source document (proposal, pitch deck, meeting notes, term sheet) or answer directly. Extract or ask for every field below.

### Required Fields

1. **Party A (First Party)**
   - Legal entity name (e.g. "Meeza QSTP-LLC (Public)")
   - Entity type (e.g. limited liability company, corporation, partnership)
   - Registration/incorporation details (jurisdiction, registration number)
   - Registered office address
   - P.O. Box
   - Fax number (if applicable)
   - Signatory name
   - Signatory title

2. **Party B (Second Party)**
   - Legal entity name
   - Entity type
   - Registration/incorporation details (jurisdiction, registration number)
   - Registered office address
   - P.O. Box
   - Fax number (if applicable)
   - Signatory name
   - Signatory title

3. **Project / Purpose**
   - Short name or title of the collaboration/project
   - Description of what the parties aim to accomplish together
   - Specific areas of interest or cooperation

4. **Recitals**
   - Party A's relevant expertise or background
   - Party B's relevant expertise or background
   - Why the parties want to collaborate

5. **Roles and Responsibilities**
   - Party A's obligations and contributions
   - Party B's obligations and contributions
   - Any shared responsibilities

6. **Term and Termination**
   - Effective date (or "date of signing")
   - Initial term duration (e.g. 12 months, 24 months)
   - Termination notice period in calendar days (e.g. 30, 60, 90)

7. **Governing Law**
   - Jurisdiction whose laws govern the MOU (e.g. "the State of Qatar")

8. **Dispute Resolution**
   - Method: negotiation, mediation, arbitration, or courts
   - Arbitration body or court jurisdiction if applicable

### Optional Fields

- Confidentiality survival period (default: 3 years)
- Whether costs are borne separately or shared (default: each party bears its own)
- Specific data protection laws to reference
- Any special clauses the user wants added

### Extracting from Source Documents

When the user provides a proposal, pitch deck, or similar document:

1. Read the document thoroughly
2. Extract party names, descriptions, project scope, roles, and any terms mentioned
3. Present the extracted information to the user for confirmation
4. Ask only for missing required fields
5. Proceed once confirmed

## MOU Document Structure

Generate the MOU with these sections in order. Use formal legal language consistent with international commercial MOUs.

### Cover Page
- Title: "MEMORANDUM OF UNDERSTANDING"
- "BETWEEN" [Party A full legal name]
- "AND" [Party B full legal name]

### Preamble
- Full legal identification of both parties with registration details and addresses
- Date of execution

### Recitals
- WHEREAS clauses establishing each party's background and the purpose of collaboration

### Numbered Articles

1. **Integral Part** - Recitals form an integral and interpretative part of the MOU
2. **Purpose** - The purpose is to set forth terms governing discussions about the Project
3. **The Project** - Description of the contemplated cooperation and areas of interest
4. **Roles and Responsibilities** - Each party's specific obligations
5. **Confidentiality and Data Protection**
   - Obligations to treat disclosed information as confidential
   - Restrictions on use, disclosure, copying
   - Return/destruction of confidential information on request
   - Survival period after termination
   - Definition of "Confidential Information"
   - Compliance with applicable data protection laws
6. **Non-Binding Effect** - The MOU outlines discussion terms, does not compel either party to finalize agreements
7. **Limitation of Liability**
   - Remedies limited to direct costs
   - No liability for consequential, indirect, or punitive damages
   - Exceptions: death/injury from negligence, fraud, gross negligence, wilful misconduct, breach of confidentiality
   - Good faith dispute resolution
8. **Proprietary Rights**
   - Each party retains pre-existing IP
   - No license to other party's IP unless agreed
   - No infringement of third-party IP
   - Materials remain supplier's property
9. **Notices** - Written notice requirements and deemed receipt rules
10. **Costs** - Each party bears its own costs unless otherwise agreed
11. **Term and Termination**
    - Commencement and expiry dates
    - Right to terminate with notice period
    - Automatic termination on definitive agreement
    - Immediate termination for material breach or insolvency
    - Survival of IP and confidentiality obligations
    - Return of property on termination
12. **Miscellaneous**
    - Assignment restrictions
    - No partnership/joint venture/agency relationship
    - Entire agreement clause
    - Amendment requirements (written, signed by both)
    - Waiver provisions
    - Severability
    - Good faith negotiations
    - Headings for reference only
    - Extended meanings (singular/plural, gender)
    - Cooperation and professional image
    - Authority and corporate power
13. **Compliance with Laws** - Both parties comply with all applicable laws
14. **Governing Law and Dispute Resolution** - Jurisdiction and resolution method
15. **Counterparts and Signatures** - Execution in counterparts, facsimile/email validity

### Signature Block
- Two-column table: Party A on left, Party B on right
- Fields: "By:", "Name:", "Title:" for each

## Output Generation

The default output is a published Artifact. DOCX and PDF are always generated alongside it.

### Step 1: Publish as Artifact (Default)

Build the MOU as a styled HTML page and publish it using the Artifact tool. The artifact should:
- Include a cover section with party names, project title, and date
- Render the full MOU body with proper legal formatting and hierarchy
- Support light and dark themes
- Use Playfair Display for headings and Inter for body text
- Highlight placeholder fields (dates, names to fill in) with a dashed accent style
- Include the signature block as a two-column table

Load the `artifact-design` skill before writing the HTML.

### Step 2: Generate DOCX

Run the generation script:

```bash
node skills/founder-productivity/mou/generate-mou.mjs <json-data-file> <output-name>
```

Where `<json-data-file>` is a temporary JSON file you write with all the collected fields, and `<output-name>` is the base filename (without extension).

The script produces `<output-name>.docx` in the project root.

### Step 3: Generate PDF

After producing the DOCX, convert it to PDF:

```bash
node skills/founder-productivity/mou/convert-to-pdf.mjs <output-name>.docx <output-name>.pdf
```

### Step 4: Deliver

- The Artifact is published first (this is the primary deliverable)
- Send DOCX and PDF files to the user via SendUserFile
- Summarize what was generated and any fields that used defaults
- Offer to adjust any sections

## Formatting Standards

- Page size: A4 (210mm x 297mm)
- Margins: 1 inch all sides, 1.38 inch top
- Font: Times New Roman or similar serif for body, 11pt
- Headings: Bold, 12pt
- Cover page title: Bold, 16pt, centered
- Line spacing: 1.15
- Numbered articles use "1.", "1.1", "1.1.1" hierarchy
- Signature block in a borderless table

## Example Usage

User: "Create an MOU between Acme Corp and Beta LLC for a joint AI research project"

Assistant flow:
1. Note the parties and project topic
2. Ask for missing required fields (registration details, addresses, signatories, term, governing law)
3. Once all fields are collected, write the JSON data file
4. Run the generation script for DOCX
5. Run the PDF conversion
6. Present both files to the user
