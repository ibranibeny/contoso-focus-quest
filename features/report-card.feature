@FR-012 @ui
Feature: Daily report card for home and school
  Daily report cards reduced teacher-rated ADHD symptoms in a meta-analysis
  (Hedges' g = 0.36). The app prepares the card from today's own data; the
  teacher column stays blank. Nothing is sent anywhere.

  Background:
    Given Raka has the starter quests

  Scenario: Goals are marked from today's progress
    Given Raka finished the "Morning quest" today
    When a grown-up opens the daily report card
    Then the goal "Finished the Morning quest" is marked "Yes"
    And the goal "Finished the Homework quest" is marked "Not yet"

  Scenario: A card has no more than three goals
    When a grown-up opens the daily report card
    And the grown-up also ticks "Used a brain break to reset"
    Then 3 goals are ticked
