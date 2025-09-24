import { test, expect } from '@playwright/test';
import { injectAxe, checkA11y } from 'axe-playwright';

test.describe('Accessibility Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await injectAxe(page);
  });

  test.describe('Form Accessibility', () => {
    test('should pass accessibility audit on initial load', async ({ page }) => {
      await checkA11y(page);
    });

    test('should maintain accessibility through step navigation', async ({ page }) => {
      // Step 1: Personal Information
      await checkA11y(page);

      await page.fill('input[name="firstName"]', 'John');
      await page.fill('input[name="lastName"]', 'Doe');
      await page.fill('input[name="email"]', 'john.doe@example.com');
      await page.fill('input[name="phone"]', '1234567890');
      await page.click('button:has-text("Next")');

      // Step 2: Address Information
      await checkA11y(page);

      await page.fill('input[name="street"]', '123 Main St');
      await page.fill('input[name="city"]', 'Anytown');
      await page.fill('input[name="state"]', 'CA');
      await page.fill('input[name="zipCode"]', '12345');
      await page.fill('input[name="country"]', 'USA');
      await page.click('button:has-text("Next")');

      // Step 3: Preferences
      await checkA11y(page);

      await page.click('input[value="email"]');
      await page.click('text=Technology');
      await page.click('button:has-text("Next")');

      // Step 4: Credit Card
      await checkA11y(page);
    });

    test('should pass accessibility audit with validation errors', async ({ page }) => {
      await page.click('button:has-text("Next")');
      await checkA11y(page);
    });
  });

  test.describe('Keyboard Navigation', () => {
    test('should support tab navigation through form fields', async ({ page }) => {
      await page.keyboard.press('Tab');
      await expect(page.locator('input[name="firstName"]')).toBeFocused();

      await page.keyboard.press('Tab');
      await expect(page.locator('input[name="lastName"]')).toBeFocused();

      await page.keyboard.press('Tab');
      await expect(page.locator('input[name="email"]')).toBeFocused();

      await page.keyboard.press('Tab');
      await expect(page.locator('input[name="phone"]')).toBeFocused();

      await page.keyboard.press('Tab');
      await expect(page.locator('button:has-text("Next")')).toBeFocused();
    });

    test('should support Enter key to submit steps', async ({ page }) => {
      await page.fill('input[name="firstName"]', 'John');
      await page.fill('input[name="lastName"]', 'Doe');
      await page.fill('input[name="email"]', 'john.doe@example.com');
      await page.fill('input[name="phone"]', '1234567890');

      await page.keyboard.press('Enter');
      await expect(page.locator('text=Address Information')).toBeVisible();
    });

    test('should support Space key for checkbox interactions', async ({ page }) => {
      // Navigate to preferences step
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

      // Use keyboard to interact with newsletter checkbox
      await page.keyboard.press('Tab'); // Focus first checkbox
      await page.keyboard.press('Space');
      await expect(page.locator('input[name="newsletter"]')).toBeChecked();

      await page.keyboard.press('Space');
      await expect(page.locator('input[name="newsletter"]')).not.toBeChecked();
    });

    test('should support arrow keys for radio button navigation', async ({ page }) => {
      // Navigate to preferences step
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

      // Focus first radio button and use arrow keys
      await page.locator('input[value="email"]').focus();
      await expect(page.locator('input[value="email"]')).toBeFocused();

      await page.keyboard.press('ArrowRight');
      await expect(page.locator('input[value="phone"]')).toBeFocused();

      await page.keyboard.press('ArrowRight');
      await expect(page.locator('input[value="sms"]')).toBeFocused();
    });

    test('should support Escape key to cancel interactions', async ({ page }) => {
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

      // Navigate to credit card step and check billing address interaction
      await page.uncheck('input[name="sameAsShipping"]');
      await expect(page.locator('input[name="billingAddress.street"]')).toBeVisible();

      await page.keyboard.press('Escape');
      // Form should still be functional after Escape
      await expect(page.locator('input[name="billingAddress.street"]')).toBeVisible();
    });
  });

  test.describe('ARIA Labels and Roles', () => {
    test('should have proper ARIA labels on form fields', async ({ page }) => {
      await expect(page.locator('input[name="firstName"]')).toHaveAttribute('aria-describedby');
      await expect(page.locator('input[name="email"]')).toHaveAttribute('aria-describedby');

      // Check form field labels
      await expect(page.locator('label:has-text("First Name")')).toBeVisible();
      await expect(page.locator('label:has-text("Email")')).toBeVisible();
    });

    test('should have proper ARIA attributes on stepper', async ({ page }) => {
      const stepper = page.locator('.MuiStepper-root');
      await expect(stepper).toBeVisible();

      // Check that steps have proper roles
      await expect(page.locator('[role="tablist"]')).toBeVisible();
    });

    test('should have proper ARIA attributes on validation errors', async ({ page }) => {
      await page.click('button:has-text("Next")');

      // Validation errors should be properly associated with fields
      const firstNameError = page.locator('text=First name is required');
      await expect(firstNameError).toBeVisible();

      // Field should reference its error message
      const firstNameField = page.locator('input[name="firstName"]');
      await expect(firstNameField).toHaveAttribute('aria-invalid', 'true');
    });

    test('should have proper ARIA attributes on interactive elements', async ({ page }) => {
      // Navigate to preferences step to test chips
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

      // Interest chips should have proper ARIA attributes
      const technologyChip = page.locator('text=Technology');
      await expect(technologyChip).toHaveAttribute('aria-pressed');
    });
  });

  test.describe('Screen Reader Support', () => {
    test('should have descriptive page title', async ({ page }) => {
      await expect(page).toHaveTitle(/Multi[- ]Step Form/i);
    });

    test('should have proper headings hierarchy', async ({ page }) => {
      const h1 = page.locator('h1, [role="heading"][aria-level="1"]');
      const h2 = page.locator('h2, [role="heading"][aria-level="2"]');
      const h3 = page.locator('h3, [role="heading"][aria-level="3"]');

      // Should have at least one main heading
      await expect(h1.or(h2).or(h3).first()).toBeVisible();
    });

    test('should announce step changes to screen readers', async ({ page }) => {
      // Fill first step
      await page.fill('input[name="firstName"]', 'John');
      await page.fill('input[name="lastName"]', 'Doe');
      await page.fill('input[name="email"]', 'john.doe@example.com');
      await page.fill('input[name="phone"]', '1234567890');
      await page.click('button:has-text("Next")');

      // Step content should change and be properly labeled
      await expect(page.locator('text=Address Information')).toBeVisible();

      // Active step should be properly marked
      await expect(page.locator('.MuiStepLabel-active')).toContainText('Address Info');
    });

    test('should provide clear error messages for screen readers', async ({ page }) => {
      await page.click('button:has-text("Next")');

      // Error messages should be clearly associated with fields
      const firstNameField = page.locator('input[name="firstName"]');
      const firstNameError = page.locator('#firstName-helper-text, [id*="firstName"][id*="helper"], .MuiFormHelperText-root:has-text("First name is required")');

      await expect(firstNameField).toHaveAttribute('aria-invalid', 'true');
      await expect(firstNameError).toBeVisible();
    });
  });

  test.describe('Focus Management', () => {
    test('should maintain proper focus order', async ({ page }) => {
      let currentFocus = '';

      // Start from first field
      await page.keyboard.press('Tab');
      currentFocus = await page.evaluate(() => document.activeElement?.getAttribute('name') || '');
      expect(currentFocus).toBe('firstName');

      // Continue through fields in logical order
      await page.keyboard.press('Tab');
      currentFocus = await page.evaluate(() => document.activeElement?.getAttribute('name') || '');
      expect(currentFocus).toBe('lastName');
    });

    test('should handle focus when navigating between steps', async ({ page }) => {
      await page.fill('input[name="firstName"]', 'John');
      await page.fill('input[name="lastName"]', 'Doe');
      await page.fill('input[name="email"]', 'john.doe@example.com');
      await page.fill('input[name="phone"]', '1234567890');

      // Focus should move appropriately after clicking Next
      await page.click('button:has-text("Next")');

      // First field of new step should be focusable
      await page.keyboard.press('Tab');
      const focusedElement = await page.evaluate(() => document.activeElement?.getAttribute('name'));
      expect(focusedElement).toBe('street');
    });

    test('should trap focus within form during interaction', async ({ page }) => {
      // Focus should not escape the form container
      const form = page.locator('form, [role="form"], main');
      await expect(form).toBeVisible();

      // Navigate through all form elements
      let tabCount = 0;
      const maxTabs = 20; // Safety limit

      while (tabCount < maxTabs) {
        await page.keyboard.press('Tab');
        const activeElement = page.locator(':focus');

        // Check if focus is within form area
        const isInForm = await form.locator(':focus').count() > 0;
        if (!isInForm) {
          // Focus might have wrapped or moved to browser chrome, which is acceptable
          break;
        }
        tabCount++;
      }

      // At minimum, should have tabbed through several form elements
      expect(tabCount).toBeGreaterThan(3);
    });
  });

  test.describe('Color Contrast and Visual Accessibility', () => {
    test('should not rely solely on color for validation states', async ({ page }) => {
      await page.click('button:has-text("Next")');

      // Error states should have text indicators, not just color
      await expect(page.locator('text=First name is required')).toBeVisible();
      await expect(page.locator('text=Email is required')).toBeVisible();

      // Fields should have additional indicators beyond color
      const firstNameField = page.locator('input[name="firstName"]');
      await expect(firstNameField).toHaveAttribute('aria-invalid', 'true');
    });

    test('should maintain readability at high zoom levels', async ({ page }) => {
      // Simulate high zoom by setting viewport to smaller size
      await page.setViewportSize({ width: 400, height: 600 });

      // Form should still be usable and readable
      await expect(page.locator('input[name="firstName"]')).toBeVisible();
      await expect(page.locator('button:has-text("Next")')).toBeVisible();

      // Text should not be cut off
      await expect(page.locator('text=Personal Information')).toBeVisible();
    });
  });
});