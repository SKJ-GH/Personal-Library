Feature: Personal library UI
  As a reader
  I want the library catalog and its controls to work
  So I can browse and track my books

  Background:
    Given the catalog has loaded

  Scenario: Show catalog summary and collapsed shelves
    Then the page heading should be "Personal Library"
    And the total book count should be 4
    And the read book count should be 1
    And the group label should be "Shelves" and count 2
    And the Top 100 count should be 2
    And the Top 100 progress width should be "2%"
    And the visible shelf names should be:
      | North Shelf |
      | South Shelf |
    And all shelves should be collapsed

  Scenario: Validate spine legend and reading progress
    When I select Expand All
    Then read indicators should appear 1 times
    And the read book should have completed styling
    And the "North Shelf" reading progress should be "50%"
    And the "South Shelf" reading progress should be "0%"
    And the catalog legend should list Top 100, Recent, and Standard

  Scenario: Expand one shelf and show read status
    When I expand the "North Shelf" group
    Then the "North Shelf" group should be "expanded"
    And the visible book titles should be:
      | Alpha Title |
      | Bravo Story |
    And the read book count should be 1

  Scenario: Search titles without regard to case
    When I search for "cHaRlIe"
    Then the visible book titles should be:
      | Charlie Tale |
    And the visible shelf names should be:
      | South Shelf |

  Scenario: Search by author across shelves
    When I search for "Avery Author"
    Then the visible book titles should be:
      | Alpha Title |
      | Charlie Tale |

  Scenario: Search by shelf
    When I search for "north shelf"
    Then the visible book titles should be:
      | Alpha Title |
      | Bravo Story |

  Scenario: Show an empty state for unmatched search
    When I search for "not in this library"
    Then the empty message should be "No books match your current filter."

  Scenario: Clear search and restore all books
    When I search for "Charlie"
    And I clear the search
    Then the catalog should contain 4 titles
    And all shelves should be collapsed

  Scenario: Filter to Top 100 titles
    When I select the Top 100 Only filter
    Then the Top 100 filter should be "on"
    And the visible book titles should be:
      | Alpha Title |
      | Charlie Tale |

  Scenario: Filter to the latest revision
    When I select the Recent filter
    Then the Recent filter should be "on"
    And the visible book titles should be:
      | Bravo Story |
      | Charlie Tale |

  Scenario: Combine Top 100 and Recent filters
    When I select the Top 100 Only filter
    And I select the Recent filter
    Then the visible book titles should be:
      | Charlie Tale |

  Scenario: Search and filters can be cleared independently
    When I select the Top 100 Only filter
    And I select the Recent filter
    And I select the Recent filter
    Then the Top 100 filter should be "on"
    And the Recent filter should be "off"
    And the visible book titles should be:
      | Alpha Title |
      | Charlie Tale |

  Scenario: Expand and collapse all shelves
    When I select Expand All
    Then all shelves should be expanded
    And the expand control should say "Collapse All"
    When I select Expand All
    Then all shelves should be collapsed
    And the expand control should say "Expand All"

  Scenario: Search results automatically open matching shelves
    When I search for "Bravo"
    Then the "North Shelf" group should be "expanded"
