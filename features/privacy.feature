Feature: Privacy by design
  Children's data needs parental consent and special care (COPPA, GDPR Art. 8,
  Indonesia's PDP Law Art. 25). The prototype avoids the problem: no accounts,
  no analytics, no network - everything stays on the device.

  @FR-013 @ui
  Scenario: Nothing leaves the device
    Given Raka has the starter quests
    When Raka finishes the "Morning quest"
    Then the app has not contacted any other website

  @FR-014 @domain
  Scenario Outline: Only a nickname is kept
    When the nickname "<typed>" is saved
    Then the stored nickname is "<kept>"

    Examples:
      | typed                       | kept                 |
      | Raka                        | Raka                 |
      | Raka raka@example.com       | Raka                 |
      | Raka 2016                   | Raka                 |
      | Dewi Ayu Lestari Kusumawati | Dewi Ayu Lestari Kus |

  @FR-014 @domain
  Scenario: The stored data has no health, contact or location fields
    When a full day of use is stored
    Then the stored data has no diagnosis, medication, contact or location fields

  @FR-015 @ui
  Scenario: The demo never touches a family's own data
    Given Raka has the starter quests
    And Raka has 3 stars
    When a visitor opens the sample-data demo on the same device and resets it
    Then Raka's own data is unchanged
    And the demo shows its sample data

  @FR-015 @ui
  Scenario: A grown-up deletes everything
    Given Raka has the starter quests
    When a grown-up deletes all data
    Then nothing about Raka is stored on the device
    And the welcome screen is shown
