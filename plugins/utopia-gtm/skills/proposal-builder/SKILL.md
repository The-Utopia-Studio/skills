---
name: proposal-builder
description: "Use when the user asks to create, draft, or build a partnership proposal, collaboration proposal, JV proposal, service proposal, licensing proposal, or any business proposal between two or more parties. Also triggers on 'write a proposal', 'proposal from this MOU', 'turn this into a proposal'. Extracts context from uploaded documents (MOUs, term sheets, meeting notes, pitch decks) and guides through a structured confirmation flow. Do NOT use for pitch decks (use pitch-deck) or investment memos (use investment-memo)."
---

# Proposal Builder

Build partnership proposals by extracting context from uploaded documents (MOUs, term sheets, LOIs, NDAs, meeting notes, pitch decks, prior proposals) and guiding the user through a structured confirmation flow before generating the final document.

## Trigger

Use when the user asks to create, draft, or build a proposal, partnership proposal, collaboration proposal, JV proposal, service proposal, licensing proposal, or any business proposal between two or more parties. Also triggers on: "write a proposal", "draft a proposal", "proposal from this MOU", "turn this into a proposal", "build a partnership deck".

## Workflow

Follow these phases in order. Do not skip phases. Each phase completes before moving to the next.

---

### Phase 1: Document Scan and Extraction

Read every uploaded document the user provides (PDFs, DOCX, images, text files). Extract and organize the following into a structured summary presented back to the user:

**Party Information**
- Full legal names of all parties
- Domains, URLs, or identifiers mentioned
- Key contacts or signatories named
- Each party's core business, sector, and geography

**Relationship Context**
- Nature of the relationship (new partnership, renewal, expansion, JV, licensing, reseller, co-development, investment)
- Any prior agreements referenced (NDAs, LOIs, MOUs, prior proposals)
- Existing obligations or commitments between parties

**Commercial Terms Found**
- Revenue models mentioned (revenue share, fixed fees, management fees, licensing, subscription, milestone payments)
- Specific percentages, amounts, or ranges
- Payment terms or schedules
- Exclusivity or territory terms

**Strategic Alignment**
- Shared goals, visions, or national/industry priorities referenced
- Target markets, customers, or sectors
- Technology, product, or capability overlaps
- Joint initiatives or programs described

**Operational Details**
- Infrastructure, hosting, or resource commitments
- Talent, training, or capacity building elements
- Timeline references or milestones
- IP ownership or licensing terms

**Next Steps or Actions**
- Any next steps, deliverables, or follow-on agreements mentioned

Present this extraction to the user as a clean summary with clear labels. Flag anything ambiguous or missing with a note like: "[Not found in documents, will ask in Phase 2]"

---

### Phase 2: Clarifying Questions

Based on gaps from Phase 1 and the proposal type detected, ask the user targeted questions. Group questions logically and present them all at once (do not drip-feed one at a time). Use the AskUserQuestion tool where choices are clear; use plain text questions for open-ended items.

**Always ask:**
- Proposal type confirmation (Partnership, Joint Venture, Service/Consulting, Licensing/Reseller, Investment, Co-Development, or Other)
- Desired tone (formal/legal, professional/conversational, executive summary style)
- Target audience (board-level, operational leads, technical team, external partner's leadership)
- Whether the proposal should include indicative financial terms or leave them for later negotiation
- Any specific sections or topics the user wants included or excluded

**Ask if missing from documents:**
- Revenue or pricing model details
- Duration or term of the partnership
- Exclusivity or geographic scope
- IP ownership and licensing approach
- Governance structure (steering committee, reporting cadence)
- Confidentiality requirements
- Termination or exit provisions
- Whether next steps should be prescriptive or exploratory

Accept whatever level of detail the user provides. If they skip a question, note it and proceed without blocking.

---

### Phase 3: Proposal Structure Preview and Suggestions

Based on the extracted data and user answers, present the proposed structure as a numbered outline. Also present a "Suggested Additions" section with clauses or sections that are common for this proposal type but were not found in the source documents.

**Structure the outline using this adaptive framework:**

For **Partnership Proposals**:
1. Header (parties, date, document type)
2. Executive Context (one paragraph framing the partnership opportunity)
3. Numbered Partnership Pillars (each with title, description, commercial model, and relevant entities)
4. Revenue/Commercial Framework
5. Next Steps

For **Joint Venture Proposals**:
1. Header
2. JV Rationale
3. Scope and Objectives
4. Governance Structure
5. Capital and Resource Contributions
6. Revenue Distribution
7. IP and Technology
8. Term and Exit
9. Next Steps

For **Service/Consulting Proposals**:
1. Header
2. Executive Summary
3. Scope of Work
4. Deliverables and Timeline
5. Team and Resources
6. Pricing and Payment Terms
7. Terms and Conditions
8. Next Steps

For **Licensing/Reseller Proposals**:
1. Header
2. Product/Technology Overview
3. Licensing Model
4. Territory and Exclusivity
5. Pricing and Revenue Share
6. Support and SLAs
7. Term and Renewal
8. Next Steps

For **Investment Proposals**:
1. Header
2. Investment Thesis
3. Opportunity Overview
4. Terms and Structure
5. Use of Funds
6. Return Model
7. Governance and Reporting
8. Next Steps

For **Co-Development Proposals**:
1. Header
2. Opportunity and Market Context
3. Joint Development Scope
4. Resource and IP Contributions
5. Commercialization Model
6. Timeline and Milestones
7. Governance
8. Next Steps

**Suggested Additions** should include items like:
- Confidentiality clause (if no NDA referenced)
- Force majeure provision
- Dispute resolution mechanism
- Non-solicitation of employees
- Data protection and compliance requirements (GDPR, local regulations)
- Insurance or liability provisions
- Anti-corruption and sanctions compliance
- Regulatory approvals needed
- Change management process
- Performance metrics or KPIs
- Review and renewal mechanism
- PR and communications protocol
- Subcontracting restrictions

Present each suggestion with a one-line explanation of why it may be relevant. Let the user accept, reject, or modify each one. The user can also add their own sections.

---

### Phase 4: Proposal Generation

Once the user confirms the structure, generate the full proposal document.

**Formatting rules:**
- Use the Artifact tool to publish the proposal as a well-designed HTML page
- Clean, professional layout with both parties' names in the header
- Numbered sections with underlined titles matching the confirmed structure
- Bullet points for lists of entities, examples, or options
- Indicative language for uncommitted terms ("would explore", "the parties could", "to be agreed upon")
- Include a footer with both parties' domains/identifiers
- Date the document

**Writing style:**
- Match the tone the user selected in Phase 2
- Default to professional but accessible (not heavy legalese unless requested)
- Each section should open with the strategic rationale, then describe the mechanism, then note any commercial terms
- Use "the parties" or both party names rather than "we/you"
- Keep language forward-looking and collaborative
- Reference specific entities, companies, programs, or initiatives by name where the source documents provide them

**Content rules:**
- Include all sections from the confirmed structure
- Include accepted suggestions from Phase 3
- Flag any section where the user provided minimal input with a bracketed placeholder: [To be discussed and agreed between the parties]
- Revenue figures should use ranges or "indicative" framing unless the user specified exact numbers
- Next Steps should always be the final section with actionable bullet points

After generating, ask the user if they want any revisions before finalizing. Offer to export as a downloadable file if requested.

---

## Important Notes

- This skill works with any combination of uploaded documents. Even a single email thread or set of meeting notes can be enough to start.
- If no documents are uploaded, skip Phase 1 and begin at Phase 2 with a broader set of questions.
- The skill should feel like a guided conversation, not a rigid form. Adapt to what the user provides.
- Never fabricate company names, financial figures, or legal terms that were not in the source material or provided by the user.
- When in doubt about a detail, use placeholder language rather than inventing specifics.
