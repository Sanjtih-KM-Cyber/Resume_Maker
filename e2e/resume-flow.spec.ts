import { expect, test } from '@playwright/test';
import type { ResumeData } from '../shared/resume';

const generatedResume: ResumeData = {
  contactInfo: {
    fullName: 'Ada Lovelace',
    email: 'ada@example.com',
    phone: '+44 20 5555 0100',
    location: 'London, UK',
    targetTitle: 'Backend Engineer',
  },
  professionalSummary: 'Backend engineer with 6 years of experience.',
  skills: {
    coreExpertise: ['Distributed Systems'],
    technicalTools: ['TypeScript', 'PostgreSQL'],
    methodologies: ['Agile'],
  },
  workExperience: [
    {
      id: 'w1',
      company: 'Acme Corp',
      roleTitle: 'Senior Engineer',
      dates: 'Jan 2020 - Present',
      location: 'Remote',
      bullets: ['Built a payments service used by 200 merchants.'],
    },
  ],
  education: [
    { institution: 'University of London', degree: 'BSc Computer Science', graduationYear: '2018' },
  ],
};

/**
 * Full journey with the API mocked, so the test needs no Groq key:
 * upload → interview → workspace → Copilot edit → PDF download.
 */
test('upload → interview → workspace → copilot edit → download', async ({ page }) => {
  await page.route('**/api/analyze', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          companyName: 'Acme Corp',
          roleTitle: 'Engineer',
          tenureYears: 4,
          questions: ['What did you ship and at what scale?'],
        },
      ]),
    })
  );

  await page.route('**/api/generate', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(generatedResume),
    })
  );

  await page.route('**/api/copilot', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        explanation: 'Made the first bullet stronger.',
        operations: [
          {
            op: 'replace_bullet',
            workIndex: 0,
            bulletIndex: 0,
            text: 'Led a team of 7 engineers building a payments service.',
          },
        ],
      }),
    })
  );

  await page.goto('/');

  // Step 1: upload
  await page.getByPlaceholder(/Paste your textual resume data/).fill('Acme Corp 2020-2024 Engineer');
  await page.getByPlaceholder('e.g. Senior Frontend Engineer').fill('Backend Engineer');
  await page.getByRole('button', { name: /Generate ATS Draft/ }).click();

  // Step 2: interview
  await expect(page.getByText(/Tell us more about Acme Corp/)).toBeVisible();
  await page.getByLabel('Answer to question 1').fill('Shipped a payments service for 200 merchants.');
  await page.getByRole('button', { name: /Compile Optimized Resume/ }).click();

  // Step 3: workspace (heavy PDF stack is lazy-loaded)
  const downloadButton = page.getByRole('button', { name: /Download Final ATS PDF/ });
  await expect(downloadButton).toBeVisible({ timeout: 60_000 });
  await expect(downloadButton).toBeEnabled({ timeout: 60_000 });

  // Copilot proposes a diff; nothing is applied until accepted.
  await page.getByRole('tab', { name: 'Resume Copilot' }).click();
  await page.getByLabel('Message the Resume Copilot').fill('Make the first bullet stronger');
  await page.getByRole('button', { name: 'Send message' }).click();

  await expect(page.getByText('Made the first bullet stronger.')).toBeVisible();

  // Nothing is applied until the proposal is accepted.
  await page.getByRole('button', { name: /Apply 1 change/ }).click();

  // Back to the editor to verify the bullet actually changed.
  await page.getByRole('tab', { name: 'Edit Content & Settings' }).click();
  await expect(page.getByLabel('Bullet 1 for Acme Corp')).toHaveValue(
    'Led a team of 7 engineers building a payments service.'
  );

  // Export the final PDF.
  const downloadPromise = page.waitForEvent('download');
  await downloadButton.click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/\.pdf$/);
});
