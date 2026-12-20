@FR-003 @ui
Feature: Seeing time pass
  A shrinking picture makes time visible, so the child does not have to keep
  it in mind ("make time physical" - Barkley). Sounds stay off unless a
  grown-up turns them on.

  Background:
    Given Raka has the starter quests
    And Raka is on the "Do 5 maths problems" step of the "Homework quest"

  Scenario: The time picture shrinks as time passes
    When Raka starts the timer
    And 4 minutes pass
    Then the timer says "6 min left"
    And the time picture is 60% full

  Scenario: Pausing freezes the time picture
    When Raka starts the timer
    And 2 minutes pass
    And Raka pauses the timer
    And 3 minutes pass
    Then the timer says "8 min left"

  Scenario: Time is up with a calm message and no alarm
    When Raka starts the timer
    And 10 minutes pass
    Then Raka sees the message "Time's up! Finish up, then tap Done."
    And no sound has been played
