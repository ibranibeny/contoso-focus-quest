@FR-009 @ui
Feature: Natural stopping points
  No endless feed and no autoplay. Finishing a quest is a natural place to stop,
  and a daily limit set by a grown-up ends screen time kindly (AAP 2026 policy
  on child-centred design).

  Scenario: Finishing a quest suggests a break from the screen
    Given Raka has the starter quests
    And Raka is on the "Pack your school bag" step of the "Morning quest"
    When Raka taps Done
    Then Raka sees the heading "Quest complete!"
    And Raka is told this is a great place to stop

  Scenario: The daily screen-time limit ends the session kindly
    Given Raka has the starter quests
    And a grown-up has set the daily screen time limit to 30 minutes
    When Raka uses the app for 30 minutes
    Then Raka sees the heading "Screen time is over for today"
    And opening the "Homework quest" shows the stop screen instead
