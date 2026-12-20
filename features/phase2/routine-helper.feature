@FR-021 @phase2 @wip
Feature: AI routine helper for grown-ups (Phase 2 - specified, not built)
  Uses Azure OpenAI with structured outputs and default content filters.
  It only talks to grown-ups, never to children, and never sees the child's name.

  Scenario: A grown-up gets a picture-step breakdown suggestion
    Given a grown-up is signed in
    When the grown-up asks for help breaking down "Clean your room"
    Then the helper suggests 3 to 7 short steps with minutes
    And nothing is saved until the grown-up accepts the steps

  Scenario: The helper declines medical questions
    Given a grown-up is signed in
    When the grown-up asks whether the child should change medication
    Then the helper declines and suggests talking to a clinician
