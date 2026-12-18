const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('node:assert/strict');

Given('the catalog has loaded', async function () {
  await this.page.waitForFunction(
    () => document.querySelector('#statusText')?.textContent.startsWith('Synced at')
  );
});

When('I search for {string}', async function (query) {
  await this.page.locator('#searchInput').fill(query);
});

When('I clear the search', async function () {
  await this.page.locator('#searchInput').fill('');
});

When('I select the Top 100 Only filter', async function () {
  await this.page.locator('#top100Toggle').click();
});

When('I select the Recent filter', async function () {
  await this.page.locator('#recentToggle').click();
});

When('I select Expand All', async function () {
  await this.page.locator('#expandAllBtn').click();
});

When('I expand the {string} group', async function (name) {
  const group = this.page.locator('#shelfList details.shelf').filter({
    has: this.page.locator('.shelf-name', { hasText: name })
  });
  await group.locator('summary').click();
});

When('I switch to the {string} tab', async function (tab) {
  await this.page.locator(tab === 'Library' ? '#tabLibrary' : '#tabNovels').click();
});

When('I reload the application', async function () {
  await this.page.reload();
  await this.page.waitForFunction(
    () => document.querySelector('#statusText')?.textContent.startsWith('Synced at')
  );
});

When('I set the viewport to {int} by {int}', async function (width, height) {
  await this.page.setViewportSize({ width, height });
});

Then('the page heading should be {string}', async function (heading) {
  assert.equal(await this.page.locator('#pageTitle').textContent(), heading);
});

Then('the visible book titles should be:', async function (dataTable) {
  const expected = dataTable.raw().map(row => row[0]);
  const titles = await this.page.locator('#shelfList .book-title:visible').allTextContents();
  assert.deepEqual(titles, expected);
});

Then('the visible shelf names should be:', async function (dataTable) {
  const expected = dataTable.raw().map(row => row[0]);
  const names = await this.page.locator('#shelfList .shelf-name').allTextContents();
  assert.deepEqual(names, expected);
});

Then('the catalog should contain {int} titles', async function (count) {
  assert.equal(await this.page.locator('#shelfList .book-title').count(), count);
});

Then('the empty message should be {string}', async function (message) {
  assert.equal(await this.page.locator('.empty-state').textContent(), message);
});

Then('the total book count should be {int}', async function (count) {
  assert.equal(await this.page.locator('#statTotal').textContent(), String(count));
});

Then('the read book count should be {int}', async function (count) {
  assert.equal(await this.page.locator('#statReadCount').textContent(), String(count));
});

Then('the group label should be {string} and count {int}', async function (label, count) {
  assert.equal(await this.page.locator('#statGroupLabel').textContent(), label);
  assert.equal(await this.page.locator('#statGroups').textContent(), String(count));
});

Then('the Top 100 count should be {int}', async function (count) {
  assert.equal(await this.page.locator('#statTop100').textContent(), String(count));
});

Then('the Top 100 progress width should be {string}', async function (width) {
  assert.equal(await this.page.locator('#top100Bar').evaluate(element => element.style.width), width);
});

Then('read indicators should appear {int} times', async function (count) {
  assert.equal(await this.page.locator('svg[aria-label="Read"]').count(), count);
});

Then('the {string} reading progress should be {string}', async function (name, width) {
  const group = this.page.locator('#shelfList details.shelf').filter({
    has: this.page.locator('.shelf-name', { hasText: name })
  });
  assert.equal(
    await group.locator('.shelf-progress-fill').evaluate(element => element.style.width),
    width
  );
});

Then('the read book should have completed styling', async function () {
  assert.equal(await this.page.locator('#shelfList .spine-row.is-read').count(), 1);
});

Then('the catalog legend should list Top 100, Recent, and Standard', async function () {
  const legend = this.page.locator('#shelfList .spine-legend').first();
  const labels = await legend.locator('.legend-item').allTextContents();
  assert.deepEqual(labels, ['Top 100', 'Recent', 'Standard']);
});

Then('the Top 100 filter should be {string}', async function (state) {
  assert.equal(
    await this.page.locator('#top100Toggle').getAttribute('aria-pressed'),
    state === 'on' ? 'true' : 'false'
  );
});

Then('the Recent filter should be {string}', async function (state) {
  assert.equal(
    await this.page.locator('#recentToggle').getAttribute('aria-pressed'),
    state === 'on' ? 'true' : 'false'
  );
});

Then('all shelves should be expanded', async function () {
  const shelves = this.page.locator('#shelfList details.shelf');
  assert.ok(await shelves.count() > 0);
  for (const shelf of await shelves.all()) {
    assert.equal(await shelf.getAttribute('open') !== null, true);
  }
});

Then('all shelves should be collapsed', async function () {
  for (const shelf of await this.page.locator('#shelfList details.shelf').all()) {
    assert.equal(await shelf.getAttribute('open'), null);
  }
});

Then('the {string} group should be {string}', async function (name, state) {
  const group = this.page.locator('#shelfList details.shelf').filter({
    has: this.page.locator('.shelf-name', { hasText: name })
  });
  assert.equal(await group.count(), 1);
  assert.equal(await group.getAttribute('open') !== null, state === 'expanded');
});

Then('the expand control should say {string}', async function (label) {
  assert.equal(await this.page.locator('#expandAllBtn').textContent(), label);
});

Then('the {string} navigation tab should be selected', async function (tab) {
  const locator = this.page.locator(tab === 'Library' ? '#tabLibrary' : '#tabNovels');
  assert.equal(await locator.getAttribute('aria-current'), 'page');
  assert.ok(await locator.getAttribute('class').then(value => value.split(/\s+/).includes('active')));
});

Then('the Top 100 summary should be visible', async function () {
  assert.equal(await this.page.locator('#statTop100Card').isVisible(), true);
});

Then('the Top 100 summary should be hidden', async function () {
  assert.equal(await this.page.locator('#statTop100Card').isVisible(), false);
});

Then('the library search placeholder should be {string}', async function (placeholder) {
  assert.equal(await this.page.locator('#searchInput').getAttribute('placeholder'), placeholder);
});
