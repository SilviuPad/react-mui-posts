import { test, expect } from '@playwright/test';

test.describe('Multi-step Form Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display the first step on initial load', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Personal Information' })).toBeVisible();
    await expect(page.locator('input[name="firstName"]')).toBeVisible();
    await expect(page.locator('input[name="lastName"]')).toBeVisible();
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="phone"]')).toBeVisible();
  });

  test('should show correct step labels and progress', async ({ page }) => {
    const stepLabels = ['Personal Information', 'Address Details', 'Payment Information', 'Preferences'];

    for (const label of stepLabels) {
      await expect(page.getByText(label).first()).toBeVisible();
    }

    // Check the active step
    const activeStepLabel = page.locator('.MuiStepLabel-label.Mui-active');
    await expect(activeStepLabel).toContainText('Personal Information');
  });

  test('should navigate through all steps successfully', async ({ page }) => {
    // Step 1: Personal Information
    await page.fill('input[name="firstName"]', 'John');
    await page.fill('input[name="lastName"]', 'Doe');
    await page.fill('input[name="email"]', 'john.doe@example.com');
    await page.fill('input[name="phone"]', '1234567890');
    await page.click('button:has-text("Next")');

    // Step 2: Address Information
    await expect(page.getByRole('heading', { name: 'Address Details' })).toBeVisible();
    await page.fill('input[name="street"]', '123 Main St');
    await page.fill('input[name="city"]', 'Anytown');
    await page.fill('input[name="state"]', 'CA');
    await page.fill('input[name="zipCode"]', '12345');
    await page.fill('input[name="country"]', 'USA');
    await page.click('button:has-text("Next")');

    // Step 3: Payment Information (Credit Card)
    await expect(page.getByRole('heading', { name: 'Payment Information' })).toBeVisible();
    await page.fill('input[name="cardNumber"]', '4111 1111 1111 1111');
    await page.fill('input[name="cardholderName"]', 'John Doe');
    await page.fill('input[name="expiryDate"]', '12/25');
    await page.fill('input[name="cvv"]', '123');
    await page.check('input[name="sameAsShipping"]');
    await page.click('button:has-text("Next")');

    // Step 4: Preferences
    await expect(page.getByRole('heading', { name: 'Preferences', exact: true })).toBeVisible();
    await page.click('input[value="email"]');
    await page.click('text=Technology');

    await page.click('button:has-text("Submit")');
    await expect(page.getByText('Your form has been submitted successfully')).toBeVisible();
  });

  test('should allow navigation back to previous steps', async ({ page }) => {
    // Fill first step
    await page.fill('input[name="firstName"]', 'John');
    await page.fill('input[name="lastName"]', 'Doe');
    await page.fill('input[name="email"]', 'john.doe@example.com');
    await page.fill('input[name="phone"]', '1234567890');
    await page.click('button:has-text("Next")');

    // Go to second step
    await expect(page.getByRole('heading', { name: 'Address Details' })).toBeVisible();

    // Go back to first step
    await page.click('button:has-text("Back")');
    await expect(page.getByRole('heading', { name: 'Personal Information' })).toBeVisible();
    await expect(page.locator('input[name="firstName"]')).toHaveValue('John');
  });

  test('should preserve form data when navigating between steps', async ({ page }) => {
    // Fill first step
    await page.fill('input[name="firstName"]', 'Jane');
    await page.fill('input[name="lastName"]', 'Smith');
    await page.fill('input[name="email"]', 'jane.smith@example.com');
    await page.fill('input[name="phone"]', '9876543210');
    await page.click('button:has-text("Next")');

    // Fill second step
    await page.fill('input[name="street"]', '456 Oak Ave');
    await page.fill('input[name="city"]', 'Springfield');
    await page.fill('input[name="state"]', 'IL');
    await page.fill('input[name="zipCode"]', '62701');
    await page.fill('input[name="country"]', 'USA');
    await page.click('button:has-text("Next")');

    // Go back to first step and verify data is preserved
    await page.click('button:has-text("Back")');
    await page.click('button:has-text("Back")');

    await expect(page.locator('input[name="firstName"]')).toHaveValue('Jane');
    await expect(page.locator('input[name="lastName"]')).toHaveValue('Smith');
    await expect(page.locator('input[name="email"]')).toHaveValue('jane.smith@example.com');
    await expect(page.locator('input[name="phone"]')).toHaveValue('9876543210');

    // Go forward and verify second step data is preserved
    await page.click('button:has-text("Next")');
    await expect(page.locator('input[name="street"]')).toHaveValue('456 Oak Ave');
    await expect(page.locator('input[name="city"]')).toHaveValue('Springfield');
    await expect(page.locator('input[name="state"]')).toHaveValue('IL');
    await expect(page.locator('input[name="zipCode"]')).toHaveValue('62701');
    await expect(page.locator('input[name="country"]')).toHaveValue('USA');
  });

  test('should disable next button until required fields are filled', async ({ page }) => {
    await expect(page.locator('button:has-text("Next")')).toBeDisabled();

    await page.fill('input[name="firstName"]', 'John');
    await expect(page.locator('button:has-text("Next")')).toBeDisabled();

    await page.fill('input[name="lastName"]', 'Doe');
    await expect(page.locator('button:has-text("Next")')).toBeDisabled();

    await page.fill('input[name="email"]', 'john.doe@example.com');
    await expect(page.locator('button:has-text("Next")')).toBeDisabled();

    await page.fill('input[name="phone"]', '1234567890');
    await expect(page.locator('button:has-text("Next")')).toBeEnabled();
  });

  test('should show step completion indicators', async ({ page }) => {
    // Complete first step
    await page.fill('input[name="firstName"]', 'John');
    await page.fill('input[name="lastName"]', 'Doe');
    await page.fill('input[name="email"]', 'john.doe@example.com');
    await page.fill('input[name="phone"]', '1234567890');
    await page.click('button:has-text("Next")');

    // Verify we moved to the next step
    await expect(page.getByRole('heading', { name: 'Address Details' })).toBeVisible();

    // Complete second step
    await page.fill('input[name="street"]', '123 Main St');
    await page.fill('input[name="city"]', 'Anytown');
    await page.fill('input[name="state"]', 'CA');
    await page.fill('input[name="zipCode"]', '12345');
    await page.fill('input[name="country"]', 'USA');
    await page.click('button:has-text("Next")');

    // Check that we're on the correct step (Payment Information should be active)
    await expect(page.getByRole('heading', { name: 'Payment Information' })).toBeVisible();
    await expect(page.locator('.MuiStepLabel-label.Mui-active')).toContainText('Payment Information');
  });
});