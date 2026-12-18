Feature: Application chrome and preferences
  As a reader
  I want accessible navigation and display controls
  So the catalog remains comfortable to use

  Scenario: Toggle dark mode and persist the preference
    Then the theme should be "light"
    When I toggle the theme
    Then the theme should be "dark"
    And the dark mode control should offer "Light"
    When I reload the application
    Then the theme should be "dark"
    When I toggle the theme
    Then the theme should be "light"

  Scenario: Open and close version history
    When I open version history
    Then the version history dialog should be open
    And the version history should contain 6 releases
    And the version history should include "iOS Top Utility Bar"
    When I close version history
    Then the version history dialog should be closed

  Scenario: Keep the UI within a mobile viewport
    When I set the viewport to 375 by 812
    Then the page should fit within the viewport
    And the bottom navigation should remain fixed to the viewport bottom

  Scenario: Keep the UI within a desktop viewport
    When I set the viewport to 1440 by 900
    Then the page should fit within the viewport
    And the bottom navigation should remain fixed to the viewport bottom
