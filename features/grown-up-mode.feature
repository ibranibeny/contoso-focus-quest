Feature: Grown-up mode
  Parent training is the core of behavioural treatment for this age group
  (AAP 2019, CDC). The grown-up sets up quests and rewards and sees progress;
  the child cannot change them.

  @FR-010 @ui
  Scenario: Grown-up mode stays locked after a wrong answer
    Given Raka has the starter quests
    When someone opens grown-up mode and answers the grown-up check wrongly
    Then grown-up mode is still locked

  @FR-010 @ui
  Scenario: The dashboard shows today's progress
    Given Raka has the starter quests
    And Raka finished the "Morning quest" today
    When a grown-up opens grown-up mode
    Then the dashboard shows "5/5" for the "Morning quest"
    And the dashboard shows 5 stars today

  @FR-011 @ui
  Scenario: A grown-up adds a step to a quest
    Given Raka has the starter quests
    When a grown-up adds the step "Feed the cat" for 3 minutes to the "Morning quest"
    Then the "Morning quest" has 6 steps
    And the last step of the "Morning quest" is "Feed the cat"

  @FR-011 @ui
  Scenario: Minutes must be sensible
    Given Raka has the starter quests
    When a grown-up sets the first step of the "Morning quest" to 90 minutes
    Then the editor explains "Minutes must be a whole number from 1 to 60."
    And the "Morning quest" still starts with a 3 minute step
