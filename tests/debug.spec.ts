import { test, expect } from '@playwright/test';

test('debug - check page structure', async ({ page }) => {
  // Listen to console logs
  const logs: string[] = [];
  page.on('console', msg => {
    logs.push(`${msg.type()}: ${msg.text()}`);
  });

  await page.goto('/');

  // Take screenshot
  await page.screenshot({ path: 'debug-screenshot.png', fullPage: true });

  // Log page content
  const content = await page.content();
  console.log('Page HTML:', content.substring(0, 2000));

  // Check what headings exist
  const headings = await page.locator('h1, h2, h3, h4, h5, h6').allTextContents();
  console.log('Headings found:', headings);

  // Check what buttons exist
  const buttons = await page.locator('button').allTextContents();
  console.log('Buttons found:', buttons);

  // Check step labels
  const stepLabels = await page.locator('.MuiStepLabel-label').allTextContents();
  console.log('Step labels found:', stepLabels);

  // Check active step
  const activeStepLabels = await page.locator('.MuiStepLabel-active').allTextContents();
  console.log('Active step found:', activeStepLabels);

  // Check step label structure
  const allStepClasses = await page.locator('[class*="MuiStep"]').evaluateAll(elements =>
    elements.map(el => ({ tag: el.tagName, class: el.className, text: el.textContent }))
  );
  console.log('All step elements:', allStepClasses);

  // Fill first field and check button state
  await page.fill('input[name="firstName"]', 'John');
  const isDisabledAfterOne = await page.locator('button:has-text("Next")').isDisabled();
  console.log('Next button disabled after one field:', isDisabledAfterOne);

  // Fill all required fields
  await page.fill('input[name="lastName"]', 'Doe');
  await page.fill('input[name="email"]', 'john.doe@example.com');
  await page.fill('input[name="phone"]', '1234567890');

  // Wait a moment for validation to run
  await page.waitForTimeout(1000);

  // Check if button is now enabled
  const isDisabledAfterAll = await page.locator('button:has-text("Next")').isDisabled();
  console.log('Next button disabled after all fields:', isDisabledAfterAll);

  // Trigger validation by clicking somewhere else
  await page.click('body');
  await page.waitForTimeout(1000);

  console.log('Browser console logs:', logs);

  expect(true).toBe(true); // Always pass, just for debugging
});