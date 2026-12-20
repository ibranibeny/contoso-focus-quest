@FR-022 @phase2 @wip
Feature: Natural read-aloud voices (Phase 2 - specified, not built)
  Uses Azure AI Speech neural voices through a short-lived token from the API,
  so no key ever reaches the browser.

  Scenario: A step is read aloud in Bahasa Indonesia
    Given read-aloud is on and the language is Bahasa Indonesia
    When Raka taps "Read to me"
    Then the step is spoken with an Indonesian neural voice
