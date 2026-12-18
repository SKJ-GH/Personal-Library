Feature: Catalog synchronization
  As a reader
  I want catalog data to remain available when sync is unavailable
  So I can continue browsing offline

  Scenario: Preserve the loaded catalog when a later sync fails
    Given the catalog has loaded
    When I set sync to offline and sync again
    Then the offline cached status should be shown
    And the catalog data should remain visible
