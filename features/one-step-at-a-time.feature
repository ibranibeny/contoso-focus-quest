@FR-001 @FR-002 @ui
Feature: One step at a time
  Children with ADHD traits do better when the next action is visible at the
  point of performance and the rest of the list stays out of sight.
  Evidence: Barkley's principles (external cues at the point of performance);
  NICE NG87 and CDC advice on predictable routines.

  Background:
    Given Raka has the starter quests

  Scenario: Only the current step and the next step are shown
    When Raka opens the "Homework quest"
    Then Raka sees "Clear your desk" as the step to do now
    And Raka sees "Do 5 maths problems" as the next step
    And no later step of the "Homework quest" is shown

  Scenario: Finishing a step moves the next step into "now"
    Given Raka is on the "Clear your desk" step of the "Homework quest"
    When Raka taps Done
    Then Raka sees "Do 5 maths problems" as the step to do now
    And Raka sees "Brain break" as the next step

  Scenario: The last step says it is the last one
    Given Raka is on the "Pick a bedtime story" step of the "Bedtime quest"
    When Raka opens the "Bedtime quest"
    Then Raka is told this is the last step
