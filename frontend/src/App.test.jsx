// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App, { APP_VERSION } from './App';
import { fakeApi } from '../test/fakeApi';

let api, demo;
beforeEach(() => {
  demo = [{ id: 1, title: 'Read a short story', done: false }];
  api = fakeApi([
    ['GET', /^\/api\/demo-tasks$/, () => demo],
    ['POST', /^\/api\/demo-tasks$/, body => { demo.push({ id: 2, title: body.title, done: false }); return { status: 201, json: demo[1] }; }],
    ['POST', /^\/api\/auth\/login$/, body => body.password === 'DemoPass123!'
      ? { token: 't-child', user: { id: 3, name: 'Example Child', email: body.email, role: 'child' } }
      : { status: 401, json: { error: 'Invalid email or password.' } }],
    ['GET', /^\/api\/children$/, () => [{ id: 1, displayName: 'Example Child' }]],
    ['GET', /\/events\?week=/, () => []],
    ['GET', /\/api\/children\/1\/tasks$/, () => []]
  ]);
  vi.stubGlobal('fetch', api.fetch);
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

test('shows the v1.0 release tag and the public demo task list', async () => {
  render(<App />);
  expect(screen.getByText('SENG 383 · ' + APP_VERSION)).toBeTruthy();
  expect(APP_VERSION).toBe('v1.0');
  expect(await screen.findByText('Read a short story')).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Demo task title'), { target: { value: 'Practice drawing' } });
  fireEvent.click(screen.getByText('Add demo task'));
  expect(await screen.findByText('Practice drawing')).toBeTruthy();
});

test('blank demo titles are not sent and backend errors are shown', async () => {
  render(<App />);
  await screen.findByText('Read a short story');
  fireEvent.click(screen.getByText('Add demo task'));
  expect(api.calls.filter(c => c.method === 'POST')).toHaveLength(0);
  api.fetch.mockImplementation(async () => { throw new Error('offline'); });
  fireEvent.change(screen.getByLabelText('Demo task title'), { target: { value: 'Will fail' } });
  fireEvent.click(screen.getByText('Add demo task'));
  expect(await screen.findByText('Could not save the demo task.')).toBeTruthy();
});

test('reports an unavailable backend on first load', async () => {
  api.fetch.mockImplementation(async () => ({ ok: false, status: 500, json: async () => ({}) }));
  render(<App />);
  expect(await screen.findByText('Backend is not available. Start it on port 3001.')).toBeTruthy();
});

test('FR-M1-02 wrong password shows an error and no workspace', async () => {
  render(<App />);
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrong' } });
  fireEvent.click(screen.getByText('Log in'));
  expect(await screen.findByRole('alert')).toBeTruthy();
  expect(screen.getByRole('alert').textContent).toBe('Wrong email or password.');
  expect(screen.queryByText(/Account role/)).toBeNull();
});

test('FR-M1-03/04 role comes from the server and drives navigation; logout returns to login', async () => {
  render(<App />);
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'child@example.test' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'DemoPass123!' } });
  fireEvent.click(screen.getByText('Log in'));
  expect(await screen.findByText('Welcome, Example Child')).toBeTruthy();
  const nav = screen.getByRole('navigation', { name: 'Role navigation' });
  expect(nav.textContent).toContain('My tasks');
  expect(nav.textContent).not.toContain('Linked specialists');
  await waitFor(() => expect(screen.getByText('My schedule and tasks')).toBeTruthy());
  fireEvent.click(screen.getByText('Log out'));
  expect(screen.getByText('Login (M1)')).toBeTruthy();
});
