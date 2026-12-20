Feature: Calm and accessible screens
  Sensory safety and accessibility are requirements, not polish: no flashing,
  movement only when wanted, large named controls, WCAG 2.2 AA.

  @FR-016 @ui
  Scenario: Calm mode turns movement off
    Given Raka has the starter quests
    And a grown-up has turned on calm mode
    When Raka opens the "Homework quest"
    Then nothing on the screen is moving

  @FR-016 @domain
  Scenario: Sounds start switched off
    When a new device is set up
    Then sounds are off

  @FR-017 @ui @a11y
  Scenario Outline: Main screens have no serious accessibility problems
    Given Raka has the starter quests
    When an accessibility check runs on the <screen> screen
    Then it finds no serious or critical problems

    Examples:
      | screen    |
      | welcome   |
      | home      |
      | quest     |
      | rewards   |
      | calm      |
      | dashboard |
      | report    |
