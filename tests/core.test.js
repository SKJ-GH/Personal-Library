const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../core.js');

test('parseCSV supports commas and escaped quotes in quoted fields', () => {
  assert.deepEqual(
    core.parseCSV('Shelf,Book Name,Author\r\n"Mystery & Adventure","The ""Best"" Book","Smith, Jane"\r\n'),
    [
      ['Shelf', 'Book Name', 'Author'],
      ['Mystery & Adventure', 'The "Best" Book', 'Smith, Jane']
    ]
  );
});

test('parseCSV handles LF, CRLF, blank lines, and trailing fields', () => {
  assert.deepEqual(
    core.parseCSV('A,B\n1,2\n\r\n3,\n'),
    [['A', 'B'], ['1', '2'], ['3', '']]
  );
});

test('parseBoolRead accepts documented truthy values only', () => {
  for (const value of ['Yes', 'TRUE', '1', ' read ', 'Read']) {
    assert.equal(core.parseBoolRead(value), true);
  }
  for (const value of ['', 'No', 'false', '0', null, undefined]) {
    assert.equal(core.parseBoolRead(value), false);
  }
});

test('csvToBooks defaults shelf, revision, rank, and read safely', () => {
  const books = core.csvToBooks('Shelf,Book Name,Author,Top 100,Top 100 Rank,Revision,Read\n,,Missing title,Yes,4,7,Yes\nDrama,Book Two,,No,, ,true');
  assert.deepEqual(books, [{
    shelf: 'Drama',
    title: 'Book Two',
    author: '',
    top100: false,
    rank: null,
    revision: 1,
    read: true
  }]);
});

test('csvToBooks derives top 100 from rank or explicit column', () => {
  const books = core.csvToBooks('Shelf,Book Name,Top 100,Top 100 Rank\nA,Ranked,No,#12\nB,Explicit,Yes,\nC,Standard,No,');
  assert.equal(books[0].top100, true);
  assert.equal(books[0].rank, 12);
  assert.equal(books[1].top100, true);
  assert.equal(books[2].top100, false);
});

test('csvToBooks returns empty for missing required headers or malformed content', () => {
  assert.deepEqual(core.csvToBooks('Title,Author\nOnly a title,Someone'), []);
  assert.deepEqual(core.csvToBooks('Shelf,Book Name\n'), []);
});

test('csvToNovels parses decimal or prefixed book numbers and fallbacks', () => {
  const novels = core.csvToNovels('Series,Book #,Book Name,Author,Revision,Read\nSaga,2.5,Second Half,Jane,4,Read\n,unknown,Unknown Book,,,\n');
  assert.equal(novels[0].bookNum, 2.5);
  assert.equal(novels[0].revision, 4);
  assert.equal(novels[0].read, true);
  assert.equal(novels[1].series, 'Standalone');
  assert.equal(novels[1].bookNum, null);
  assert.equal(novels[1].revision, 1);
});

test('csvToNovels returns empty for missing required headers', () => {
  assert.deepEqual(core.csvToNovels('Book Name,Author\nA,Someone'), []);
});

test('getLatestRevision handles empty lists and missing revisions', () => {
  assert.equal(core.getLatestRevision([]), 1);
  assert.equal(core.getLatestRevision(null), 1);
  assert.equal(core.getLatestRevision([{ revision: 2 }, {}, { revision: 7 }]), 7);
});

test('escapeHtml neutralizes markup and buildSeriesAuthorSubtitle deduplicates', () => {
  assert.equal(core.escapeHtml('<b x="y">&'), '&lt;b x=&quot;y&quot;&gt;&amp;');
  assert.equal(
    core.buildSeriesAuthorSubtitle([{ author: 'Jane' }, { author: 'Jane' }, { author: '' }, { author: 'John' }]),
    'Jane, John'
  );
});
