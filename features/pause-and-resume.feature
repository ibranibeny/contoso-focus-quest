Feature: Pause and resume a quest
  Life interrupts routines. A grown-up can pause a quest, and the child
  carries on later the same day from the same step without losing stars.
  Evidence: family request; predictable routines (NICE NG87, CDC).

  Background:
    Given Raka has the starter quests

  @FR-023 @ui
  Scenario: A grown-up pauses the quest Raka is on
    Given Raka is on the "Do 5 maths problems" step of the "Homework quest"
    When a grown-up pauses the "Homework quest"
    Then the "Homework quest" shows as paused on the home screen

  @FR-024 @ui
  Scenario: A paused quest carries on where it stopped
    Given Raka has been on "Do 5 maths problems" of the "Homework quest" for 4 minutes with the timer running
    And a grown-up pauses the "Homework quest"
    When Raka carries on with the quest 90 minutes later
    Then Raka is welcomed back at "Do 5 maths problems" with the full 10 minutes
    And the stars Raka earned before the pause are kept
