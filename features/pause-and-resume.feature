Feature: Pause and resume a quest
  Life interrupts routines. A grown-up can pause a quest, and the child
  carries on later the same day from the same step without losing stars.
  Evidence: family request; predictable routines (NICE NG87, CDC).

  Background:
    Given Raka has the starter quests

  @FR-023 @wip @ui
  Scenario: A grown-up pauses the quest Raka is on
    Given Raka is on the "Do 5 maths problems" step of the "Homework quest"
    When a grown-up pauses the "Homework quest"
    Then the "Homework quest" shows as paused on the home screen

  @FR-024 @wip @ui
  Scenario: A paused quest carries on where it stopped
    Given Raka paused the "Homework quest" on the "Do 5 maths problems" step
    When Raka resumes the quest later the same day
    Then Raka sees "Do 5 maths problems" as the step to do now
    And the stars Raka earned before the pause are kept
