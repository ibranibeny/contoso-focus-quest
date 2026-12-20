# Research: Focus Quest

Evidence checked on 2026-12-19. Numbers in brackets refer to the source list at
the end. Evidence levels: **strong** (guideline grade A or consistent
meta-analyses with blinded outcomes), **moderate** (meta-analysis or good RCTs,
mostly unblinded or small), **limited** (small or indirect studies, expert
principle), **insufficient** (no trials for this use).

## R1. Which kinds of app support suit children with ADHD traits?

| Category | What it does | Evidence | Decision |
|---|---|---|---|
| Visual timers (time made visible) | Shows time passing at the moment of the task | Limited: expert principle [B1]; NICE lists apps, alarms and clocks as reminders [N1] | **Build** (FR-003) |
| Visual schedules and routines | Picture sequences for morning, homework, bedtime | Limited, indirect: NICE and CDC advise predictable structure [N1][C2] | **Build** (FR-001, FR-002) |
| Task chunking and checklists | Small visible steps | Moderate for organisational skills training in person (d = 1.18, wait-list control) [R1]; insufficient for apps | **Build** as structure, no outcome claim |
| Token economy / rewards | Points that turn into real privileges | Strong inside parent or classroom behavioural programmes [A1]; limited for apps alone; tangible rewards can undermine intrinsic motivation [M1] | **Build** with a fade plan and grown-up approval (FR-005, FR-006) |
| Parent behaviour training | Teaches parents skills | Strong in person [A1][C1]; probably-blinded ratings improve parenting, not ADHD symptoms [D1] | **Support**: grown-up mode and tips; not a training programme |
| Daily report card | Home-school goals | Moderate: teacher-rated symptoms g = 0.36 (7 studies, n = 272) [R2] | **Build** (FR-012) |
| Self-monitoring prompts | "Am I on task?" | Moderate, single-case designs [R3] | **Build** (FR-008) |
| Attention-training games / prescription digital therapeutics | Adaptive games | Limited on computer tests; with probably-blinded raters ADHD total SMD 0.20 and academic effects not significant [G1]; teacher and clinician ratings not significant [G3] | **Do not build** (device territory, weak transfer) |
| Mindfulness and breathing | Calming exercises | Limited, high heterogeneity [P2] | **Optional** calm corner, no claim |
| Movement breaks | Short physical activity | Moderate for activity itself (inhibitory control SMD -0.50) [P1]; untested as app prompts | **Build** (FR-007) |
| Focus / Pomodoro timers | Work and break cycles | Insufficient for children | Not used as a method |

Rationale: build the pieces that change the environment at the point of
performance (cues, visible time, immediate feedback, adult involvement) and
avoid stand-alone "brain training".

Alternatives considered: a game-first design (rejected: engagement-maximising
mechanics are a known risk, gaming-disorder symptoms correlate with ADHD
symptom severity, r about 0.30 [G4]).

## R2. Local-first or cloud?

Decision: local-first in Phase 1. Children's data needs parental consent and
special handling (COPPA amended rule, compliance by 22 Apr 2026 [L1]; GDPR
Art. 8 [L2]; UU 27/2022 Art. 25 [L3]). Keeping everything on the device avoids
accounts, consent flows and cross-border transfer for the first evaluation.
Alternative: cloud sync from day one (rejected for Phase 1; specified as FR-020).

## R3. Framework

Decision: plain ES modules, no framework, no build step. Small enough for a
strict CSP, fast on old tablets, and easy for agents to read and test.
Alternative: React + Vite (rejected for Phase 1: more supply-chain surface and
a build step for little gain at this size).

## R4. BDD tooling

Decision: Cucumber.js 13 with Playwright and Playwright's fake clock, so
"10 minutes pass" runs in milliseconds. Alternatives: playwright-bdd (good
option; Cucumber chosen for the plain Discovery-Formulation-Automation
vocabulary), Jest-only tests (rejected: not readable by parents and teachers).

## R5. Accessibility checks

Decision: axe-core inside the BDD run, failing on serious or critical findings.
Automated checks find only part of accessibility problems; a manual screen
reader pass (NVDA, VoiceOver, TalkBack) is still required before a pilot.

## R6. Hosting

Decision: GitHub Pages for Phase 1 (static, no backend, deployed by the CI
pipeline after all gates pass). Phase 2 moves to Azure Static Web Apps
Standard, which supports bring-your-own API backends and custom OpenID
Connect providers; the Free plan does not [Z1][Z2]. Note: Static Web Apps
pull-request preview environments are publicly reachable even for private
repositories, and linked backends are not attached to them [Z3][Z2], so
previews must use test data only.

## R7. Phase 2 API host

Decision: Azure Container Apps (consumption, scale to zero) as the linked
backend; it is documented as a Static Web Apps backend [Z4]. Functions Flex
Consumption is not listed among the supported bring-your-own Functions plans
(unverified for 2026; PoC item P-03).

## R8. Region

Decision: Southeast Asia for Azure OpenAI and AI Speech; neither is offered
in Indonesia Central today [Z5][Z6]. Cosmos DB location depends on the data
residency review (PoC item P-01): Indonesia Central keeps data in-country but
then AI calls cross a border; Southeast Asia keeps everything in one region.
Data Zone (APAC) deployments keep model processing inside APAC [Z7].

## R9. Parent identity

Decision: Microsoft Entra External ID (external tenant) for parents only,
added to Static Web Apps as a custom OpenID Connect provider [Z8][Z9]. External
ID has no age-gating feature; we avoid the need by never giving children
accounts and by recording guardian consent at parent sign-up (terms checkbox
plus a custom attribute). Azure AD B2C is no longer sold to new customers.

## R10. Generative AI (Phase 2, grown-ups only)

Decision: Azure OpenAI with structured outputs (JSON schema) and the default
content filters with Prompt Shields [Z10][Z11]. Prompts never contain the
child's nickname. The harm classifiers were trained and tested on eight
languages that do not include Indonesian [Z10]: an Indonesian evaluation set
is required before launch (PoC item P-04). The Microsoft Code of Conduct bans
companion chatbots and exploiting vulnerabilities due to age [Z12].

## PoC items (not verified in this build)

| ID | Item |
|---|---|
| P-01 | Data residency decision for family sync (Indonesia Central vs Southeast Asia) |
| P-02 | Moderated usability test with children and parents (SC-001, SC-002) |
| P-03 | Functions Flex Consumption as a Static Web Apps linked backend |
| P-04 | Content filter quality for Indonesian prompts |
| P-05 | Manual screen-reader pass on iOS, Android and Windows |
| P-06 | Evaluation design with teacher-rated or blinded outcomes before any benefit claim |

## Sources

- [A1] Wolraich et al., AAP Clinical Practice Guideline for ADHD, *Pediatrics* 2019. https://pmc.ncbi.nlm.nih.gov/articles/PMC7067282/
- [C1] CDC, Treatment of ADHD. https://www.cdc.gov/adhd/treatment/index.html
- [C2] CDC, Parent training in behavior management. https://www.cdc.gov/adhd/treatment/behavior-therapy.html
- [N1] NICE NG87, Recommendations. https://www.nice.org.uk/guidance/ng87/chapter/recommendations
- [B1] Barkley, 20 best principles of managing a child with ADHD (CADDAC/CADDRA 2025). https://adhdtreat.caddra.ca/wp-content/uploads/2025/01/Barkley-CADDAC-2025-treat.pdf
- [R1] Abikoff et al., organisational skills training RCT, 2013. https://pubmed.ncbi.nlm.nih.gov/22889336/
- [R2] Iznardo et al., daily report card meta-analysis, 2020. https://pubmed.ncbi.nlm.nih.gov/29135352/
- [R3] Mize et al., technology-based self-monitoring meta-analysis, 2022. https://colab.ws/articles/10.1111%2Fjcal.12639
- [D1] Daley et al., behavioural interventions meta-analysis, 2014. https://pubmed.ncbi.nlm.nih.gov/25062591/
- [M1] Deci, Koestner and Ryan, rewards and intrinsic motivation, 1999. https://pubmed.ncbi.nlm.nih.gov/10589297/
- [G1] Cortese et al., cognitive training meta-analysis, 2015. https://pubmed.ncbi.nlm.nih.gov/25721181/
- [G3] Allahim et al., adaptive game-based interventions, 2026. https://pubmed.ncbi.nlm.nih.gov/43097253
- [G4] Koncz et al., ADHD and gaming disorder, 2023. https://www.research.ed.ac.uk/en/publications/the-emerging-evidence-on-the-association-between-symptoms-of-adhd/
- [P1] Song et al., physical activity and executive function, 2023. https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0289732
- [P2] Shen et al., mindfulness meta-analysis, 2026. https://pubmed.ncbi.nlm.nih.gov/42819275/
- [L1] COPPA rule amendments, Federal Register, 2025. https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule
- [L2] GDPR Article 8. https://www.legislation.gov.uk/eur/2016/679/article/8/adopted
- [L3] UU 27/2022 Article 25. https://pasal.id/peraturan/uu/uu-no-27-tahun-2022/pasal-25
- [Z1] Static Web Apps plans. https://learn.microsoft.com/azure/static-web-apps/plans
- [Z2] Static Web Apps API support. https://learn.microsoft.com/azure/static-web-apps/apis-overview
- [Z3] Review pull requests in pre-production environments. https://learn.microsoft.com/azure/static-web-apps/review-publish-pull-requests
- [Z4] Container Apps as a Static Web Apps backend. https://learn.microsoft.com/azure/static-web-apps/apis-container-apps
- [Z5] Foundry Models region availability. https://learn.microsoft.com/azure/foundry/foundry-models/concepts/models-sold-directly-by-azure-region-availability
- [Z6] Speech service regions. https://learn.microsoft.com/azure/ai-services/speech-service/regions
- [Z7] Deployment types. https://learn.microsoft.com/azure/foundry/foundry-models/concepts/deployment-types
- [Z8] External ID overview. https://learn.microsoft.com/entra/external-id/customers/overview-customers-ciam
- [Z9] Static Web Apps custom authentication. https://learn.microsoft.com/azure/static-web-apps/authentication-custom
- [Z10] Default safety policies. https://learn.microsoft.com/azure/foundry/guardrails/default-safety-policies
- [Z11] Structured outputs. https://learn.microsoft.com/azure/foundry/openai/how-to/structured-outputs
- [Z12] Microsoft AI Code of Conduct. https://learn.microsoft.com/legal/ai-code-of-conduct
