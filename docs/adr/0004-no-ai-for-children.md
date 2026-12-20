# ADR 0004: No generative AI in conversation with children

- Status: accepted (2026-12-19)
- Context: regulators and child-rights bodies flag risks of AI companions for
  children (FTC inquiry, September 2025; UNICEF Guidance on AI and Children 3.0,
  December 2025). Microsoft's AI Code of Conduct bans companion chatbots and
  exploiting vulnerabilities due to age.
- Decision: the child experience has no generative AI. A Phase 2 helper serves
  grown-ups only, with structured output, default content filters, no child
  identifiers in prompts and refusal of medical questions.
- Consequences: no "chat with Kiko". Read-aloud uses on-device voices in Phase 1
  and neural text-to-speech (not a chatbot) in Phase 2.
