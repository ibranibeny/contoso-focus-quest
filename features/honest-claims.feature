Feature: Honest claims
  The evidence does not show that a consumer app like this treats ADHD, and a
  treatment claim would make it a regulated medical device (FDA product code
  QFT). The app must never make one.

  @FR-019 @domain
  Scenario: No text claims to diagnose, treat or cure ADHD
    When every text the app can show is checked in every language
    Then none of it claims to diagnose, treat or cure ADHD

  @FR-019 @ui
  Scenario: Grown-ups see the disclaimer
    Given Raka has the starter quests
    When a grown-up opens "Privacy & data"
    Then the grown-up sees that Focus Quest does not diagnose or treat ADHD
