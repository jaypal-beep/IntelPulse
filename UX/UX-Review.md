# Review — IntelPulse UX pack (Steps 1–5 + Workshop Pack)

Reviewed 10 Dec 2026 against the two source PDFs, our project docs (`UX-InformationArchitecture.md`, `Design.md`) and the running prototype (`intelpulse-web`).

**Verdict:** a strong, well-traced pack, ready for the ICRISAT workshop once about 10 internal contradictions are fixed. The biggest job is on our side: this pack and our own IA now describe two different products, so we need to pick one before building more screens.

---

## 1. What works well

- **Traceability is excellent.** Every proposal scope item and infographic promise maps to a screen (Step 3). That is what evaluators look for, and our IA does not do it.
- **The numbers add up:** 67 screens = 19 P1 + 31 P2 + 17 P3. The workshop pack has 40 questions (A8 + B9 + C8 + D10 + E5) and 6 corrections, and all 67 screens appear in at least one flow.
- **"Moments of truth" in Step 2** point at the right risks: AI extraction, grouped validation errors, visible citations, and evidence shown alongside impact.
- **Eight system states (Step 4)** cover empty, loading, partial, validation, integration error, offline, no permission and timeout. Good practice, rarely written down.
- **The workshop pack is usable as is:** pre-reads, data to bring, a recommended answer for every question, and a draft registry field list that fills the proposal's missing attribute list.
- **The proposal problems found are real.** I checked them in the PDFs: chickpea in Pillar 3, storage and processing on p. 7, 3 vs 6 months, the duplicate Module 4, UAT after go-live. The "mobile app" mentions in the presentation (pp. 45–54) are Amnex case studies, not IntelPulse scope, so "no native app" is correct.

---

## 2. Contradictions inside the pack (fix before the workshop)

| # | Issue | Where | Fix |
|---|---|---|---|
| 1 | **The role-switcher question is answered two ways.** Step 4's open question reads "One merged home" (typed after the question), but F0's text and Workshop A7 recommend a role switcher. | Step 4 open questions; Workshop A7; Step 4 F0 | Delete "One merged home" from Step 4 or align A7. The switcher is the better answer, because every action is audited under one role. |
| 2 | **CCE is treated as variety-level in some docs and crop-level in others.** Steps 1, 2 (J7) and 3 (screen 24) list "trials, FLDs, CCE yields" as variety evidence. Workshop B6 says CCE is crop-level only and should be district context. | Step 2 J7; Step 3 #24 and traceability (Pillar 5); Workshop B6 | Use B6 everywhere: AICRP trials and FLDs are variety evidence, CCE is district context. Keep proposal correction "Pillar 5 J" (B6 mentions it, but P1–P6 don't list it, so add it as P7). |
| 3 | **F7 depends on a screen that Workshop C1 moves to release 2.** F7 routes every yield gap through Seed integrity alerts (26). With 26 out, the decision flow breaks in release 1. It also frames poor performance as fraud. | Step 4 F7; Workshop C1 | Route gap-over-threshold straight to claim vs field (24), then performance decisions (25). Make 26 an optional side path for suspected fraud. |
| 4 | **F7 can never promote a variety.** "Gap over threshold? → no" ends at "Retain, keep monitoring", so a variety that beats its claim never reaches "promote". | Step 4 F7 | Add a branch: above claim, or best in zone, goes to a promote candidate in 25. |
| 5 | **Reject and "request changes" end in the same place.** In F3 both lead to "Fixed item re-enters queue", but a rejected item should end. | Step 4 F3 | Split the two: changes go back to the contributor and re-enter; reject goes to a "Rejected" end with the reason logged. |
| 6 | **Extension officers publish, but the matrix doesn't let them.** Step 1's notes say unchanged advisories from approved PoPs publish directly (F4, Workshop B3), yet the matrix gives Extension Officer no **A** on Module 6. | Step 1 matrix, Module 6 | Give them "A (unchanged approved content only)". |
| 7 | **Leadership's access to annual review differs by doc.** The Step 1 matrix gives Leadership "—" on Module 5 Review, but Step 3 gives Leadership the Review menu (annual review only) and lists them on screen 27. | Step 1 matrix vs Step 3 menu and #27 | Set Leadership to "R (annual review)" on Module 5. |
| 8 | **The status names differ between docs.** Step 2 uses Draft, Validating, In review, Approved, Queried, Rejected. The flows say "request changes". There is no **Published** (approved but not yet synced to APIs) and no **Retired** or **Superseded**, although F7 drops varieties and versions supersede each other. | Steps 2, 4 | Agree one list and put it in Step 3. Suggested: Draft · Validating · In review · Changes requested · Approved · Published · Superseded · Retired · Rejected. |
| 9 | **The separation-of-duties rule may block most approvals.** Step 1 says a reviewer cannot approve their own institution's varieties. Most notified pigeon pea varieties come from ICRISAT, ICAR or SAUs, the same institutions A1 names as reviewers. With A1's two-reviewer rule, ICRISAT varieties need two reviewers who are both from outside ICRISAT. | Step 1 RBAC notes; Workshop A1 | Add it as a workshop question (A9) with a numbers check: how many reviewers are left for an ICRISAT variety? |
| 10 | **Step 3 lists 4 corrections; the workshop lists 6.** | Step 3 "Proposal corrections"; Workshop P1–P6 | Point Step 3 to the workshop list, or copy it. |

---

## 3. Flow and UX logic

- **F1 order wastes the AI extraction.** Traits are typed by hand in step 2, and evidence is uploaded in step 4. By the time AI "saves typing", the typing is done. Put **evidence upload first**, after identity, so extraction pre-fills traits and areas, and the contributor confirms beside the source. This is Step 2's own "moment of truth", so the flow should serve it.
- **F1 has no way to update an existing record.** "Duplicate found → Open existing profile" is a dead end for a contributor who has new data for that variety. Add "Propose update to the existing record (new version)".
- **F0 sends a failed sign-in to password reset.** A wrong password should loop back to Login with an attempt counter and lockout; reset is one option. First-login setup (67) is drawn as a system box (dashed) but it is a user screen, and it needs a "first login?" decision in front of it.
- **F8 has no failed-sync branch.** Add rejected-on-sync (for example a SeedID no longer valid), shown on the item with a fix action. The "waiting to sync" badge alone doesn't cover it.
- **Units are mixed.** The draft field list uses **kg/ha**; advisories, CCE and our prototype use **q/ha**. Pick one for storage (kg/ha) and one for display per audience.
- **"Loads over 3G" has no budget.** Add a number to Step 5, for example field screens under 200 KB of JS at first load and usable in under 5 s on Slow 3G.

---

## 4. Conflicts with what we have already built

| Area | UX pack | Our docs and prototype | Recommendation |
|---|---|---|---|
| Sections | Home + **7**: Knowledge, Registry, Data, Review, Advisory, Insights, Admin | Home + **9** work areas: Registry, Suitability, Advisories, Review, Planning, Data hub, Performance, Integrations, Admin | **Adopt the pack's 7.** They are traced to the proposal. Our Suitability, Planning and Performance become Insights; Integrations moves under Admin. |
| Personas | 5 primary (Reviewer, Contributor, Planner, Extension, Admin) + secondary | 6 + 2 indirect (separate breeder, programme lead) | Adopt the 5. Breeders fall under Contributor, and the programme lead is a Leadership viewer. |
| State officer home | Planning dashboard (35) | Our Home is a "situation" home (crop calendar, risk, tasks) | Keep our Home design as the **Planner home variant**, renamed and linked to 35. |
| Extension officer | Lands on Variety finder (28); field feedback (32) is mobile web | We built "Field app · Today", which isn't in the 67 screens | Keep it as the **mobile Home for Extension (2)**, with the finder one tap away. Add it to the inventory. |
| **CCE label** | CCE = crop-level (B6) | Our profile and Home show **"CCE 2025" yields per variety** | **Fix in the prototype:** relabel to "Field trials and FLDs 2025", and show CCE as a district line. |
| Status names | See #8 | Draft · Submitted · Data validation · In review · Returned · Approved · Published · Retired · Rejected | Merge with #8. Ours already has Published and Retired. |
| Design system | Step 5: "on **UX4G**". Workshop E1: "Krishi-DSS look (forest, lime, mint, Roboto)" | Bootstrap 5.3.9 with our palette; Roboto; dark text on lime | These fit together: UX4G is built on Bootstrap. State in `Design.md` that it is UX4G-compatible, with Krishi-DSS colours. Ask whether "mint" is in our palette (it isn't today). |
| Screen IDs | Numbers 1–67 | Codes such as REG-01, FLD-01 | Use the pack's numbers in the UI docs and keep our codes only as component prefixes. |

---

## 5. Small edits

- Step 1: "five primary user roles", then six secondary groups are listed. Fine, but say "plus six secondary groups" in the intro.
- Step 3: Admin "System health" home is screen 2 (role-based home). Name it "2 · Home (Admin variant)" so wireframers don't look for a missing screen.
- Step 5: roadmap bar "Validate day 0–7", but the text says the workshop is on day 2 with updates by day 4. Use one number.
- Workshop: add the CCE wording change (Pillar 5 J) as **P7**.
- Every doc carries "@Jaypal Padshala_3107"; check the byline is meant for external circulation.

---

## 6. Suggested next steps

1. Fix contradictions 1–10 in the pack (about half a day).
2. Decide: **adopt the pack's IA as the master.** I then update `UX-InformationArchitecture.md`, `Design.md` (statuses, UX4G note) and the prototype's sidebar and labels to match.
3. Fix the CCE label in the prototype now. It's a factual error a scientist would spot.
4. Next build batch from Step 5: **Review detail (22)**, then **Validation report (18)**.
