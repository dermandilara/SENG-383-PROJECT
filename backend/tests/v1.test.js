// v1.0 regression tests: input validation, error paths, authorization edges and NFR-01 performance.
const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { createApp } = require('../src/app');
const { openDatabase } = require('../src/db');
const { secret } = require('../src/auth');

let db, app, ids;
beforeEach(() => {
  db = openDatabase(':memory:');
  const hash = bcrypt.hashSync('TestPass123!', 4);
  ids = {};
  for (const [name, role] of [['parent', 'parent'], ['specialist', 'specialist'], ['other', 'specialist'], ['child', 'child'], ['otherparent', 'parent'], ['otherchild', 'child']]) {
    ids[name] = Number(db.prepare('INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,?)')
      .run(name, name + '@example.test', hash, role).lastInsertRowid);
  }
  db.prepare('INSERT INTO children(id,display_name,parent_id,user_id) VALUES(1,?,?,?)').run('Synthetic Child', ids.parent, ids.child);
  db.prepare('INSERT INTO children(id,display_name,parent_id,user_id) VALUES(2,?,?,?)').run('Other Child', ids.otherparent, ids.otherchild);
  db.prepare('INSERT INTO specialist_links(child_id,specialist_id,specialist_type) VALUES(1,?,?)').run(ids.specialist, 'teacher');
  app = createApp(db);
});
afterEach(() => db.close());

async function auth(name) {
  const r = await request(app).post('/api/auth/login').send({ email: name + '@example.test', password: 'TestPass123!' });
  return 'Bearer ' + r.body.token;
}
const get = (url, token) => request(app).get(url).set('Authorization', token);
const post = (url, token, body) => request(app).post(url).set('Authorization', token).send(body);

describe('M1 login and token edge cases', () => {
  test('missing fields return 400 and /me returns the stored account', async () => {
    expect((await request(app).post('/api/auth/login').send({ email: 'parent@example.test' })).status).toBe(400);
    expect((await request(app).post('/api/auth/login').send({})).status).toBe(400);
    const me = await get('/api/auth/me', await auth('parent'));
    expect(me.status).toBe(200);
    expect(me.body).toMatchObject({ email: 'parent@example.test', role: 'parent' });
  });
  test('token for a deleted or role-changed account is rejected', async () => {
    const forged = 'Bearer ' + jwt.sign({ role: 'parent' }, secret(), { subject: '999', algorithm: 'HS256' });
    expect((await get('/api/auth/me', forged)).status).toBe(401);
    const roleMismatch = 'Bearer ' + jwt.sign({ role: 'parent' }, secret(), { subject: String(ids.child), algorithm: 'HS256' });
    expect((await get('/api/auth/me', roleMismatch)).status).toBe(401);
    expect((await get('/api/children/1', roleMismatch)).status).toBe(403);
  });
  test('tokens with unknown roles or a wrong signature are rejected', async () => {
    const admin = 'Bearer ' + jwt.sign({ role: 'admin' }, secret(), { subject: String(ids.parent), algorithm: 'HS256' });
    expect((await get('/api/children', admin)).status).toBe(401);
    const wrongKey = 'Bearer ' + jwt.sign({ role: 'parent' }, 'not-the-server-secret', { subject: String(ids.parent) });
    expect((await get('/api/children', wrongKey)).status).toBe(401);
    expect((await request(app).get('/api/children').set('Authorization', 'Token abc')).status).toBe(401);
  });
  test('production refuses to start signing without JWT_SECRET', () => {
    const saved = { env: process.env.NODE_ENV, secret: process.env.JWT_SECRET };
    process.env.NODE_ENV = 'production'; delete process.env.JWT_SECRET;
    try { expect(() => secret()).toThrow('JWT_SECRET must be configured.'); }
    finally {
      process.env.NODE_ENV = saved.env;
      if (saved.secret !== undefined) process.env.JWT_SECRET = saved.secret;
    }
  });
  test('child lookup validates IDs and unknown children', async () => {
    const p = await auth('parent');
    expect((await get('/api/children/abc', p)).status).toBe(400);
    expect((await get('/api/children/0', p)).status).toBe(400);
    expect((await get('/api/children/99', p)).status).toBe(403);
    expect((await get('/api/children/2', p)).status).toBe(403);
  });
  test('each role only lists its own or linked children', async () => {
    expect((await get('/api/children', await auth('parent'))).body).toEqual([{ id: 1, displayName: 'Synthetic Child' }]);
    expect((await get('/api/children', await auth('child'))).body).toEqual([{ id: 1, displayName: 'Synthetic Child' }]);
    expect((await get('/api/children', await auth('specialist'))).body).toEqual([{ id: 1, displayName: 'Synthetic Child' }]);
    expect((await get('/api/children', await auth('other'))).body).toEqual([]);
  });
});

describe('M2 link validation', () => {
  test('invalid type, non-specialist email, bad IDs and missing links', async () => {
    const p = await auth('parent');
    expect((await post('/api/children/1/specialists', p, { email: 'other@example.test', type: 'astrologer' })).status).toBe(400);
    expect((await post('/api/children/1/specialists', p, { email: 'child@example.test', type: 'teacher' })).status).toBe(404);
    expect((await post('/api/children/1/specialists', p, { type: 'teacher' })).status).toBe(400);
    const linked = await post('/api/children/1/specialists', p, { email: 'other@example.test', type: 'Special Education Teacher' });
    expect(linked.status).toBe(201);
    expect(linked.body.type).toBe('special education teacher');
    expect((await request(app).delete('/api/children/1/specialists/abc').set('Authorization', p)).status).toBe(400);
    expect((await request(app).delete('/api/children/1/specialists/999').set('Authorization', p)).status).toBe(404);
  });
  test('only the owning parent manages links', async () => {
    expect((await get('/api/children/1/specialists', await auth('specialist'))).status).toBe(403);
    expect((await get('/api/children/1/specialists', await auth('otherparent'))).status).toBe(403);
    expect((await post('/api/children/1/specialists', await auth('child'), { email: 'other@example.test', type: 'coach' })).status).toBe(403);
  });
});

describe('M3 and M4 validation', () => {
  test('events reject bad weeks, bad times and child authors', async () => {
    const p = await auth('parent');
    expect((await get('/api/children/1/events?week=2026-13-01', p)).status).toBe(400);
    expect((await get('/api/children/1/events', p)).status).toBe(400);
    const base = { title: 'Synthetic session', startsAt: '2026-11-18T10:00:00.000Z', endsAt: '2026-11-18T11:00:00.000Z' };
    expect((await post('/api/children/1/events', p, { ...base, title: ' ' })).status).toBe(400);
    expect((await post('/api/children/1/events', p, { ...base, endsAt: '2026-11-18T09:00:00.000Z' })).status).toBe(400);
    expect((await post('/api/children/1/events', p, { ...base, startsAt: 'tomorrow' })).status).toBe(400);
    expect((await post('/api/children/1/events', p, { ...base, title: 'x'.repeat(121) })).status).toBe(400);
    expect((await post('/api/children/1/events', await auth('child'), base)).status).toBe(403);
    expect((await post('/api/children/1/events', await auth('specialist'), base)).status).toBe(201);
    const listed = await get('/api/children/1/events?week=2026-11-16', await auth('child'));
    expect(listed.body.map(e => e.title)).toEqual(['Synthetic session']);
  });
  test('events accept a local from/to range so early-Monday local events are kept', async () => {
    const p = await auth('parent');
    // Monday 16 Nov 01:00 in UTC+3 is Sunday 15 Nov 22:00 UTC.
    db.prepare('INSERT INTO events(child_id,created_by,title,starts_at,ends_at) VALUES(1,?,?,?,?)')
      .run(ids.parent, 'Early Monday', '2026-11-15T22:00:00.000Z', '2026-11-15T23:00:00.000Z');
    expect((await get('/api/children/1/events?week=2026-11-16', p)).body).toEqual([]);
    const local = '/api/children/1/events?week=2026-11-16&from=2026-11-15T21:00:00.000Z&to=2026-11-22T21:00:00.000Z';
    expect((await get(local, p)).body.map(e => e.title)).toEqual(['Early Monday']);
    expect((await get('/api/children/1/events?week=2026-11-16&from=2026-11-15T21:00:00.000Z', p)).status).toBe(400);
    expect((await get('/api/children/1/events?week=2026-11-16&from=2026-11-22T21:00:00.000Z&to=2026-11-15T21:00:00.000Z', p)).status).toBe(400);
    expect((await get('/api/children/1/events?week=2026-11-16&from=2026-11-01T00:00:00.000Z&to=2026-11-22T00:00:00.000Z', p)).status).toBe(400);
  });
  test('tasks reject invalid fields and only the child completes their own', async () => {
    const p = await auth('parent'), c = await auth('child'), oc = await auth('otherchild');
    const base = { title: 'Synthetic task', description: 'Read aloud', area: 'Language', dueDate: '2026-11-18' };
    expect((await post('/api/children/1/tasks', p, { ...base, dueDate: '2026-02-30' })).status).toBe(400);
    expect((await post('/api/children/1/tasks', p, { ...base, area: '' })).status).toBe(400);
    expect((await post('/api/children/1/tasks', p, { ...base, description: 'x'.repeat(1001) })).status).toBe(400);
    expect((await post('/api/children/1/tasks', c, base)).status).toBe(403);
    expect((await post('/api/children/2/tasks', p, base)).status).toBe(403);
    const created = await post('/api/children/1/tasks', await auth('specialist'), base);
    expect(created.status).toBe(201);
    const id = created.body.id;
    expect((await request(app).patch('/api/tasks/' + id + '/done').set('Authorization', p)).status).toBe(403);
    expect((await request(app).patch('/api/tasks/' + id + '/done').set('Authorization', oc)).status).toBe(403);
    expect((await request(app).patch('/api/tasks/abc/done').set('Authorization', c)).status).toBe(400);
    expect((await request(app).patch('/api/tasks/999/done').set('Authorization', c)).status).toBe(404);
    expect((await request(app).patch('/api/tasks/' + id + '/done').set('Authorization', c)).body).toEqual({ id, done: true });
    const seen = await get('/api/children/1/tasks', p);
    expect(seen.body[0]).toMatchObject({ id, done: true, assignedBy: ids.specialist });
    expect(seen.body[0].completedAt).toBeTruthy();
  });
});

describe('M5–M8 validation and authorization edges', () => {
  test('observations validate date, length and author', async () => {
    const s = await auth('specialist');
    expect((await post('/api/children/1/observations', s, { observedOn: '2026-11-31', note: 'x' })).status).toBe(400);
    expect((await post('/api/children/1/observations', s, { observedOn: '2026-11-18', note: 'x'.repeat(2001) })).status).toBe(400);
    expect((await post('/api/children/1/observations', await auth('other'), { observedOn: '2026-11-18', note: 'x' })).status).toBe(403);
    const created = await post('/api/children/1/observations', s, { observedOn: '2026-11-18', note: 'Synthetic note' });
    const patch = (id, token, body) => request(app).patch('/api/observations/' + id).set('Authorization', token).send(body);
    expect((await patch('abc', s, { note: 'x' })).status).toBe(400);
    expect((await patch(999, s, { note: 'x' })).status).toBe(404);
    expect((await patch(created.body.id, s, { note: ' ' })).status).toBe(400);
    expect((await patch(created.body.id, await auth('parent'), { note: 'Parent edit' })).status).toBe(403);
  });
  test('documents accept PNG, JPEG and GIF signatures and reject bad metadata', async () => {
    const p = await auth('parent'), s = await auth('specialist');
    const png = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), Buffer.from('synthetic')]);
    const jpg = Buffer.concat([Buffer.from('ffd8ffe0', 'hex'), Buffer.from('synthetic')]);
    const gif = Buffer.from('GIF89a synthetic');
    for (const [name, type, data] of [['a.png', 'image/png', png], ['b.jpg', 'image/jpeg', jpg], ['c.gif', 'image/gif', gif]]) {
      const r = await post('/api/children/1/documents', s, { name, type, base64: data.toString('base64') });
      expect(r.status).toBe(201);
      expect(r.body).toMatchObject({ name, type, uploader: 'specialist', size: data.length });
    }
    expect((await get('/api/children/1/documents', p)).body.map(d => d.name)).toEqual(['c.gif', 'b.jpg', 'a.png']);
    const download = await get('/api/documents/1/download', p);
    expect(download.headers['content-type']).toBe('image/png');
    expect(download.headers['x-content-type-options']).toBe('nosniff');
    expect((await post('/api/children/1/documents', p, { name: '../evil.png', type: 'image/png', base64: png.toString('base64') })).status).toBe(400);
    expect((await post('/api/children/1/documents', p, { name: 'x.png', type: 'image/png', base64: 'not base64!' })).status).toBe(400);
    expect((await post('/api/children/1/documents', p, { name: 'x.png', type: 'image/png', base64: '' })).status).toBe(400);
    expect((await post('/api/children/1/documents', p, { name: 'x.gif', type: 'image/png', base64: gif.toString('base64') })).status).toBe(400);
    expect((await get('/api/documents/abc/download', p)).status).toBe(400);
    expect((await get('/api/documents/999/download', p)).status).toBe(404);
  });
  test('summary and feedback validate input; provider failure returns 502', async () => {
    const p = await auth('parent');
    expect((await post('/api/children/1/summary', p, { week: '2026-11-18' })).status).toBe(400);
    expect((await post('/api/children/1/summary', p, {})).status).toBe(400);
    expect((await post('/api/summaries/abc/feedback', p, { feedback: 'helpful' })).status).toBe(400);
    expect((await post('/api/summaries/1/feedback', p, { feedback: 'great' })).status).toBe(400);
    expect((await post('/api/summaries/999/feedback', p, { feedback: 'helpful' })).status).toBe(404);
    const saved = process.env.AI_MODE;
    process.env.AI_MODE = 'unsupported-provider';
    try {
      const r = await post('/api/children/1/summary', p, { week: '2026-11-16' });
      expect(r.status).toBe(502);
      expect(r.body.error).toMatch(/provider unavailable/);
    } finally {
      if (saved === undefined) delete process.env.AI_MODE; else process.env.AI_MODE = saved;
    }
  });
  test('summary sources include only that week and that child', async () => {
    const p = await auth('parent');
    const task = db.prepare('INSERT INTO tasks(child_id,assigned_by,title,description,area,due_date,done) VALUES(?,?,?,?,?,?,?)');
    task.run(1, ids.parent, 'In week', '', 'Language', '2026-11-17', 1);
    task.run(1, ids.parent, 'Next week', '', 'Language', '2026-11-24', 0);
    task.run(2, ids.otherparent, 'Other child', '', 'Language', '2026-11-17', 0);
    db.prepare('INSERT INTO events(child_id,created_by,title,starts_at,ends_at) VALUES(1,?,?,?,?)')
      .run(ids.parent, 'Week event', '2026-11-18T10:00:00.000Z', '2026-11-18T11:00:00.000Z');
    db.prepare('INSERT INTO observations(child_id,author_id,observed_on,note) VALUES(1,?,?,?)').run(ids.specialist, '2026-11-19', 'Week note');
    db.prepare('INSERT INTO observations(child_id,author_id,observed_on,note) VALUES(1,?,?,?)').run(ids.specialist, '2026-11-02', 'Old note');
    const r = await post('/api/children/1/summary', p, { week: '2026-11-16' });
    expect(r.status).toBe(201);
    expect(r.body.sources.map(s => s.kind + ':' + s.label)).toEqual(['task:In week', 'event:Week event', 'observation:Observation 2026-11-19']);
    expect(r.body.text).toContain('1 of 1 tasks completed; 1 scheduled events and 1 observations recorded');
  });
});

test('NFR-01 weekly task list with 100 synthetic tasks responds under 2 s in at least 9 of 10 requests', async () => {
  const insert = db.prepare('INSERT INTO tasks(child_id,assigned_by,title,description,area,due_date) VALUES(1,?,?,?,?,?)');
  for (let i = 0; i < 100; i++) insert.run(ids.parent, 'Synthetic task ' + i, 'Generated for NFR-01', i % 2 ? 'Language' : 'Motor Skills', '2026-11-' + String(16 + (i % 7)).padStart(2, '0'));
  const p = await auth('parent');
  let fast = 0;
  for (let i = 0; i < 10; i++) {
    const started = Date.now();
    const r = await get('/api/children/1/tasks', p);
    expect(r.body).toHaveLength(100);
    if (Date.now() - started < 2000) fast++;
  }
  expect(fast).toBeGreaterThanOrEqual(9);
});
