@FR-020 @phase2 @wip
Feature: Optional family sync (Phase 2 - specified, not built)
  Runs on Azure: Static Web Apps + linked API on Container Apps + Cosmos DB,
  parent sign-in with Microsoft Entra External ID. Children never get accounts.

  Scenario: A parent syncs quests to a second device
    Given a parent account was created with recorded guardian consent
    When the parent signs in on a second device
    Then the quests and rewards appear on that device
    And no account exists for the child

  Scenario: Daily counts are deleted after the retention period
    Given family sync is on
    When a daily record is older than 30 days
    Then the record is removed from the cloud store
