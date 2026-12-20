---
description: Monthly check of key ADHD guidance pages; opens an issue when guidance relevant to research.md may have changed.
on:
  schedule:
    - cron: "0 2 1 * *"
  workflow_dispatch:
permissions:
  contents: read
  issues: read
engine: copilot
tools:
  github:
    toolsets: [default]
  web-fetch:
network:
  allowed:
    - defaults
    - "www.nice.org.uk"
    - "www.cdc.gov"
    - "pmc.ncbi.nlm.nih.gov"
    - "pubmed.ncbi.nlm.nih.gov"
    - "www.fda.gov"
safe-outputs:
  create-issue:
    title-prefix: "[evidence-watch] "
    labels: [evidence]
    max: 1
    expires: 30d
timeout-minutes: 15
---

# Evidence watch

Compare the guidance that `specs/001-focus-quest/research.md` relies on with
the current pages:

- NICE NG87 recommendations (https://www.nice.org.uk/guidance/ng87/chapter/recommendations)
- CDC ADHD treatment and parent training pages (https://www.cdc.gov/adhd/treatment/index.html)
- AAP clinical practice guideline (https://pmc.ncbi.nlm.nih.gov/articles/PMC7067282/)
- FDA general wellness guidance (https://www.fda.gov/regulatory-information/search-fda-guidance-documents/general-wellness-policy-low-risk-devices)

If a page shows a newer update date or changed advice that affects a decision
in `research.md`, open one issue that quotes the change briefly, names the
affected FRs and evidence levels, and suggests whether the spec should change.
Report evidence for and against equally. Do not label the issue
`requirement`; a human decides whether it becomes one. If nothing changed, do
nothing.
