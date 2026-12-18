const { When, Then } = require('@cucumber/cucumber');
const assert = require('node:assert/strict');

When('I toggle the theme', async function () {
  await this.page.locator('#themeBtn').click();
});

When('I open version history', async function () {
  await this.page.locator('#versionBtn').click();
});

When('I close version history', async function () {
  await this.page.locator('#closeChangelogBtn').click();
});

When('I set sync to offline and sync again', async function () {
  this.syncMode = 'offline';
  await this.page.locator('#syncBtn').click();
  await this.page.waitForFunction(
    () => !document.querySelector('#syncBtn').disabled &&
      document.querySelector('#statusText')?.textContent.startsWith('Offline / cached')
  );
});

Then('the theme should be {string}', async function (theme) {
  assert.equal(await this.page.locator('html').getAttribute('data-theme'), theme);
});

Then('the dark mode control should offer {string}', async function (mode) {
  assert.equal(await this.page.locator('#themeBtn').getAttribute('title'), `Switch to ${mode} Mode`);
});

Then('the version history dialog should be open', async function () {
  assert.equal(await this.page.locator('#changelogModal').evaluate(dialog => dialog.open), true);
});

Then('the version history dialog should be closed', async function () {
  assert.equal(await this.page.locator('#changelogModal').evaluate(dialog => dialog.open), false);
});

Then('the version history should contain {int} releases', async function (count) {
  assert.equal(await this.page.locator('#changelogBody .release-item').count(), count);
});

Then('the version history should include {string}', async function (release) {
  assert.ok(await this.page.locator('#changelogBody').textContent().then(text => text.includes(release)));
});

Then('the offline cached status should be shown', async function () {
  assert.match(await this.page.locator('#statusText').textContent(), /^Offline \/ cached/);
});

Then('the catalog data should remain visible', async function () {
  assert.equal(await this.page.locator('#statTotal').textContent(), '4');
  assert.equal(await this.page.locator('#shelfList .book-title').count(), 4);
});

Then('the page should fit within the viewport', async function () {
  const dimensions = await this.page.evaluate(() => ({
    documentWidth: document.documentElement.scrollWidth,
    viewportWidth: document.documentElement.clientWidth
  }));
  assert.ok(
    dimensions.documentWidth <= dimensions.viewportWidth,
    `document width ${dimensions.documentWidth}px exceeds viewport ${dimensions.viewportWidth}px`
  );
});

Then('the bottom navigation should remain fixed to the viewport bottom', async function () {
  const bounds = await this.page.locator('.bottom-nav').boundingBox();
  const viewportHeight = await this.page.evaluate(() => window.innerHeight);
  assert.ok(bounds);
  assert.ok(Math.abs(bounds.y + bounds.height - viewportHeight) <= 1);
});
