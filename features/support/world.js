const { After, AfterAll, Before, BeforeAll, World, setWorldConstructor } = require('@cucumber/cucumber');
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { catalogCsv, novelsCsv } = require('./fixtures');

const appRoot = path.resolve(__dirname, '../..');
let browser;
let server;
let appUrl;

function startStaticServer() {
  return new Promise((resolve, reject) => {
    server = http.createServer((request, response) => {
      const requestPath = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      const relativePath = requestPath === '/' ? 'index.html' : requestPath.slice(1);
      const filePath = path.resolve(appRoot, relativePath);

      if (!filePath.startsWith(`${appRoot}${path.sep}`)) {
        response.writeHead(403).end('Forbidden');
        return;
      }

      fs.readFile(filePath, (error, content) => {
        if (error) {
          response.writeHead(404).end('Not found');
          return;
        }

        const contentType = filePath.endsWith('.js')
          ? 'text/javascript'
          : filePath.endsWith('.json')
            ? 'application/json'
            : filePath.endsWith('.png')
              ? 'image/png'
              : 'text/html';
        response.writeHead(200, { 'content-type': `${contentType}; charset=utf-8` });
        response.end(content);
      });
    });

    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      appUrl = `http://127.0.0.1:${server.address().port}/`;
      resolve();
    });
  });
}

class LibraryWorld extends World {
  async openApp() {
    this.context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      serviceWorkers: 'block'
    });
    this.page = await this.context.newPage();
    this.pageErrors = [];
    this.page.on('pageerror', error => this.pageErrors.push(error.message));

    await this.page.route('https://docs.google.com/**', async route => {
      if (this.syncMode === 'offline') {
        await route.abort();
        return;
      }

      const sheet = new URL(route.request().url()).searchParams.get('sheet');
      const body = sheet === 'Catalog' ? catalogCsv : novelsCsv;
      await route.fulfill({
        status: 200,
        contentType: 'text/csv',
        body
      });
    });

    await this.page.goto(appUrl);
    await this.page.waitForFunction(
      () => document.querySelector('#statusText')?.textContent.startsWith('Synced at'),
      { timeout: 10000 }
    );
  }
}

setWorldConstructor(LibraryWorld);

BeforeAll(async function () {
  await startStaticServer();
  browser = await chromium.launch({ headless: true });
});

Before(async function () {
  this.syncMode = 'online';
  await this.openApp();
});

After(async function ({ result }) {
  if (result?.status === 'PASSED' && this.pageErrors?.length > 0) {
    assert.deepEqual(this.pageErrors, [], 'the page should not emit JavaScript errors');
  }
  await this.context?.close();
});

AfterAll(async function () {
  await browser?.close();
  if (server) {
    await new Promise((resolve, reject) => {
      server.close(error => error ? reject(error) : resolve());
    });
  }
});
