Feature: Immediate praise, predictable stars and grown-up approved rewards
  Token economies work inside behavioural programmes when feedback is
  immediate and rewards are real-life privileges agreed with a grown-up.
  Random "mystery" rewards are deliberately excluded.

  @FR-004 @ui
  Scenario: A finished step is praised by name and earns a star at once
    Given Raka has the starter quests
    And Raka has 0 stars
    And Raka is on the "Clear your desk" step of the "Homework quest"
    When Raka taps Done
    Then Raka sees praise that names "Clear your desk" within 1 second
    And Raka's star balance is 1

  @FR-005 @domain
  Scenario Outline: Stars follow the fade plan a grown-up chose
    Given a grown-up has set the fade plan to <per> steps per star
    When the child completes <done> steps
    Then the child has earned <stars> stars

    Examples:
      | per | done | stars |
      | 1   | 3    | 3     |
      | 2   | 3    | 1     |
      | 2   | 4    | 2     |
      | 3   | 7    | 2     |

  @FR-005 @domain
  Scenario: Rewards never depend on chance
    When the reward rules are checked for randomness
    Then no random numbers are used to decide stars or rewards

  @FR-006 @ui
  Scenario: A grown-up approves a swap
    Given Raka has the starter quests
    And Raka has 12 stars
    When Raka asks to swap stars for "Choose the dessert"
    And a grown-up answers the grown-up check correctly
    Then Raka's star balance is 2

  @FR-006 @ui
  Scenario: Without a grown-up nothing is swapped
    Given Raka has the starter quests
    And Raka has 12 stars
    When Raka asks to swap stars for "Choose the dessert"
    And the grown-up check is cancelled
    Then Raka's star balance is 12

  @FR-006 @ui
  Scenario: A reward that costs more than Raka has cannot be swapped yet
    Given Raka has the starter quests
    And Raka has 12 stars
    When Raka looks at the reward "Trip to the park"
    Then the reward says "13 more to go"
    And its swap button is disabled
