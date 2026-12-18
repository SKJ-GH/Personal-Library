Feature: Novel series UI
  As a reader
  I want series books displayed in reading order
  So I can track progress through each series

  Background:
    Given the catalog has loaded
    When I switch to the "Novels" tab

  Scenario: Show novel summary and series navigation state
    Then the page heading should be "Novel Series"
    And the group label should be "Series" and count 2
    And the total book count should be 3
    And the read book count should be 1
    And the Top 100 summary should be hidden
    And the "Novels" navigation tab should be selected
    And the library search placeholder should be "Search series, title, or author..."

  Scenario: Display novel books in numeric reading order
    When I expand the "Series One" group
    Then the visible book titles should be:
      | First Volume |
      | Second Volume |
    And the "Series One" group should be "expanded"

  Scenario: Search novels by title
    When I search for "Second Volume"
    Then the visible book titles should be:
      | Second Volume |

  Scenario: Search novels by author
    When I search for "Dana Writer"
    Then the visible book titles should be:
      | First Volume |
      | Second Volume |

  Scenario: Search novels by series name
    When I search for "series two"
    Then the visible book titles should be:
      | Standalone Start |

  Scenario: Filter novels by latest revision
    When I select the Recent filter
    Then the visible book titles should be:
      | Standalone Start |
    And the Recent filter should be "on"

  Scenario: Keep library and novels search state separate
    When I search for "Series Two"
    And I switch to the "Library" tab
    Then the page heading should be "Personal Library"
    And the catalog should contain 4 titles
    When I search for "North"
    And I switch to the "Novels" tab
    Then the visible book titles should be:
      | Standalone Start |

  Scenario: Return to the library view
    When I switch to the "Library" tab
    Then the page heading should be "Personal Library"
    And the Top 100 summary should be visible
    And the "Library" navigation tab should be selected
