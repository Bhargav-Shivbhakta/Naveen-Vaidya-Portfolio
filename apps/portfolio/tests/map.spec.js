// The DiMoLab map keeps itself up to date: talks, collaborators, students' home countries and
// alumni jobs put dots on it by name, with no coordinates typed.
import { test, expect } from '@playwright/test';
import { signIn, ready } from './helpers.js';
import seed from '../src/data/content.json' with { type: 'json' };
import { findPlace } from '../src/lib/places.js';

test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'Runs once, on desktop'));

test('places are found by name', () => {
  expect(findPlace('Joint Mathematics Meetings, Seattle')?.name).toBe('Seattle');
  expect(findPlace('Tribhuvan University, Nepal')?.name).toBe('Kathmandu');
  expect(findPlace('Washington State University')?.name).toBe('Pullman');
  expect(findPlace('Pokhara, Nepal')?.country).toBe('Nepal');
  expect(findPlace('Nepal')?.city).toBe(false);
  expect(findPlace('Somewhere unknown')).toBeNull();
});

test('a student’s home country puts a dot on the map and counts in the total', async ({ page }) => {
  const c = structuredClone(seed);
  const student = c.lab.people.list.find((p) => !p.end && p.group !== 'alum');
  student.country = 'Vietnam';
  await page.addInitScript((x) => localStorage.setItem('nv-published', JSON.stringify(x)), c);
  await page.goto('dimolab/index.html');
  await ready(page);
  await expect(page.locator('.reach-sum')).toContainText(/Students from 1 country\b/);
  await expect(page.locator('.reach-box')).toContainText('Vietnam');
  await expect(page.locator('.reach-sum')).toContainText(/Talks in \d+ countries/);
});

test('in the editor, a typed place says whether the map found it', async ({ page }) => {
  await signIn(page);
  await page.goto('admin/#/page/lab-people?section=list');
  await page.locator('.item-toggle').first().click();
  const box = page.getByRole('textbox', { name: 'Home country' }).first();
  await box.fill('Nepal');
  await expect(page.locator('.place-note').first()).toHaveText('On the map at Nepal.');
  await box.fill('Atlantis');
  await expect(page.locator('.place-note').first()).toContainText('Not found on the map');
});
