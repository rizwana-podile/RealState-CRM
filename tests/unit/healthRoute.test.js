const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { app } = require('../../backend/server');

function invokeApp(method, url) {
  return new Promise((resolve) => {
    const req = new EventEmitter();
    req.method = method;
    req.url = url;
    req.headers = { host: 'localhost' };
    req.socket = { remoteAddress: '127.0.0.1' };
    const chunks = [];
    const headers = {};
    const res = new EventEmitter();
    res.statusCode = 200;
    res.setHeader = (k, v) => { headers[k.toLowerCase()] = v; };
    res.getHeader = (k) => headers[k.toLowerCase()];
    res.removeHeader = (k) => { delete headers[k.toLowerCase()]; };
    res.writeHead = (c, h = {}) => { res.statusCode = c; Object.entries(h).forEach(([k, v]) => res.setHeader(k, v)); };
    res.write = (c) => { chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(String(c))); };
    res.end = (c) => {
      if (c) res.write(c);
      const raw = Buffer.concat(chunks).toString('utf8');
      resolve({ statusCode: res.statusCode, body: raw ? JSON.parse(raw) : null });
    };
    app(req, res);
  });
}

describe('EstateFlow /api/health endpoint', () => {
  it('returns 200 online and 404 JSON on unknown route', async () => {
    const health = await invokeApp('GET', '/api/health');
    assert.equal(health.statusCode, 200);
    assert.equal(health.body.status, 'online');

    const missing = await invokeApp('GET', '/api/unknown');
    assert.equal(missing.statusCode, 404);
  });
});
