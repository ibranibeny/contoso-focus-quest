Feature: English and Bahasa Indonesia

  @FR-018 @ui
  Scenario: A grown-up switches the app to Bahasa Indonesia
    Given Raka has the starter quests
    And a grown-up has set the language to Bahasa Indonesia
    When Raka opens the app
    Then Raka sees the heading "Halo Raka! Pilih misi."
    And the page language is "id"

  @FR-018 @domain
  Scenario: Every English text has an Indonesian translation
    When the translations are compared
    Then every English text also exists in Bahasa Indonesia
