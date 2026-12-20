// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import Workspace from './Workspace';
import { fakeApi } from '../test/fakeApi';

let api, state;
const session = role => ({ token: 't-' + role, user: { id: role === 'parent' ? 1 : role === 'specialist' ? 2 : 3, name: 'Example ' + role, role } });

beforeEach(() => {
  state = {
    specialists: [{ id: 2, name: 'Example Specialist', email: 'specialist@example.test', type: 'teacher' }],
    events: [{ id: 7, title: 'Demo: Speech and reading session', startsAt: '2026-11-18T11:00:00.000Z', endsAt: '2026-11-18T11:45:00.000Z' }],
    tasks: [{ id: 5, title: 'Demo: Draw three shapes', description: '', area: 'Motor Skills', dueDate: '2026-11-19', done: false }]
  };
  api = fakeApi([
    ['GET', /^\/api\/children$/, () => [{ id: 1, displayName: 'Example Child' }]],
    ['GET', /\/specialists$/, () => state.specialists],
    ['POST', /\/specialists$/, body => body.email === 'nobody@example.test'
      ? { status: 404, json: { error: 'Registered specialist not found.' } }
      : (state.specialists.push({ id: 4, name: 'Other Specialist', email: body.email, type: body.type }), { status: 201, json: {} })],
    ['DELETE', /\/specialists\/(\d+)$/, (_b, m) => { state.specialists = state.specialists.filter(s => s.id !== Number(m[1])); return { status: 204 }; }],
    ['GET', /\/events\?week=/, () => state.events],
    ['POST', /\/events$/, body => { state.events.push({ id: 8, title: body.title, startsAt: body.startsAt, endsAt: body.endsAt }); return { status: 201, json: {} }; }],
    ['GET', /\/api\/children\/1\/tasks$/, () => state.tasks],
    ['POST', /\/api\/children\/1\/tasks$/, body => { state.tasks.push({ id: 6, ...body, done: false }); return { status: 201, json: {} }; }],
    ['PATCH', /\/api\/tasks\/(\d+)\/done$/, (_b, m) => { state.tasks.find(t => t.id === Number(m[1])).done = true; return { id: Number(m[1]), done: true }; }],
    ['GET', /\/observations$/, () => []],
    ['GET', /\/documents$/, () => []],
    ['GET', /\/statistics\?week=/, () => ({ week: '2026-11-16', total: 0, completed: 0, percentage: 0, byArea: [] })]
  ]);
  vi.stubGlobal('fetch', api.fetch);
  vi.stubGlobal('confirm', vi.fn(() => true));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function chooseWeek(value) {
  fireEvent.change(screen.getByLabelText('Week beginning'), { target: { value } });
}

test('FR-M2 parent links, sees errors for unknown emails, and unlinks after confirmation', async () => {
  render(<Workspace session={session('parent')} />);
  expect(await screen.findByText('Example Specialist (teacher)')).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Specialist email'), { target: { value: 'nobody@example.test' } });
  fireEvent.submit(screen.getByLabelText('Specialist email').closest('form'));
  expect(await screen.findByText('Registered specialist not found.')).toBeTruthy();

  fireEvent.change(screen.getByLabelText('Specialist email'), { target: { value: 'unlinked@example.test' } });
  fireEvent.change(screen.getByLabelText('Specialist type'), { target: { value: 'coach' } });
  fireEvent.submit(screen.getByLabelText('Specialist email').closest('form'));
  expect(await screen.findByText('Other Specialist (coach)')).toBeTruthy();

  const row = screen.getByText('Other Specialist (coach)');
  fireEvent.click(within(row).getByText('Unlink'));
  await waitFor(() => expect(screen.queryByText('Other Specialist (coach)')).toBeNull());
  expect(window.confirm).toHaveBeenCalledWith('Remove this specialist?');

  window.confirm.mockReturnValueOnce(false);
  fireEvent.click(within(screen.getByText('Example Specialist (teacher)')).getByText('Unlink'));
  expect(screen.getByText('Example Specialist (teacher)')).toBeTruthy();
});

test('FR-M3 seven-day grid, week navigation and event creation', async () => {
  render(<Workspace session={session('parent')} />);
  await screen.findByText('Example Specialist (teacher)');
  chooseWeek('2026-11-19');
  const grid = screen.getByLabelText('Seven day weekly schedule');
  await waitFor(() => expect(within(grid).getByText('Demo: Speech and reading session')).toBeTruthy());
  expect(grid.querySelectorAll('.week-day')).toHaveLength(7);
  expect(screen.getByLabelText('Week beginning').value).toBe('2026-11-16');

  fireEvent.click(screen.getByLabelText('Next week'));
  expect(screen.getByLabelText('Week beginning').value).toBe('2026-11-23');
  fireEvent.click(screen.getByLabelText('Previous week'));
  expect(screen.getByLabelText('Week beginning').value).toBe('2026-11-16');
  chooseWeek('');
  expect(screen.getByLabelText('Week beginning').value).toBe('2026-11-16');

  fireEvent.change(screen.getByLabelText('Event title'), { target: { value: 'Synthetic workshop' } });
  fireEvent.change(screen.getByLabelText('Event start'), { target: { value: '2026-11-19T10:00' } });
  fireEvent.change(screen.getByLabelText('Event end'), { target: { value: '2026-11-19T11:00' } });
  fireEvent.submit(screen.getByLabelText('Event title').closest('form'));
  await waitFor(() => expect(within(grid).getByText('Synthetic workshop')).toBeTruthy());
  const post = api.calls.find(c => c.method === 'POST' && c.url.endsWith('/events'));
  expect(post.headers.Authorization).toBe('Bearer t-parent');
});

test('FR-M4 parent assigns a task with all fields', async () => {
  render(<Workspace session={session('parent')} />);
  await screen.findByText('Demo: Draw three shapes');
  fireEvent.change(screen.getByLabelText('Task title'), { target: { value: 'Synthetic reading' } });
  fireEvent.change(screen.getByLabelText('Task description'), { target: { value: 'Read aloud' } });
  fireEvent.change(screen.getByLabelText('Development area'), { target: { value: 'Language' } });
  fireEvent.change(screen.getByLabelText('Task due date'), { target: { value: '2026-11-20' } });
  fireEvent.submit(screen.getByLabelText('Task title').closest('form'));
  expect(await screen.findByText('Synthetic reading')).toBeTruthy();
  expect(api.calls.find(c => c.method === 'POST' && c.url.endsWith('/tasks')).body)
    .toEqual({ title: 'Synthetic reading', description: 'Read aloud', area: 'Language', dueDate: '2026-11-20' });
});

test('FR-M4 child sees only own schedule/tasks, marks done, and has no adult forms', async () => {
  render(<Workspace session={session('child')} />);
  expect(screen.getByText('My schedule and tasks')).toBeTruthy();
  const task = await screen.findByText('Demo: Draw three shapes');
  fireEvent.click(within(task.closest('li')).getByText('Mark done'));
  await waitFor(() => expect(task.closest('li').textContent).toContain('Done'));
  expect(screen.queryByLabelText('Specialist email')).toBeNull();
  expect(screen.queryByLabelText('Event title')).toBeNull();
  expect(screen.queryByLabelText('Task title')).toBeNull();
  expect(screen.queryByText('M5 — Specialist observations')).toBeNull();
  expect(api.calls.some(c => c.url.includes('/specialists'))).toBe(false);
});

test('specialist sees linked children heading and API errors are shown', async () => {
  api.fetch.mockImplementation(async url => url === '/api/children'
    ? { ok: true, status: 200, json: async () => [] }
    : { ok: false, status: 500, json: async () => ({}) });
  render(<Workspace session={session('specialist')} />);
  expect(screen.getByText('Linked children')).toBeTruthy();
  expect(await screen.findByText('No linked or owned child records available.')).toBeTruthy();
});

test('a failed request without an error body falls back to the status code', async () => {
  api.fetch.mockImplementation(async () => ({ ok: false, status: 503, json: async () => { throw new Error('not json'); } }));
  render(<Workspace session={session('parent')} />);
  expect(await screen.findByText('Request failed: 503')).toBeTruthy();
});
