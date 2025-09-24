import { test, expect } from '@playwright/test';

test.describe('Form Validation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test.describe('Personal Information Validation', () => {
    test('should show validation errors for empty required fields', async ({ page }) => {
      await page.click('button:has-text("Next")');

      await expect(page.locator('text=First name is required')).toBeVisible();
      await expect(page.locator('text=Last name is required')).toBeVisible();
      await expect(page.locator('text=Email is required')).toBeVisible();
      await expect(page.locator('text=Phone number is required')).toBeVisible();
    });

    test('should validate email format', async ({ page }) => {
      await page.fill('input[name="email"]', 'invalid-email');
      await page.click('button:has-text("Next")');

      await expect(page.locator('text=Please enter a valid email address')).toBeVisible();
    });

    test('should validate phone number format', async ({ page }) => {
      await page.fill('input[name="phone"]', '123');
      await page.click('button:has-text("Next")');

      await expect(page.locator('text=Phone number must be at least 10 digits')).toBeVisible();
    });

    test('should clear validation errors when fields are corrected', async ({ page }) => {
      await page.click('button:has-text("Next")');
      await expect(page.locator('text=First name is required')).toBeVisible();

      await page.fill('input[name="firstName"]', 'John');
      await expect(page.locator('text=First name is required')).not.toBeVisible();
    });
  });

  test.describe('Address Information Validation', () => {
    test.beforeEach(async ({ page }) => {
      // Fill first step to get to address step
      await page.fill('input[name="firstName"]', 'John');
      await page.fill('input[name="lastName"]', 'Doe');
      await page.fill('input[name="email"]', 'john.doe@example.com');
      await page.fill('input[name="phone"]', '1234567890');
      await page.click('button:has-text("Next")');
    });

    test('should show validation errors for empty address fields', async ({ page }) => {
      await page.click('button:has-text("Next")');

      await expect(page.locator('text=Street address is required')).toBeVisible();
      await expect(page.locator('text=City is required')).toBeVisible();
      await expect(page.locator('text=State/Province is required')).toBeVisible();
      await expect(page.locator('text=ZIP/Postal code is required')).toBeVisible();
      await expect(page.locator('text=Country is required')).toBeVisible();
    });

    test('should validate ZIP code format', async ({ page }) => {
      await page.fill('input[name="zipCode"]', '123');
      await page.click('button:has-text("Next")');

      await expect(page.locator('text=ZIP/Postal code must be at least 5 characters')).toBeVisible();
    });
  });

  test.describe('Preferences Validation', () => {
    test.beforeEach(async ({ page }) => {
      // Fill first two steps to get to preferences step
      await page.fill('input[name="firstName"]', 'John');
      await page.fill('input[name="lastName"]', 'Doe');
      await page.fill('input[name="email"]', 'john.doe@example.com');
      await page.fill('input[name="phone"]', '1234567890');
      await page.click('button:has-text("Next")');

      await page.fill('input[name="street"]', '123 Main St');
      await page.fill('input[name="city"]', 'Anytown');
      await page.fill('input[name="state"]', 'CA');
      await page.fill('input[name="zipCode"]', '12345');
      await page.fill('input[name="country"]', 'USA');
      await page.click('button:has-text("Next")');
    });

    test('should require preferred contact method selection', async ({ page }) => {
      await page.click('button:has-text("Next")');

      await expect(page.locator('text=Please select a preferred contact method')).toBeVisible();
    });

    test('should require at least one interest selection', async ({ page }) => {
      await page.click('input[value="email"]');
      await page.click('button:has-text("Next")');

      await expect(page.locator('text=Please select at least one interest')).toBeVisible();
    });

    test('should clear validation errors when requirements are met', async ({ page }) => {
      await page.click('button:has-text("Next")');
      await expect(page.locator('text=Please select a preferred contact method')).toBeVisible();
      await expect(page.locator('text=Please select at least one interest')).toBeVisible();

      await page.click('input[value="email"]');
      await expect(page.locator('text=Please select a preferred contact method')).not.toBeVisible();

      await page.click('text=Technology');
      await expect(page.locator('text=Please select at least one interest')).not.toBeVisible();
    });
  });

  test.describe('Real-time Validation', () => {
    test('should show validation errors on blur for invalid fields', async ({ page }) => {
      await page.fill('input[name="email"]', 'invalid');
      await page.fill('input[name="firstName"]', ''); // Focus another field to trigger blur

      await expect(page.locator('text=Please enter a valid email address')).toBeVisible();
    });

    test('should update validation state as user types', async ({ page }) => {
      await page.fill('input[name="email"]', 'test@');
      await page.click('button:has-text("Next")');
      await expect(page.locator('text=Please enter a valid email address')).toBeVisible();

      await page.fill('input[name="email"]', 'test@example.com');
      await expect(page.locator('text=Please enter a valid email address')).not.toBeVisible();
    });
  });

  test.describe('Cross-field Validation', () => {
    test('should validate billing address when not same as shipping', async ({ page }) => {
      // Complete first three steps
      await page.fill('input[name="firstName"]', 'John');
      await page.fill('input[name="lastName"]', 'Doe');
      await page.fill('input[name="email"]', 'john.doe@example.com');
      await page.fill('input[name="phone"]', '1234567890');
      await page.click('button:has-text("Next")');

      await page.fill('input[name="street"]', '123 Main St');
      await page.fill('input[name="city"]', 'Anytown');
      await page.fill('input[name="state"]', 'CA');
      await page.fill('input[name="zipCode"]', '12345');
      await page.fill('input[name="country"]', 'USA');
      await page.click('button:has-text("Next")');

      await page.click('input[value="email"]');
      await page.click('text=Technology');
      await page.click('button:has-text("Next")');

      // Fill credit card info but uncheck same as shipping
      await page.fill('input[name="cardNumber"]', '4111 1111 1111 1111');
      await page.fill('input[name="cardholderName"]', 'John Doe');
      await page.fill('input[name="expiryDate"]', '12/25');
      await page.fill('input[name="cvv"]', '123');

      // Uncheck same as shipping to reveal billing address fields
      await page.uncheck('input[name="sameAsShipping"]');

      // Try to submit without filling billing address
      await page.click('button:has-text("Submit")');

      // Should show billing address validation errors
      await expect(page.locator('text=Street address is required')).toBeVisible();
    });
  });
});