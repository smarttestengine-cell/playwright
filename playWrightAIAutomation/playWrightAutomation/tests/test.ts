import { test, expect } from '@playwright/test';
import { readTestConfig } from '../utils/JsonReader';

const { testConfig } = readTestConfig();
 
test('test', async ({ page }) => {

await page.goto('https://example.com/');
await page.getByRole('button', { name: 'Advanced' }).click();
await page.locator('#final-paragraph').click();
await page.getByRole('link', { name: 'Proceed to example.com (' }).click();
await page.getByRole('textbox', { name: 'Username' }).click();
await page.getByRole('textbox', { name: 'Username' }).fill('dummyuser');
await page.getByRole('textbox', { name: 'Username' }).press('Tab');
await page.getByRole('textbox', { name: 'Password' }).fill('DummyPassword123!');
await page.getByRole('button', { name: 'Sign in' }).click();
await page.getByRole('button', { name: 'Select a project' }).click();
await page.getByRole('menuitem', { name: 'View all projects' }).click();
await page.getByRole('cell', { name: 'sample', exact: true }).click();
await page.getByRole('button', { name: 'Search projects by name', exact: true }).click();
await page.getByRole('textbox', { name: 'Search projects by name' }).fill('sample');
await page.getByRole('cell', { name: 'sample', exact: true }).click();
await page.getByRole('button', { name: 'Toggle navigation menu' }).click();
await page.getByRole('button', { name: 'To do' }).click();
await page.getByRole('button', { name: 'Select file' }).click();
await page.getByRole('cell', { name: 'Select 844-200x150.jpg' }).click();
await page.getByRole('button', { name: 'Add' }).click();
await page.locator('.uxa-table-body > div:nth-child(7) > div').first().click();
await page.getByRole('button', { name: 'Detach' }).click();
await page.getByLabel('Detach Files?').getByRole('button', { name: 'Detach' }).click();
await page.getByLabel('Detach Files?').getByRole('button', { name: 'Detach' }).click();
});