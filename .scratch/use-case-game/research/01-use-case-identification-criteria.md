# 01 — Use Case Identification Criteria (rubric / answer-key research)

Research date: 2026-12-09. Purpose: ground the rubric and answer-key logic for a classroom game in which first-year Computer Engineering students build complete use case diagrams (actors, use cases, «include»/«extend»/generalization) from a scenario.

## สรุปภาษาไทย (Thai summary)

- **ข้อผิดพลาดที่พบบ่อยที่สุดของมือใหม่** คือตั้ง use case ที่ "ระดับต่ำเกินไป" เช่น ขั้นตอนย่อย (Validate card, Save to DB) หรือการกดปุ่ม/หน้าจอ (Click "Submit") Cockburn บอกว่าความผิดพลาดหลัก 3 อย่างคือ ประโยคไม่มีประธาน, ใส่รายละเอียด UI, และ goal level ต่ำเกินไป Larman ก็ระบุตรงกันว่า "too low a level" เป็นความผิดพลาดที่พบบ่อย
- **งานวิจัยเชิงประจักษ์** (Bolloju & Leung 2006, 14 โครงงานนักศึกษา, 380 ข้อผิดพลาด): use case diagram/description เป็นงานที่ยากที่สุดในบรรดา UML artifacts ข้อผิดพลาดที่พบบ่อย ได้แก่ ความสัมพันธ์ระหว่าง use case ผิด (64% ของโครงงาน ส่วนใหญ่เกี่ยวกับ «extend»), ใส่งาน manual (ทำนอกระบบ) เป็น use case (57%), ใส่รายละเอียด UI (64%)
- **ทดสอบ "ระดับที่ถูกต้อง" (user goal / sea level)**: (1) ทำเสร็จในครั้งเดียวราว 2–20 นาที (coffee-break test), (2) ถ้าบอกหัวหน้าว่า "วันนี้ทำสิ่งนี้ไป 20 ครั้ง" หัวหน้าจะพอใจไหม (boss test) — "Log in 20 ครั้ง" ไม่ผ่าน, (3) ผู้ใช้ "ได้ผลลัพธ์ที่มีคุณค่า" และข้อมูลอยู่ในสถานะสมบูรณ์ (EBP), (4) ถาม "ทำไม?" เพื่อขึ้นระดับ ถาม "อย่างไร?" เพื่อลงระดับ
- **ตั้งชื่อ** แบบ กริยา + กรรม จากมุมมองเป้าหมายของ actor เช่น "Book Appointment", "Place Order" และรวม CRUD เป็น "Manage X" ได้ (Larman)
- **Actor** ต้องอยู่ "นอก" ระบบ (subject) และเป็น "บทบาท" ไม่ใช่ตัวบุคคล ห้ามใช้ "System" เป็น actor ห้ามวาด actor ในกรอบระบบ
- **«include»**: พฤติกรรมที่ "ต้องเกิดเสมอ" และมักใช้ร่วมกันหลาย use case ลูกศรชี้ **จาก base ไปหา included** / **«extend»**: พฤติกรรม "เสริม/มีเงื่อนไข" base ต้องมีความหมายได้ด้วยตัวเอง ลูกศรชี้ **จาก extending ไปหา base** (ทิศทางกลับกัน) / **generalization**: ใช้เมื่อพูดได้ว่า "เป็น *ชนิดหนึ่งของ* ..."
- **การใช้ผิดที่พบบ่อย**: ใช้ include/extend แสดง "ลำดับเวลา" (ต้องสมัครก่อนจึงสั่งซื้อได้) — ที่ถูกคือเขียนเป็น precondition ไม่ใช่ความสัมพันธ์บนแผนภาพ; ใช้ include กับทุกขั้นตอน (functional decomposition)
- **สำหรับเกม**: กฎบางข้อเป็น "กฎแข็ง" ตาม UML spec (ทิศลูกศร, actor อยู่นอกระบบ) แต่หลายข้อเป็น "heuristic" ที่ต้องยอมรับคำตอบได้หลายแบบ (เช่น Login จะไม่ใส่ หรือใส่เป็น «include» ก็ได้; CRUD แยกหรือรวมเป็น Manage X ก็ได้) — ระบบให้คะแนนควรแยกสองประเภทนี้ และงานวิจัยชี้ว่า feedback แบบ checklist/antipattern ลดข้อผิดพลาดได้ชัดเจน

---

## Source notes and verification status

| Source | What was actually read | Status |
|---|---|---|
| Cockburn, *Writing Effective Use Cases* (WEUC), Addison-Wesley 2001 | Pre-publication **draft #3 (edit date 2000-02-21)**, full text of the parts that were not elided: <https://kurzy.kpi.fei.tuke.sk/zsi/resources/CockburnBookDraft.pdf>. Published 2001 table of contents from the Pearson sample pages: <https://ptgmedia.pearsoncmg.com/images/9780201702255/samplepages/0201702258.pdf> | Quotes are from the draft. Section numbers follow the **published** TOC. The draft numbers some chapters differently, e.g. "Chapter 23" for what became Appendix A. |
| Larman, *Applying UML and Patterns*, **2nd ed.** (Prentice Hall 2002), Ch. 6 "Use-Case Model: Writing Requirements in Context" | Full chapter text: <https://courses.cs.duke.edu/cps108/spring04/readings/usecaseslarman.pdf> | Verified (§6.8–6.11). |
| Larman, *Applying UML and Patterns*, **3rd ed.** (2004) | Only the TOC heading "Guideline: What Tests Can Help Find Useful Use Cases?" (Ch. 6) via <https://www.slideshare.net/slideshow/software-development-4433307/4433307> | **The named "Boss Test / EBP Test / Size Test" wording was not verified.** The checks below are built from the verified 2nd-ed. content, which has the same substance. |
| OMG UML specification | **UML 2.x Superstructure §16.3 (UseCases), mirror at the University of Ottawa**: <https://site.uottawa.ca/~tcl/gradtheses/mnojoumian/ThesisFiles/FinalSpec/UML/16.3.1.html> (Actor), `16.3.3` (Extend), `16.3.5` (Include), `16.3.6` (UseCase). Issue markers in the text (8468, 9122) suggest the UML 2.1-era superstructure. | **The UML 2.5.1 PDF (formal/17-12-05, §18.1 "UseCases") at <https://www.omg.org/spec/UML/2.5.1/PDF> returned HTTP 403 to automated fetching, so its exact wording was not verified.** The quotes below are from the 2.x superstructure. In 2.5/2.5.1 the UseCases chapter became §18.1 and the metaclass names became capitalized ("UseCase", "Actor"). The semantics of Include, Extend and ExtensionPoint are believed to be unchanged, but **check against the 2.5.1 PDF before quoting it as 2.5.1.** |
| Bolloju & Leung, CACM 49(7), 2006 | Full text: <https://condor.depaul.edu/dmumaugh/readings/handouts/SE430/p108-bolloju.pdf> | Verified. Table 3 was re-checked with layout-preserving extraction. |
| El-Attar & Miller, use case antipatterns | Author's antipattern catalogue page: <https://faculty.kfupm.edu.sa/ICS/melattar/UCAntipatterns.htm>. Paper: *Software & Systems Modeling* 9(2), 2010, doi:10.1007/s10270-009-0112-9 | The catalogue was verified. The paper's full text was not read. |
| Bispo, Magalhães, Fernandes & Machado, ICEIS 2020 | Full text: <https://www.scitepress.org/Papers/2020/93381/93381.pdf> | Verified. |
| Anda, Sjøberg & Jørgensen (ECOOP 2001); Anda & Sjøberg (SEKE 2002); Cox & Phalp (EMSE 2000); Achour, Rolland, Maiden & Souveyet (RE'99); Hainey et al. (C&E 2011) | Abstracts and bibliographic records only | **Full text not verified.** Only abstract-level claims are made. |

---

## 1. Common novice mistakes when extracting use cases

### 1.1 Canonical textbook statements

- **Cockburn, WEUC Ch. 19 "Mistakes Fixed"** (published sections 19.1 No System, 19.2 No Primary Actor, 19.3 Too Many User Interface Details, 19.4 Very Low Goal Levels, 19.5 Purpose and Content Not Aligned): *"The most common mistakes in writing are leaving out the subjects of sentences, making assumptions about the user interface design, and using goal levels that are too low."* (draft #3, Ch. 19 opening)
- **Cockburn, WEUC §5.1**, on the cost of writing at too low a level: *"I was once sent over a hundred pages of use cases, all indigo ('underwater' …). … The sender later sent me the six sea-level use cases that had replaced them, and said everyone found them easier to understand and work with."*
- **Cockburn, WEUC §5.3**: some goals are so low (*"black"*, *"clam"*) that they should not be written as use cases at all. Example: *"'Hit tab key' would be one such"* (§5.1). Cockburn also notes that even a subfunction use case *"has a primary actor that is outside the system"*. People who treat subfunctions *"as though they were somehow internal design discussions"* are mistaken (§5.3).
- **Larman, 2nd ed. §6.8**: *"A common use case mistake is defining many use cases at too low a level; that is, as a single step, subfunction, or subtask within an EBP."* Larman also says that subfunction use cases being written too often *"is a common problem that use case experts observe when asked to evaluate and improve (usually simplify) a set of use cases."*
- **Larman, 2nd ed. §6.9/§6.11**, on the UI-mechanism mistake: the cashier offers "log in" as a goal and *"was probably thinking of a GUI, dialog box, user ID, and password. This is a mechanism to achieve a goal, rather than the goal itself."* Larman's heuristic: *"user authentication is seldom an EBP."*
- **Cockburn, WEUC Appendix A.1 "Ellipses and Stick Figures"** (draft p. 224; it refers back to Reminder 24 "The Great Drawing Hoax") describes two diagram anti-patterns. The first is a taped-together diagram *"with ellipses and arrows going in all directions, includes and extends and generalizes all mixed around."* The second is a student who tried to "repair" diagrams not showing order *"using the UML preceeds relation. The result … was an immensely complicated drawing."* Cockburn's conclusion: *"Use the drawings for this purpose [to highlight relationships], not to replace the text."* Order belongs in text and preconditions, not in diagram arrows.

### 1.2 Empirical studies

**Bolloju & Leung (2006)**, "Assisting novice analysts in developing quality conceptual models with UML", *Communications of the ACM* 49(7):108–112, doi:10.1145/1139922.1139926 ([PDF](https://condor.depaul.edu/dmumaugh/readings/handouts/SE430/p108-bolloju.pdf)).

- **Data**: 14 analysed final-year undergraduate OOAD team projects (15 collected; one was used to pilot the coding scheme) at City University of Hong Kong. The projects included banking, hotel reservation, movie ticketing and airline reservation systems. The researchers found 380 errors with 75% inter-rater agreement before reconciliation.
- **Error counts by quality category (Table 2)**: use case diagrams and descriptions had 29 syntactic, 62 semantic and 56 pragmatic errors. Class diagrams had 26/32/33 and sequence diagrams 38/41/33. The authors conclude: *"developing quality use case diagrams and descriptions was difficult."*
- **Frequently observed errors (Table 3)**: the percentage is the share of projects that had the error.
  - **Use case diagrams**: improper notation 57% (syntactic); **invalid relationship between use cases 64%** (semantic); **manual operations listed as use cases 57%** (pragmatic).
  - **Use case descriptions**: use case name mismatch between diagram and description 64%; missing a critical step 64%; incomplete or ambiguous step description 64%; invalid extension to a step 50%; **excessive use of manual steps 71%**; **use of implementation details (such as user interface) 64%**; excessive splitting of steps 57%.
- **Further findings**:
  - *"most of the relationship errors were in use cases involving the 'extends' type of relationship."*
  - Pragmatic errors *"may be attributed to novice analysts' inability to separate logical and physical specifications and identify the functionality to be provided by the system."*
  - Table 1 also lists *"Inappropriate use case names (such as not beginning with an action verb)"* as a typical syntactic error.

**El-Attar & Miller**, "Improving the quality of use case models using antipatterns", *Software & Systems Modeling* 9(2):141–160 (online 2009, issue 2010), doi:10.1007/s10270-009-0112-9 (confirmed via Crossref). The author's antipattern catalogue (<https://faculty.kfupm.edu.sa/ICS/melattar/UCAntipatterns.htm>) lists diagram-level antipatterns that a program can check directly:

- *"Functional decomposition of UCs: Using the include relationship"*: inclusion UCs that represent program functions or menu options instead of complete services.
- *"Functional decomposition by using an extension UC to extend multiple UCs"*.
- *"Functional decomposition by creating a call sequence between UCs using pre and postconditions"*.
- *"A UC that is used as an extension and inclusion UC"*.
- *"Multiple generalizations of a UC"*.
- *"Using instances for actors instead of roles"*.
- *"Too many UCs"*, often GUI-level or trivial UCs.
- *"Representing devices as actors"*, e.g. keyboard or printer.
- *"An actor associated with an extension UC"*.
- *"UC initiated by two actors"*.
- *"An actor inside the system boundary"*, including the system itself.
- *"An unassociated UC"*.
- *"An association between two actors"*.
- *"An association between UCs"*.

**Bispo et al. (2020)**, "Mitigating Difficulties in Use-Case Modeling", *Proc. ICEIS 2020* vol. 2, pp. 43–52, doi:10.5220/0009338100430052 ([PDF](https://www.scitepress.org/Papers/2020/93381/93381.pdf)). The authors used grounded theory on the literature and grouped novice difficulties into categories, including:

- Difficulty identifying/extracting use cases, actors and relationships.
- Difficulty representing relationships. For example, the specifier *"may mix up the direction of the arrow, the base case, and / or the extended case."*
- Difficulty **synthesizing** use cases: the specifier *"may not be sure about the granularity of an UC. She does not understand that she must combine correlated actions into a single function that adds value to the actor."*
- Difficulty understanding implicit requirements.
- Difficulty being concise.

Their quality attribute "Abstraction Level" is defined as: *"the UC should not be broken down into parts that have no value in themselves."*

**Studies on use case writing guidelines** (full text not verified, abstract-level only):

- Anda, Sjøberg & Jørgensen, "Quality and Understandability of Use Case Models", *ECOOP 2001 — Object-Oriented Programming*, Lecture Notes in Computer Science, Springer, pp. 402–428, doi:10.1007/3-540-45337-7_21 (confirmed via Crossref). In an experiment with 139 undergraduates in 31 groups, use case models written with **template-style guidelines** were more understandable and of higher quality than those written with less specific guidelines ([Simula record](https://www.simula.no/research/quality-and-understandability-use-case-models)).
- Anda & Sjøberg, "Towards an inspection technique for use case models", *SEKE 2002*, doi:10.1145/568760.568785. Proposes a checklist-based inspection of use case models.
- Cox & Phalp, "Replicating the CREWS use case authoring guidelines experiment", *Empirical Software Engineering* 5(3):245–267, 2000, doi:10.1023/A:1026542700033. The replication found the CREWS guidelines *"do not necessarily improve the use-case descriptions"* ([Bournemouth record](https://staffprofiles.bournemouth.ac.uk/display/journal-article/11564)).
- Achour, Rolland, Maiden & Souveyet, "Guiding use case authoring: results of an empirical study", *Proc. IEEE International Symposium on Requirements Engineering (RE'99)*, 1999, doi:10.1109/ISRE.1999.777983 (title and DOI confirmed via Crossref). This is the original CREWS guideline experiment that Cox & Phalp replicated.
- Lesson for the game: **specific, structured guidance, such as templates and checklists, helps more than generic advice.**

### 1.3 Consolidated mistake taxonomy (for the game's error codes)

| Code | Mistake | Example (online shop / hospital) | Source |
|---|---|---|---|
| M1 | **Step as use case** (functional decomposition) | "Enter shipping address", "Calculate total", "Validate card" as separate ovals | Larman §6.8; Cockburn §5.3; El-Attar "functional decomposition" |
| M2 | **System-internal action as use case** | "Save order to database", "Send confirmation email", "Update stock" | Cockburn §5.3 (a UC always has an external primary actor); Bolloju (implementation details) |
| M3 | **UI action as use case** | "Click Add-to-Cart button", "Open login page", "Select menu" | Cockburn 19.3 and Reminder 7 "Keep the GUI Out"; Larman §6.11 |
| M4 | **Too high (summary) as user goal** | "Run the hospital", "Shop online", "Manage patient's whole treatment" | Cockburn §5.2 (summary goals span hours to years) |
| M5 | **Manual/offline activity as use case** | "Nurse takes blood sample", "Courier drives to customer" | Bolloju & Leung (57% of projects) |
| M6 | **CRUD explosion** | "Add Product", "Edit Product", "Delete Product", "View Product" as four ovals | Larman §6.9 ("Manage <X>"); El-Attar "Too many UCs" |
| M7 | **"System" (or an internal part) as actor; actor inside the boundary** | Actor "Shop System", actor "Database" | UML Actor semantics; El-Attar a16 |
| M8 | **Instance or device as actor** | Actor "Dr. Somchai", actor "Keyboard", actor "Printer" | El-Attar a6, a11 |
| M9 | **Login as a user-goal use case** | "Log In" linked to every actor as their main goal | Larman §6.8 (CEO "I logged in 20 times"); Cockburn §5.1 |
| M10 | **Wrong include/extend direction or semantics** | «extend» arrow drawn from base to extension; «include» used for optional behaviour | UML Include/Extend; Bolloju (64%, mostly extends); Bispo (arrow direction) |
| M11 | **Include/extend as temporal order** | "Register" «include» or «extend» "Place Order" to mean "register first" | Cockburn A.1 («precedes» anecdote); El-Attar a10 |
| M12 | **Include for every step** | "Checkout" «include» "Enter address", «include» "Enter card", «include» "Confirm" | El-Attar a1; Cockburn §5.3 ("include them only as you have to") |
| M13 | **Non-goal naming** | "Order", "Patient record", "Payment process" (no verb) | Larman §6.9 (*"name use cases starting with a verb"*); Bolloju Table 1 |
| M14 | **Unassociated use case; UC–UC or actor–actor association** | An oval connected to nothing; a plain line between two ovals | El-Attar a17, a20, a21; UML constraint "UseCases cannot have Associations to UseCases specifying the same subject" |

---

## 2. Checkable heuristics for "correctly leveled" use cases

### 2.1 Cockburn's goal levels (WEUC Ch. 5 "Three Named Goal Levels")

- **User goal: blue, "sea level", waves icon** (§5.1). *"The user goal is the goal of greatest interest. It is the goal the primary actor has in trying to get work done … It corresponds to 'elementary business process' in the business process engineering literature."*
  - Cockburn's tests:
    - *"Can the primary actor go away happy after having done this?"*
    - For a clerk: *"Does your job performance depend on how many of these you do today?"*
    - The **coffee break test**: *"After I get done with this, I can take a coffee break."*
    - *"One person, one sitting (2-20 minutes)."*
  - Calibration examples from §5.1: *"Neither 'Complete an on-line auction purchase' nor 'Log on' generally count as a user goals. On-line auctions take several days, so fail the single-sitting test. Logging on 42 times in a row does not (usually) satisfy the person's job responsibilities"*, while *"'Register a new customer' and 'Buy a book' are likely to be user goals."*
- **Summary: white, kite or cloud** (§5.2). These involve multiple user goals. They show context, life-cycle sequencing and a table of contents. They *"typically execute over hours, days, weeks, months, or years"*. Example: "Operate an insurance policy", whose steps are get a quote → buy a policy → make a claim → close the policy.
- **Subfunction: indigo/black, fish or clam** (§5.3). *"Subfunction-level goals are those required to carry out user goals. Include them only as you have to. They are needed on occasion for readability, or because many other goals use them."* Examples: *"Find a product", "Find a Customer", "Save as a file."* Black/clam goals should not be written at all: *"its contents ought to rolled into another use case."*
- **Finding the level** (§5.5 and Reminder 6, Fig. 20.1 "Ask 'why' to shift levels"): *"Finding the right goal level is the single hardest thing about use cases. Focus on these: Find the user's goal. Use 3-10 steps per use case."* To move up a level, ask *"Why is the actor doing this?"* (§5.3). To move down, ask "how?".
- **What belongs on the diagram** (§3.1, note on UML diagrams): *"The use case diagram's main value is as a visual actor-goal list. … keep the diagram clear of clutter. Show only use cases at user goal level and higher."*

### 2.2 Larman: EBP, the boss/CEO test, and size (2nd ed. §6.8; named tests in 3rd ed. Ch. 6)

- **EBP definition** (quoted by Larman from the business process engineering literature): *"A task performed by one person in one place at one time, in response to a business event, which adds measurable business value and leaves the data in a consistent state. e.g., Approve Credit or Price Order."*
- **Size**: *"It's not a single small step like 'delete a line item' or 'print the document.' Rather, the main success scenario is probably five or ten steps. It doesn't take days and multiple sessions, like 'negotiate a supplier contract;' it is a task done during a single session. It is probably between a few minutes and an hour in length."*
- **Boss/CEO test** (2nd-ed. form): *"If the CEO asked, 'What did you do today?' and you said 'I logged in 20 times!', she would not be impressed. Consequently, this is a secondary goal … and is not an EBP or user goal. By contrast, 'capture a sale' does fit the criteria."* The 3rd edition formalizes this as the "Boss Test" alongside an "EBP Test" and a "Size Test". The wording of those three named tests was **not verified**.
- **Reasonable violations**: subfunction use cases are allowed when *"the subfunction is repeated in or is a precondition for multiple user goal-level use cases"*. Larman's example is "Authenticate User". **Implication for the game**: a "Log In"/"Authenticate" oval must not be marked wrong outright if it is modelled as a shared subfunction.
- **Procedure** (§6.9): *"1. Choose the system boundary. 2. Identify the primary actors … 3. For each, identify their user goals. Raise them to the highest user goal level that satisfies the EBP guideline. 4. Define use cases that satisfy user goals; name them according to their goal."*
- **Actor-discovery prompts** (§6.9): who starts and stops the system, who does system administration, who does user and security management, and whether "time" is an actor because the system responds to a time event. Also: *"Be suspicious if no primary actors are external computer systems."*

### 2.3 Actor-goal list technique

- **Cockburn §3.1**: *"construct a table of three columns. Put into the left column the names of the primary actors, the actors having the goals. Put into the middle column each actors' goals with respect to the system. In the third column write the priority…"* The diagram is *"a visual actor-goal list."*
- **Cockburn's writing process** ("The Writing Process" reminder page, draft #3):
  1. Name the system scope and boundaries.
  2. Brainstorm and list the primary actors.
  3. Brainstorm and exhaustively list user goals for the system.
  4. Capture the outermost summary use cases, checking that each primary actor has one.
  5. Double-check for time-based triggers.
- **Larman §6.9**: *"Record the primary actors and their user goals in an actor-goal list."* Larman also suggests **event analysis**: list external events, their source actor and the goal. *"Often, a group of events belong to the same EBP-level goal"*. Example: "enter sale line item" and "enter payment" both belong to "process a sale". This is a direct remedy for M1, steps as use cases.
- **Game mechanic idea**: students fill a 2-column actor | goal table before drawing. Each goal is then run through the level checks in §2.5.

### 2.4 CRUD consolidation and naming

- **Larman §6.9**: *"A common exception to one use case per goal is to collapse CRUD (create, retrieve, update, delete) separate goals into one CRUD use case, idiomatically called Manage <X>. For example, the goals 'edit user,' 'delete user,' and so forth are all satisfied by the Manage Users use case."*
- **Cockburn §14.1**: *"There is not yet a consensus on how to organize all those little use cases of the sort, Create a Frizzle, Retrieve a Frizzle, Update a Frizzle, Delete a Frizzle … are they all part of one bigger use case, Manage Frizzles, or are they separate use cases?"* The published book's example is "Use Case 32: Manage Reports". The rest of Cockburn's discussion is elided in the draft and was not verified. **Treat CRUD consolidation as preferred, not mandatory.**
- **Naming**:
  - Larman §6.9: *"Name the use case similar to the user goal — for example, Goal: process a sale; Use Case: Process Sale. Also, name use cases starting with a verb."*
  - Bolloju & Leung Table 1 lists names *"not beginning with an action verb"* as a typical error.
  - Cockburn's step guidance applies to names too: *"Highlight the actor's intention, not the user interface details."*

### 2.5 The heuristics as yes/no checks

| ID | Check (yes = pass) | Who can apply it | Source |
|---|---|---|---|
| L1 | Is the name a **verb + object** phrase in the actor's vocabulary? | Program: POS-tag the first token as a verb and require an object noun | Larman §6.9; Bolloju T1 |
| L2 | Can **one actor finish it in one sitting** of minutes, not days? | Student, or a scenario author tags `duration` | Cockburn §5.1; Larman §6.8 |
| L3 | **Boss test**: would doing it N times today count as useful work? | Student; the answer key tags each candidate | Cockburn §5.1; Larman §6.8 |
| L4 | Does it **produce an observable result of value** for the actor, and leave the data consistent? | Student / key | Larman EBP; UML UseCase (*"unit of useful functionality"*) |
| L5 | Asking **"why?"** of it gives a goal that is *not* still a single sitting. If "why?" gives another single-sitting goal, the candidate is too low. | Student (interactive "why?" ladder in the game) | Cockburn §5.3/§5.5, Reminder 6 |
| L6 | Does the name avoid **UI widgets/gestures** (click, button, screen, page, menu, type, select)? | Program: blacklist of keywords | Cockburn 19.3/R7; Larman §6.11 |
| L7 | Does the name avoid **internal-mechanism verbs** (save, store, update DB, calculate, validate, check, send email, generate ID) *when used standalone*? | Program: keyword flag plus key confirmation | Cockburn §5.3; Larman §6.8; Bolloju (implementation details) |
| L8 | Is it **performed through the system**, not as a manual/offline task? | Key tags each scenario sentence as on-system / off-system | Bolloju & Leung (manual operations 57%) |
| L9 | Would it have roughly **3–10 steps** in its main success scenario? | Student estimate | Cockburn §5.5; Larman §6.8 ("five or ten steps") |
| L10 | If it is one of Create/Read/Update/Delete on the same entity, is it **merged as "Manage X"**, or at least flagged? | Program: detect `{add, create, edit, update, delete, remove, view}` + same noun | Larman §6.9 |

---

## 3. UML semantics: «include», «extend», generalization

> **Version caveat:** the quotes below are from the **UML 2.x Superstructure §16.3**, via the University of Ottawa mirror. The equivalent material in **UML 2.5.1 is §18.1 "UseCases"** (OMG formal/17-12-05, <https://www.omg.org/spec/UML/2.5.1/PDF>), which could not be fetched (HTTP 403). One sentence of the 2.5 Include definition was seen only as a search snippet quoting OMG issue UML25-421 (issues.omg.org redirected to a login, so the page itself was not read): *"Include is a DirectedRelationship between two UseCases, indicating that the behavior of the included UseCase (the addition) is inserted into the behavior of the including UseCase (the includingCase)."* It is consistent with the 2.x text but should be verified.

### 3.1 UseCase and Actor

- **UseCase** (§16.3.6, Description): *"Each use case specifies a unit of useful functionality that the subject provides to its users (i.e., a specific way of interacting with the subject). This functionality, which is initiated by an actor, must always be completed for the use case to complete."* Also: *"Use cases define the offered behavior of the subject without reference to its internal structure."*
  - Secondary claim (uml-diagrams.org, not verified against the spec): UML 2.5 dropped the "initiated by an actor" requirement. Don't build a rule on actor-initiation.
- **Constraints** (§16.3.6):
  - *"[3] UseCases cannot have Associations to UseCases specifying the same subject."*
  - *"[4] A use case cannot include use cases that directly or indirectly include it."* (no include cycles)
  - Semantics: *"Two use cases specifying the same subject cannot be associated since each of them individually describes a complete usage of the subject."*
- **Actor** (§16.3.1): *"An Actor models a type of role played by an entity that interacts with the subject … but which is external to the subject … Actors may represent roles played by human users, external hardware, or other subjects. … a single physical instance may play the role of several different actors and, conversely, a given actor may be played by multiple different instances."*
  - Constraint: *"An actor can only have associations to use cases, components, and classes. Furthermore these associations must be binary."*
  - **Therefore**: no "System" actor for the system being modelled; actors are roles, not named people; no actor–actor associations (actor generalization is allowed).
- **Notation** (§16.3.6): if a subject boundary is drawn, *"the use case ellipse is visually located inside the system boundary rectangle"*. Actors are outside it.

### 3.2 «include»

- **Description** (§16.3.5): *"Include is a DirectedRelationship between two use cases, implying that the behavior of the included use case is inserted into the behavior of the including use case. … The including use case may only depend on the result (value) of the included use case. … Note that the included use case is not optional, and is always required for the including use case to execute correctly."*
  - This sentence is challenged in open OMG issue UMLR-265 and by some practitioners. For grading, treat "include = mandatory" as the textbook rule.
- **Intended use** (§16.3.5 Semantics): *"The include relationship is intended to be used when there are common parts of the behavior of two or more use cases. This common part is then extracted to a separate use case, to be included by all the base use cases having this part in common. … what is left in a base use case is usually not complete in itself but dependent on the included parts to be meaningful. This is reflected in the direction of the relationship, indicating that the base use case depends on the addition but not vice versa. Execution of the included use case is analogous to a subroutine call."*
  - The same paragraph contains two editorial slips in this spec version ("included in the behavior of the base" for the including case; "executed at a single location in the included [sic] use case"). Quote the Description sentences instead.
- **Rationale**: *"The Include relationship allows hierarchical composition of use cases as well as reuse of use cases."*
- **Notation**: *"a dashed arrow with an open arrowhead from the base use case to the included use case. The arrow is labeled with the keyword «include»."* Example: "Withdraw" «include» "Card Identification".

### 3.3 «extend» and extension points

- **Description** (§16.3.3): *"This relationship specifies that the behavior of a use case may be extended by the behavior of another (usually supplementary) use case. The extension takes place at one or more specific extension points defined in the extended use case. Note, however, that the extended use case is defined independently of the extending use case and is meaningful independently of the extending use case. On the other hand, the extending use case typically defines behavior that may not necessarily be meaningful by itself. … the source is the extending use case and the destination is the extended use case. … The extend relationship itself is owned by the extending use case."*
- **Associations**: `extendedCase` (the base), `extension` (the extending UC), `condition : Constraint [0..1]` (*"the condition that must hold when the first extension point is reached for the extension to take place. If no constraint is associated with the extend relationship, the extension is unconditional."*), and `extensionLocation : ExtensionPoint [1..*]`, an ordered list of extension points belonging to the extended use case.
- **Semantics**:
  - *"If the condition of the extension is true at the time the first extension point is reached during the execution of the extended use case, then all of the appropriate behavior fragments of the extending use case will also be executed. If the condition is false, the extension does not occur. … Once a given fragment is completed, execution continues with the behavior of the extended use case following the extension point. Note that even though there are multiple use cases involved, there is just a single behavior execution."*
  - *"The concept of an extension location is intentionally left underspecified."*
- **Notation**: *"a dashed arrow with an open arrowhead from the use case providing the extension to the base use case. The arrow is labeled with the keyword «extend». The condition of the relationship as well as the references to the extension points are optionally shown in a Note attached to the corresponding extend relationship."* Extension points *"may be listed in a compartment of the use case with the heading extension points."*
  - Spec example: "Perform ATM Transaction" has extension point `Selection`. "On-Line Help" extends it when the customer selects HELP.
- **Rationale**: *"This relationship is intended to be used when there is some additional behavior that should be added, possibly conditionally, to the behavior defined in another use case (which is meaningful independently of the extending use case)."*
- **Cockburn's practical guidance** (WEUC §10.2, A.3):
  - Extension use cases suit a main activity that *"can be interrupted in a number of ways, without the main activity being in control of the interruptions"*, or additions to a locked requirements document.
  - *"The base use case does not name the extending one."*
  - Draw the extending UC lower, with the arrow pointing up into the base (Guideline 14).
  - Cockburn finds published extension points *"more trouble than they are worth"* and advises not showing them on the diagram.

### 3.4 Use case generalization

- UseCase is a (Behaviored)Classifier, so it can take part in Generalization: the child inherits the parent's behaviour and relationships. Cockburn (A.4) quotes UML 1.3: *"a generalization relationship between use cases implies that the child use case contains all the attributes, sequences of behavior and extension points defined in the parent use case, and participates in all the relationships of the parent use case."* The UML 2.5.1 §18.1 wording on UseCase generalization was **not verified**.
- **Notation**: the standard generalization arrow, a solid line with a hollow triangle pointing to the parent (Cockburn A.3 Guideline 15: *"The standard generalizes arrow in UML is the triangle-headed arrow."*).
- **Cockburn's test** (A.4 "Correct Use of Generalizes"): *"A good test phrase is generic, using the phrase 'some kind of'. … 'the user does some kind of this action' … Then you have a candidate for generalizes."* Example: "Do one ATM transaction" ← Withdraw / Deposit / Transfer / Check balance.
  - Cockburn also says a modeller may instead just include or list the specific operations: *"Use whichever you prefer."* The game should **accept both forms.**
  - Draw the general goal higher (Guideline 16). The published book has a "Hazards of Generalizes" subsection (Fig. A.5/A.6, "closing a big deal"), whose content was not read.
- **Antipatterns** (El-Attar): "Multiple generalizations of a UC"; "An actor associated with an unimplemented abstract UC"; "Duplicating functionalities for the generalized and specializing UCs".

### 3.5 Common misuses (with the rule they violate)

| Misuse | Why it is wrong | Source |
|---|---|---|
| «extend» drawn base → extension (same direction as include) | Extend's source is the extending UC and its target is the base | UML §16.3.3 notation; Bispo et al. (direction confusion) |
| «include» for optional/conditional behaviour ("Apply coupon") | Included UC *"is not optional, and is always required"*; optional behaviour is extend | UML §16.3.5 |
| «extend» where the base is meaningless without the extension | The base must be *"meaningful independently of the extending use case"* | UML §16.3.3 |
| «include»/«extend» to mean "A must happen before B" ("Register" → "Place Order") | Both insert behaviour *inside a single execution*; neither expresses ordering between separate executions. Ordering is a **precondition** ("Customer has an account") | UML §16.3.3 (*"just a single behavior execution"*); Cockburn A.1; El-Attar a10 |
| «include» for every step of a use case | Include is for common parts *"of two or more use cases"*; per-step includes are functional decomposition | UML §16.3.5; El-Attar a1; Cockburn §5.3 |
| Same UC used as both an inclusion and an extension | Mixes mandatory shared behaviour with conditional behaviour | El-Attar antipattern |
| Actor associated directly with an extension UC | The extension should only run through its base | El-Attar a9 |
| Plain association line between two UCs | Forbidden for UCs of the same subject | UML §16.3.6 constraint [3]; El-Attar a21 |
| Include cycle (A includes B includes A) | Forbidden | UML §16.3.6 constraint [4] |

---

## 4. Teaching approaches: reverse engineering, games, automated feedback

### 4.1 Reverse engineering existing systems or apps

- **No peer-reviewed study was found that specifically evaluates reverse-engineering *use cases* from existing websites or apps.**
- Closest evidence:
  - **Jesus Raja, Elbishbishy, Brings & Daun**, "Teaching Requirements Engineering to Robotics Students Through Reverse Engineering: An Experience Report", CEUR-WS Vol-3959 (venue/year not verified), <https://ceur-ws.org/Vol-3959/ET-paper4.pdf>. Students analyse an existing, already-implemented system, guided by lab-engineer explanations and Q&A, then specify its requirements, goal models and scenarios. The authors report that the activity was feasible and improved comprehension and engagement. This is an experience report, not a controlled study.
  - **University of Idaho UI/UX course talk**, "Deconstruct → Reconstruct: The Value of …", <https://verso.uidaho.edu/esploro/outputs/conferencePresentation/Deconstruct--Reconstruct-The-Value-of/996696446001851>. Students pick an existing mobile app, infer personas and user flows, then redesign it. The presenter says this sequence sped up final projects. It is a presentation, not peer-reviewed evidence.
  - Larman's advice applies directly: asking about *goals* rather than *current procedures* avoids copying UI mechanics (§6.8: answers to "What do you do?" *"are more likely to reflect current solutions and procedures"*).
- **Risk for the game**: when students reverse-engineer a familiar site like Shopee or Lazada, they will tend to list *screens and buttons* (M3). The game should explicitly turn UI observations into goals with a "why?" step.

### 4.2 Games and gamified activities

- **Hainey, Connolly, Stansfield & Boyle (2011)**, "Evaluation of a game to teach requirements collection and analysis in software engineering at tertiary education level", *Computers & Education* 56(1):21–35, doi:10.1016/j.compedu.2010.09.008. The game was compared with traditional teaching in five pre/post, control/experimental experiments ([UWS record](https://research-portal.uws.ac.uk/en/publications/evaluation-of-a-game-to-teach-requirements-collection-and-analysi/)). **The results were not verified**; the abstract describes only the design.
- **Garaccione, Coppola & Ardito**, "Enhancing a gamified tool for UML modeling education" (UMLegend), Gamify 2026 workshop, arXiv:2604.22400. The tool gives dynamic feedback and long-term game mechanics for class diagrams. **Use case diagram exercises were added in 2026, with no reported results yet.** The authors' related work reports gamification effects for class diagrams, which are a different notation.
- **Other gamified UML platforms** (not use-case specific): PGE-UML (Feichas & Seabra, *Informatics in Education*, 2023, <https://doaj.org/article/116fca42f7bc4816803df9cf62f68f40>) reports high student acceptance; "Activities in Space" (SBGames 2019, <https://www.sbgames.org/sbgames2019/files/papers/EducacaoShort/197053.pdf>; authors not recorded here) is a serious game for activity diagrams, judged most suitable for low-experience students.
- **Non-digital option**: CCSU's LEGO-based SE module, which includes a use case activity: <https://sites.ccsu.edu/lego-se/modules/RequirementsEngineering-UseCases.html>.
- **What worked**: across these sources the consistent ingredients are **immediate, specific feedback**, **multiple attempts**, and **progression**. There is little rigorous evidence specific to use case diagrams.

### 4.3 Checklists, antipatterns and automated feedback

- **Antipattern/checklist feedback has the strongest evidence for use cases.** In Bispo et al. (ICEIS 2020), 16 CS undergraduates each modelled a scenario twice, once without and once with the El-Attar & Miller antipattern strategy. Ambiguity defects dropped **from 62 to 14** and consistency defects **from 64 to 18**. The sample is small and the design is within-subjects, so a learning effect is possible.
- El-Attar & Miller (SoSyM 2010) report that applying antipattern-based revision improved the quality and clarity of use case models (abstract-level).
- Anda et al. (ECOOP 2001): template-based guidelines gave better models than generic guidelines (abstract-level).
- **Automated or LLM grading of UML diagrams**:
  - "Assessing UML Diagrams by GPT: Implications for Education", arXiv:2412.17200. GPT assessed use case, class and sequence diagrams in 40 student reports against 11 criteria; it was useful but did not match human experts.
  - "Automated Feedback on Student-Generated UML and ER Diagrams Using LLMs" (DUET), arXiv:2507.23470. Participants valued instant feedback but worried about non-determinism and recommended the tool **for learning, not for grading**.
  - A Trent University MSc thesis proposes model-comparison grading of use case diagrams against a reference solution (<https://batadora.trentu.ca/node/23332>; not read, page returned 403).
- **Implication for the game**: use a **deterministic rule engine** (the criteria below) plus a reference model with synonym lists for scoring, and reserve any LLM use for optional hints.

---

## Checkable criteria for the game

Each rule is tagged:

- **HARD**: follows from UML spec semantics. Violations are always wrong.
- **HEURISTIC**: expert guidance. Violations produce a warning or partial credit, and the answer key must accept the listed alternatives.

**Scenario A (online shop):** customers browse, add to cart, check out and pay through an external Payment Gateway, and track orders. Staff manage products. A courier delivers parcels.

**Scenario B (hospital):** patients book, reschedule or cancel appointments. Doctors record diagnoses and write prescriptions. The pharmacist dispenses. The system sends reminders the day before.

**R1. Use case name = verb + object, phrased as the actor's goal.** [HEURISTIC; auto-checkable]
- Check: the first token is a verb, an object noun follows, and the name is not a bare noun or process noun.
- ✅ "Place Order", "Book Appointment", "Write Prescription"
- ❌ "Order", "Appointment System", "Payment process"
- Source: Larman §6.9; Bolloju & Leung Table 1.

**R2. One sitting: one primary actor can complete it in a single session (minutes, not days).** [HEURISTIC]
- ✅ "Book Appointment" (a few minutes)
- ❌ "Complete Treatment" (weeks: summary level); "Deliver and Get Paid for Order" (days)
- Source: Cockburn §5.1 (*"One person, one sitting (2-20 minutes)"*); Larman §6.8.

**R3. Boss test / value test: doing it N times today is real, valuable work, and it leaves the data in a consistent state.** [HEURISTIC]
- ✅ "Dispense Medication" (the pharmacist dispensed 80 prescriptions today); "Place Order"
- ❌ "Log In" (I logged in 20 times); "Open Product Page"
- Accept: "Log In"/"Authenticate User" modelled as a subfunction «include»d by several user-goal UCs, or omitted entirely. Reject it only when it appears as an actor's standalone main goal.
- Source: Larman §6.8 (CEO example; Authenticate User exception); Cockburn §5.1.

**R4. No UI gestures or widgets in use case names.** [HEURISTIC; auto-checkable via a keyword list: click, press, button, screen, page, menu, select, tab, scroll, type]
- ✅ "Search Products"
- ❌ "Click Search Button", "Open Login Page", "Select Time Slot from Dropdown"
- Source: Cockburn 19.3 and Reminder 7; Larman §6.11.

**R5. Not a single step or a system-internal action.** [HEURISTIC; keyword flag plus key confirmation for: save, store, update database, calculate, validate, check, generate, send email/SMS]
- ✅ "Check Out" (whose steps include calculating the total and validating the card)
- ❌ "Calculate Total", "Validate Credit Card", "Save Appointment to Database", "Update Stock"
- Check with a "why?" question: "Why calculate the total?" → "to check out". The answer is the real use case.
- Source: Larman §6.8; Cockburn §5.3, §5.5; Cockburn §3.1 (*"Show only use cases at user goal level and higher"*).

**R6. Not a manual/offline activity outside the system.** [HEURISTIC; the answer key tags scenario sentences as on-system or off-system]
- ✅ "Record Diagnosis" (the doctor enters it in the system); "Update Delivery Status" (the courier uses the app)
- ❌ "Examine Patient", "Drive Parcel to Customer", "Pack Box" (unless the scenario says the system supports it)
- Source: Bolloju & Leung (manual operations listed as use cases, 57% of projects).

**R7. Actors are external to the system being modelled; no "System" actor; no actor inside the boundary.** [HARD]
- ✅ Customer, Courier, Payment Gateway (external system), Time/Scheduler (for time-triggered reminders)
- ❌ Actor "Online Shop System", actor "Database", actor "Appointment Module"; any actor drawn inside the boundary
- Note: "Time" as an actor for scheduled behaviour such as "Send Appointment Reminder" is acceptable (Larman §6.9).
- Source: UML §16.3.1 (*"external to the subject"*); El-Attar a16.

**R8. Actors are roles, not named individuals; human-operated I/O devices are not actors.** [HARD for named individuals; HEURISTIC for devices. Auto-checkable via proper-noun detection and a device keyword list]
- ✅ Doctor, Pharmacist, Patient, Store Staff. External hardware that interacts *on its own* is a valid actor, e.g. "Lab Analyzer" sending test results to the hospital system. UML says actors *"may represent roles played by human users, external hardware, or other subjects"*.
- ❌ "Dr. Somchai", "Nurse Malee" (instances: always wrong); "Keyboard", "Barcode Printer", "Card Reader" (warning: the human operating the device is the actor)
- Source: UML §16.3.1 (*"a type of role"*, *"external hardware"*); El-Attar a6, a11.

**R9a. No association lines between two use cases or between two actors.** [HARD; auto-checkable]
- ✅ UCs relate to each other only via «include», «extend» or generalization. Actors relate to each other only via generalization (Receptionist → Staff).
- ❌ A plain line "Place Order" — "Make Payment"; a line "Doctor" — "Patient"
- Source: UML §16.3.6 constraint [3]; §16.3.1 constraint [1] (actor associations only to use cases, components, classes); El-Attar a20, a21.

**R9b. Every use case is connected to something.** [HEURISTIC; auto-checkable]
- ✅ Each oval links to at least one actor, or is the target of an «include»/«extend» from a connected UC, or is a parent/child in a connected generalization.
- ❌ A floating "Generate Report" oval with no links
- Source: El-Attar a17 ("An unassociated UC").

**R10. CRUD on one entity is consolidated (or at least not exploded).** [HEURISTIC; auto-detect create/add/edit/update/delete/remove/view + same noun]
- ✅ "Manage Products" (Staff)
- ⚠️ Warn on "Add Product", "Edit Product", "Delete Product", "View Product" as four ovals; give partial credit
- Accept separate UCs when the scenario gives them different actors or significant distinct behaviour. Example: "Cancel Appointment" by the Patient is a real goal with its own rules, not just a "Delete".
- Source: Larman §6.9 (*"Manage <X>"*); Cockburn §14.1 (*"not yet a consensus"*).

**R11. «include» = mandatory behaviour, usually shared, with the arrow from base to included.** [HARD for direction and no cycles; HEURISTIC for "shared by ≥2"]
- ✅ "Place Order" «include» "Make Payment" and "Pay Outstanding Bill" «include» "Make Payment", with dashed arrows pointing to "Make Payment"
- ❌ Arrow from "Make Payment" to "Place Order"; "Place Order" «include» "Apply Discount Coupon" (optional, so it should be extend); "Book Appointment" «include» "Choose Date" + «include» "Choose Doctor" + «include» "Confirm" (step decomposition)
- Source: UML §16.3.5 (*"not optional"*, *"common parts of … two or more use cases"*, arrow *"from the base use case to the included use case"*, constraint [4]); El-Attar a1.

**R12. «extend» = optional or conditional behaviour, the base is complete on its own, and the arrow runs from the extending UC to the base.** [HARD for direction; HEURISTIC for condition/extension point]
- ✅ "Apply Discount Coupon" «extend» "Check Out" (condition: customer has a coupon; extension point: "payment details"); "Request Interpreter" «extend» "Book Appointment"
- ❌ Arrow from "Check Out" to "Apply Discount Coupon"; "Make Payment" «extend» "Place Order" (payment is always required, so it should be include)
- Bonus credit: the condition or extension point is named in a note.
- Source: UML §16.3.3 (source = extending; base *"meaningful independently"*; condition; extension points); Cockburn A.3.

**R13. No include/extend for time order between separate goals. Use a precondition instead.** [HARD in principle. Detection must be **key-driven**: a program cannot see intent, so the answer key lists, per scenario, which UC pairs are "separate sessions"]
- ✅ "Place Order" has precondition "Customer is registered"; "Register Account" is a separate UC linked only to Customer
- ❌ When the scenario says registration is a separate, earlier visit: "Register Account" «include» or «extend» "Place Order" to mean "register first". Also "Book Appointment" «extend» "Record Diagnosis" to mean "book before diagnosis"; these are different sessions by different actors.
- Accept when the scenario allows registering *during* checkout: "Register Account" «extend» "Check Out" [condition: customer not logged in]. Here the behaviour really is inserted into one checkout execution, which is a valid extend.
- Detection hint: if neither UC's behaviour runs *inside* the other's single execution, the relationship is wrong.
- Source: UML §16.3.3 (*"just a single behavior execution"*); Cockburn A.1 («precedes» anecdote); El-Attar a10.

**R14. Generalization only when "X is *some kind of* Y" holds; arrow from child to parent with a hollow triangle; prefer a single parent.** [HARD for arrow shape and direction; HEURISTIC for whether to use it at all and for single parent. UML does not forbid multiple generalization; El-Attar treats it as an antipattern]
- ✅ "Pay by Credit Card" and "Pay by QR PromptPay" → "Make Payment"; actor "Registered Customer" → "Customer"
- ❌ Arrow pointing from parent to child (HARD); "Check Out" → "Place Order" (a step, not a kind: HEURISTIC); a UC with two parents (warning)
- Accept: listing the specific payment UCs without a general parent (Cockburn: *"Use whichever you prefer"*).
- Source: Cockburn A.4; El-Attar a4; UML Classifier generalization.

**R15. Actors connect to base use cases, not directly to extension use cases. Each UC has a clear primary actor.** [HEURISTIC]
- ✅ Customer — "Check Out"; "Apply Discount Coupon" reached only through its «extend» to "Check Out"
- ❌ Customer — "Apply Discount Coupon" directly *and* «extend» to "Check Out"; a UC with no primary actor at all
- Source: El-Attar a9, a14; Cockburn 19.2 ("No Primary Actor").

### Suggested scoring logic (summary)

1. **Match** each student oval or actor to the answer key's canonical items using a synonym list per item. Example: "Place Order" ≈ "Buy Products" ≈ "Check Out" when the key marks them equivalent.
2. **HARD violations** (R7; R8 named individuals; R9a; R11 direction and no cycles; R12 direction; R13 key-flagged pairs; R14 arrow shape and direction): error, no credit for that element, and show an explanation quoting the rule.
3. **HEURISTIC violations** (R1–R6; R8 devices; R9b; R10; R11 "shared by ≥2"; R12 condition/extension point; R14 single parent and "kind of"; R15): warning with a "why?" or boss-test prompt; partial credit. Accepted alternatives are listed per item in the key. Examples: Login absent or included; CRUD merged or split with reason; generalization or a flat list.
4. **Completeness**: score recall against the key's user-goal list for each actor, built as an actor-goal list.
5. **Feedback** should name the mistake code (M1–M14) and the specific check (L1–L10). The evidence (Bispo et al. 2020; Anda et al. 2001) favours specific, checklist-style feedback over generic advice.
