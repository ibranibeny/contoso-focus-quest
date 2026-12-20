@FR-007 @ui
Feature: Brain breaks
  Short bouts of physical activity are associated with better inhibitory
  control in children with ADHD (meta-analysis, PLOS ONE 2023). The app offers
  a one-minute movement break and always brings the child back to the same step.

  Background:
    Given Raka has the starter quests
    And a grown-up has set brain breaks after 10 minutes and check-ins off
    And Raka is on the "Do 5 maths problems" step of the "Homework quest"

  Scenario: A movement break is offered after 10 minutes of focus
    When Raka starts the timer
    And 10 minutes pass
    Then Raka is offered a brain break

  Scenario: The break shows a move and a one-minute timer, then returns to the same step
    When Raka starts the timer
    And 10 minutes pass
    And Raka starts the brain break
    Then Raka sees a movement to do with a one-minute timer
    When Raka says "I'm back!"
    Then Raka sees "Do 5 maths problems" as the step to do now

  Scenario: Raka can take a break at any time
    When Raka asks for a move break
    Then Raka sees a movement to do with a one-minute timer
