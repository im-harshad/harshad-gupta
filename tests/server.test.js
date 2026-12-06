const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../server');
const { escapeHtml, sanitizeHeaderText } = require('../routes/contact');

describe('Security & Sanitization Helpers', () => {
  it('escapeHtml escapes HTML special characters', () => {
    const raw = `<script>alert("xss")</script> & 'test'`;
    const escaped = escapeHtml(raw);
    assert.equal(
      escaped,
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;test&#39;'
    );
  });

  it('sanitizeHeaderText strips CR/LF characters and trims', () => {
    const raw = "  Harshad\r\nBcc: attacker@evil.com  ";
    assert.equal(sanitizeHeaderText(raw), 'Harshad Bcc: attacker@evil.com');
  });
});

describe('Portfolio Express Server & Contact API', () => {
  let server;
  let baseUrl;

  before(async () => {
    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('GET /api/health returns ok status', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.ok(body.timestamp);
  });

  it('GET / serves index.html with portfolio content', async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /Harshad Gupta/);
    assert.match(html, /EasyTracker/);
    assert.match(html, /LeadFlow/);
    assert.match(html, /LocalLink/);
    assert.match(html, /SwaadSetu/);
    assert.match(html, /Watcho/);
  });

  it('GET static assets (favicon, portrait, resume) return 200', async () => {
    const paths = [
      '/favicon.svg',
      '/assets/images/harshadg.png',
      '/assets/resume/Harshad%20Gupta.pdf',
      '/css/style.css',
      '/css/responsive.css',
      '/js/main.js',
    ];
    for (const p of paths) {
      const res = await fetch(`${baseUrl}${p}`);
      assert.equal(res.status, 200, `Expected 200 for ${p}`);
    }
  });

  it('POST /api/contact rejects missing required fields', async () => {
    const res = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Jane' }),
    });
    assert.equal(res.status, 400);
    const data = await res.json();
    assert.equal(data.success, false);
  });

  it('POST /api/contact rejects invalid email format', async () => {
    const res = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Jane Doe',
        email: 'not-an-email',
        message: 'Interested in discussing a product design role.',
      }),
    });
    assert.equal(res.status, 400);
    const data = await res.json();
    assert.equal(data.success, false);
  });

  it('POST /api/contact rejects short message', async () => {
    const res = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Jane Doe',
        email: 'jane@example.com',
        message: 'Hi',
      }),
    });
    assert.equal(res.status, 400);
    const data = await res.json();
    assert.equal(data.success, false);
  });

  it('POST /api/contact silently handles honeypot bot submissions', async () => {
    const res = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Bot',
        email: 'bot@spam.test',
        message: 'Spam payload here',
        honeypot: 'http://spam.link',
      }),
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
  });
});
