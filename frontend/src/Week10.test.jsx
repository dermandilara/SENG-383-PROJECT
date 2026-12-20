// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import Week10 from './Week10';
import { fakeApi } from '../test/fakeApi';

let api, state;
const props = role => ({ token: 't-' + role, role, userId: role === 'specialist' ? 2 : 1, childId: '1', week: '2026-11-16', refreshKey: '' });

beforeEach(() => {
  state = {
    observations: [{ id: 1, observedOn: '2026-11-18', note: 'Demo reading routine', edited: false, authorId: 2, author: 'Example Specialist' }],
    docs: [],
    stats: { week: '2026-11-16', total: 3, completed: 1, percentage: 33.33, byArea: [
      { area: 'Language', total: 2, completed: 1, percentage: 50 }, { area: 'Motor Skills', total: 1, completed: 0, percentage: 0 }] },
    feedback: null
  };
  api = fakeApi([
    ['GET', /\/observations$/, () => state.observations],
    ['POST', /\/observations$/, body => { state.observations.unshift({ id: 2, ...body, edited: false, authorId: 2, author: 'Example Specialist' }); return { status: 201, json: {} }; }],
    ['PATCH', /\/api\/observations\/(\d+)$/, (body, m) => { Object.assign(state.observations.find(o => o.id === Number(m[1])), { note: body.note, edited: true }); return {}; }],
    ['GET', /\/documents$/, () => state.docs],
    ['POST', /\/documents$/, body => { state.docs.unshift({ id: 9, name: body.name, type: body.type, uploader: 'Example Parent', uploadedAt: '2026-12-20T10:00:00.000Z', size: 4 }); state.upload = body; return { status: 201, json: {} }; }],
    ['GET', /\/api\/documents\/9\/download$/, () => ({ status: 200, json: {}, blob: new Blob(['%PDF'], { type: 'application/pdf' }) })],
    ['GET', /\/api\/documents\/10\/download$/, () => ({ status: 403, json: { error: 'Not permitted.' } })],
    ['GET', /\/statistics\?week=2026-11-16$/, () => state.stats],
    ['POST', /\/summary$/, body => ({ status: 201, json: { id: 4, label: 'AI-generated', mode: 'mock', text: 'Parent overview: ' + body.week + '.',
      sources: state.noSources ? [] : [{ kind: 'task', id: 5, label: 'Demo: Practice reading' }, { kind: 'observation', id: 1, label: 'Observation 2026-11-18' }] } })],
    ['POST', /\/api\/summaries\/4\/feedback$/, body => { state.feedback = body.feedback; return { id: 4, feedback: body.feedback }; }]
  ]);
  vi.stubGlobal('fetch', api.fetch);
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

test('child accounts render nothing (FR-M5-04, FR-M6-04)', () => {
  const { container } = render(<Week10 {...props('child')} />);
  expect(container.innerHTML).toBe('');
});

test('FR-M5 specialist adds an observation and edits own entry, which shows (edited)', async () => {
  render(<Week10 {...props('specialist')} />);
  expect(await screen.findByText(/Demo reading routine/)).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Observation note'), { target: { value: 'Synthetic counting practice' } });
  fireEvent.change(screen.getByLabelText('Observation date'), { target: { value: '2026-11-19' } });
  fireEvent.submit(screen.getByLabelText('Observation note').closest('form'));
  expect(await screen.findByText(/Synthetic counting practice/)).toBeTruthy();
  expect(api.calls.find(c => c.method === 'POST').body).toEqual({ observedOn: '2026-11-19', note: 'Synthetic counting practice' });

  const row = screen.getByText(/Demo reading routine/).closest('li');
  fireEvent.click(within(row).getByText('Edit'));
  fireEvent.click(within(row).getByText('Cancel'));
  expect(within(row).queryByLabelText('Edit observation')).toBeNull();
  fireEvent.click(within(row).getByText('Edit'));
  fireEvent.change(within(row).getByLabelText('Edit observation'), { target: { value: 'Edited routine note' } });
  fireEvent.click(within(row).getByText('Save edit'));
  await waitFor(() => expect(screen.getByText(/Edited routine note/).closest('li').textContent).toContain('(edited)'));
});

test('FR-M5-02 parent reads observations without create or edit controls', async () => {
  render(<Week10 {...props('parent')} />);
  expect(await screen.findByText(/Demo reading routine/)).toBeTruthy();
  expect(screen.queryByLabelText('Observation note')).toBeNull();
  expect(screen.queryByText('Edit')).toBeNull();
});

test('FR-M6 upload sends base64 data; list shows metadata; view and download use protected requests', async () => {
  const createObjectURL = vi.fn(() => 'blob:synthetic');
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() }));
  const open = vi.fn(); vi.stubGlobal('open', open);
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  state.docs = [];
  render(<Week10 {...props('parent')} />);
  expect(await screen.findByText('No documents yet.')).toBeTruthy();
  const file = new File(['%PDF'], 'synthetic.pdf', { type: 'application/pdf' });
  if (!file.arrayBuffer) file.arrayBuffer = async () => new TextEncoder().encode('%PDF').buffer;
  fireEvent.change(screen.getByLabelText('Choose document'), { target: { files: [file] } });
  fireEvent.submit(screen.getByLabelText('Choose document').closest('form'));
  const row = (await screen.findByText(/synthetic\.pdf — application\/pdf — Example Parent — 2026-12-20/)).closest('li');
  expect(state.upload).toEqual({ name: 'synthetic.pdf', type: 'application/pdf', base64: btoa('%PDF') });

  fireEvent.click(within(row).getByText('View'));
  await waitFor(() => expect(open).toHaveBeenCalledWith('blob:synthetic', '_blank', 'noopener,noreferrer'));
  fireEvent.click(within(row).getByText('Download'));
  await waitFor(() => expect(click).toHaveBeenCalled());
  const downloads = api.calls.filter(c => c.url.endsWith('/download'));
  expect(downloads.every(c => c.headers.Authorization === 'Bearer t-parent')).toBe(true);
});

test('FR-M6 a refused download shows the server error', async () => {
  state.docs = [{ id: 10, name: 'locked.png', type: 'image/png', uploader: 'Example Specialist', uploadedAt: '2026-11-20T00:00:00.000Z', size: 3 }];
  render(<Week10 {...props('parent')} />);
  const row = (await screen.findByText(/locked\.png/)).closest('li');
  fireEvent.click(within(row).getByText('Download'));
  expect(await screen.findByText('Not permitted.')).toBeTruthy();
});

test('FR-M7 shows overall and per-area completion for the selected week, and an empty week message', async () => {
  const { unmount } = render(<Week10 {...props('parent')} />);
  expect(await screen.findByText('1/3 tasks done — 33.33%')).toBeTruthy();
  expect(screen.getByText('Language: 1/2 — 50%')).toBeTruthy();
  expect(screen.getByText('Motor Skills: 0/1 — 0%')).toBeTruthy();
  unmount();
  state.stats = { week: '2026-11-16', total: 0, completed: 0, percentage: 0, byArea: [] };
  render(<Week10 {...props('parent')} />);
  expect(await screen.findByText('No tasks due this week.')).toBeTruthy();
});

test('FR-M8 summary is labelled AI-generated, links sources and records feedback', async () => {
  render(<Week10 {...props('parent')} />);
  await screen.findByText(/Demo reading routine/);
  fireEvent.click(screen.getByText('Generate weekly summary'));
  expect(await screen.findByText('AI-generated (mock mode)')).toBeTruthy();
  expect(screen.getByText('Parent overview: 2026-11-16.')).toBeTruthy();
  expect(screen.getByText('task #5: Demo: Practice reading').getAttribute('href')).toBe('#source-task-5');
  expect(screen.getByText('observation #1: Observation 2026-11-18').getAttribute('href')).toBe('#source-observation-1');
  fireEvent.click(screen.getByText('Helpful'));
  expect(await screen.findByText('Feedback saved: helpful')).toBeTruthy();
  fireEvent.click(screen.getByText('Incorrect'));
  expect(await screen.findByText('Feedback saved: incorrect')).toBeTruthy();
  expect(state.feedback).toBe('incorrect');
});

test('FR-M8 a week without records says so; load errors are shown', async () => {
  state.noSources = true;
  render(<Week10 {...props('specialist')} />);
  await screen.findByText(/Demo reading routine/);
  fireEvent.click(screen.getByText('Generate weekly summary'));
  expect(await screen.findByText('No records in selected week.')).toBeTruthy();
  cleanup();
  render(<Week10 {...props('specialist')} week="2026-11-23" />);
  expect(await screen.findByRole('alert')).toBeTruthy();
});
