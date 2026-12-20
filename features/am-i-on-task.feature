@FR-008 @ui
Feature: Am I on task?
  Technology-based self-monitoring prompts improved on-task behaviour in
  single-case studies (meta-analysis, 2022). Answers are counted for the
  grown-up and never cost stars: no penalty, no shaming.

  Background:
    Given Raka has the starter quests
    And Raka has 12 stars
    And a grown-up has set check-ins to every 5 minutes
    And Raka is on the "Do 5 maths problems" step of the "Homework quest"

  Scenario: A check-in appears during a focus step
    When Raka starts the timer
    And 5 minutes pass
    Then Raka is asked "Quick check: am I on task?"

  Scenario Outline: Every answer is counted and none costs stars
    When Raka starts the timer
    And 5 minutes pass
    And Raka answers "<answer>"
    Then Raka's star balance is 12
    And the grown-up dashboard counts 1 "<counter>" check-in

    Examples:
      | answer           | counter        |
      | Yes, I'm working | On task        |
      | I got distracted | Distracted     |
      | I need help      | Asked for help |
