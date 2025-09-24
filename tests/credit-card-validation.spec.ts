import { test, expect } from '@playwright/test';

test.describe('Credit Card Validation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');

    // Navigate to credit card step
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
  });

  test.describe('Credit Card Number Validation', () => {
    test('should show validation error for empty card number', async ({ page }) => {
      await page.click('button:has-text("Submit")');
      await expect(page.locator('text=Card number is required')).toBeVisible();
    });

    test('should auto-format card number with spaces', async ({ page }) => {
      await page.fill('input[name="cardNumber"]', '4111111111111111');
      await expect(page.locator('input[name="cardNumber"]')).toHaveValue('4111 1111 1111 1111');
    });

    test('should validate card number length', async ({ page }) => {
      await page.fill('input[name="cardNumber"]', '4111');
      await page.click('button:has-text("Submit")');
      await expect(page.locator('text=Card number must be between 13 and 19 digits')).toBeVisible();
    });

    test('should validate card number using Luhn algorithm', async ({ page }) => {
      await page.fill('input[name="cardNumber"]', '4111 1111 1111 1112'); // Invalid Luhn
      await page.click('button:has-text("Submit")');
      await expect(page.locator('text=Please enter a valid credit card number')).toBeVisible();
    });

    test('should accept valid test card numbers', async ({ page }) => {
      const validCards = [
        '4111 1111 1111 1111', // Visa test card
        '5555 5555 5555 4444', // Mastercard test card
        '3782 822463 10005',   // American Express test card
      ];

      for (const cardNumber of validCards) {
        await page.fill('input[name="cardNumber"]', '');
        await page.fill('input[name="cardNumber"]', cardNumber.replace(/\s/g, ''));
        await expect(page.locator('input[name="cardNumber"]')).toHaveValue(cardNumber);

        // Fill other required fields
        await page.fill('input[name="cardholderName"]', 'John Doe');
        await page.fill('input[name="expiryDate"]', '12/25');
        await page.fill('input[name="cvv"]', '123');

        // Should not show validation error
        await page.click('button:has-text("Submit")');
        await expect(page.locator('text=Please enter a valid credit card number')).not.toBeVisible();

        // Navigate back to test next card
        if (cardNumber !== validCards[validCards.length - 1]) {
          await page.reload();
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
        }
      }
    });

    test('should limit card number input to 19 characters', async ({ page }) => {
      await page.fill('input[name="cardNumber"]', '41111111111111111111111111');
      await expect(page.locator('input[name="cardNumber"]')).toHaveValue('4111 1111 1111 1111 111');
    });

    test('should only allow numeric characters in card number', async ({ page }) => {
      await page.fill('input[name="cardNumber"]', 'abcd1234efgh5678');
      await expect(page.locator('input[name="cardNumber"]')).toHaveValue('1234 5678');
    });
  });

  test.describe('Cardholder Name Validation', () => {
    test('should show validation error for empty cardholder name', async ({ page }) => {
      await page.click('button:has-text("Submit")');
      await expect(page.locator('text=Cardholder name is required')).toBeVisible();
    });

    test('should validate minimum length for cardholder name', async ({ page }) => {
      await page.fill('input[name="cardholderName"]', 'Jo');
      await page.click('button:has-text("Submit")');
      await expect(page.locator('text=Cardholder name must be at least 3 characters')).toBeVisible();
    });
  });

  test.describe('Expiry Date Validation', () => {
    test('should show validation error for empty expiry date', async ({ page }) => {
      await page.click('button:has-text("Submit")');
      await expect(page.locator('text=Expiry date is required')).toBeVisible();
    });

    test('should auto-format expiry date with slash', async ({ page }) => {
      await page.fill('input[name="expiryDate"]', '1225');
      await expect(page.locator('input[name="expiryDate"]')).toHaveValue('12/25');
    });

    test('should validate expiry date format', async ({ page }) => {
      await page.fill('input[name="expiryDate"]', '13/25'); // Invalid month
      await page.click('button:has-text("Submit")');
      await expect(page.locator('text=Please enter a valid expiry date (MM/YY)')).toBeVisible();

      await page.fill('input[name="expiryDate"]', '00/25'); // Invalid month
      await page.click('button:has-text("Submit")');
      await expect(page.locator('text=Please enter a valid expiry date (MM/YY)')).toBeVisible();
    });

    test('should validate that card is not expired', async ({ page }) => {
      await page.fill('input[name="expiryDate"]', '01/20'); // Past date
      await page.click('button:has-text("Submit")');
      await expect(page.locator('text=Card has expired')).toBeVisible();
    });

    test('should limit expiry date input to 5 characters', async ({ page }) => {
      await page.fill('input[name="expiryDate"]', '123456789');
      await expect(page.locator('input[name="expiryDate"]')).toHaveValue('12/34');
    });

    test('should only allow numeric characters in expiry date', async ({ page }) => {
      await page.fill('input[name="expiryDate"]', 'ab12cd34');
      await expect(page.locator('input[name="expiryDate"]')).toHaveValue('12/34');
    });
  });

  test.describe('CVV Validation', () => {
    test('should show validation error for empty CVV', async ({ page }) => {
      await page.click('button:has-text("Submit")');
      await expect(page.locator('text=CVV is required')).toBeVisible();
    });

    test('should validate CVV length', async ({ page }) => {
      await page.fill('input[name="cvv"]', '12');
      await page.click('button:has-text("Submit")');
      await expect(page.locator('text=CVV must be 3-4 digits')).toBeVisible();

      await page.fill('input[name="cvv"]', '12345');
      await page.click('button:has-text("Submit")');
      await expect(page.locator('text=CVV must be 3-4 digits')).toBeVisible();
    });

    test('should accept valid CVV lengths', async ({ page }) => {
      // Test 3-digit CVV
      await page.fill('input[name="cvv"]', '123');
      await page.fill('input[name="cardNumber"]', '4111 1111 1111 1111');
      await page.fill('input[name="cardholderName"]', 'John Doe');
      await page.fill('input[name="expiryDate"]', '12/25');
      await page.click('button:has-text("Submit")');
      await expect(page.locator('text=CVV must be 3-4 digits')).not.toBeVisible();

      // Reset and test 4-digit CVV
      await page.fill('input[name="cvv"]', '1234');
      await page.click('button:has-text("Submit")');
      await expect(page.locator('text=CVV must be 3-4 digits')).not.toBeVisible();
    });

    test('should limit CVV input to 4 characters', async ({ page }) => {
      await page.fill('input[name="cvv"]', '123456789');
      await expect(page.locator('input[name="cvv"]')).toHaveValue('1234');
    });

    test('should mask CVV input', async ({ page }) => {
      await page.fill('input[name="cvv"]', '123');
      await expect(page.locator('input[name="cvv"]')).toHaveAttribute('type', 'password');
    });

    test('should only allow numeric characters in CVV', async ({ page }) => {
      await page.fill('input[name="cvv"]', 'ab12cd34');
      // CVV field should filter out non-numeric characters
      const cvvValue = await page.locator('input[name="cvv"]').inputValue();
      expect(cvvValue).toMatch(/^\d*$/); // Only digits
    });
  });

  test.describe('Billing Address Validation', () => {
    test('should show billing address fields when "same as shipping" is unchecked', async ({ page }) => {
      await expect(page.locator('input[name="billingAddress.street"]')).not.toBeVisible();

      await page.uncheck('input[name="sameAsShipping"]');

      await expect(page.locator('input[name="billingAddress.street"]')).toBeVisible();
      await expect(page.locator('input[name="billingAddress.city"]')).toBeVisible();
      await expect(page.locator('input[name="billingAddress.state"]')).toBeVisible();
      await expect(page.locator('input[name="billingAddress.zipCode"]')).toBeVisible();
      await expect(page.locator('input[name="billingAddress.country"]')).toBeVisible();
    });

    test('should hide billing address fields when "same as shipping" is checked', async ({ page }) => {
      await page.uncheck('input[name="sameAsShipping"]');
      await expect(page.locator('input[name="billingAddress.street"]')).toBeVisible();

      await page.check('input[name="sameAsShipping"]');
      await expect(page.locator('input[name="billingAddress.street"]')).not.toBeVisible();
    });

    test('should validate billing address fields when required', async ({ page }) => {
      await page.uncheck('input[name="sameAsShipping"]');

      await page.fill('input[name="cardNumber"]', '4111 1111 1111 1111');
      await page.fill('input[name="cardholderName"]', 'John Doe');
      await page.fill('input[name="expiryDate"]', '12/25');
      await page.fill('input[name="cvv"]', '123');

      await page.click('button:has-text("Submit")');

      await expect(page.locator('text=Street address is required')).toBeVisible();
      await expect(page.locator('text=City is required')).toBeVisible();
      await expect(page.locator('text=State/Province is required')).toBeVisible();
      await expect(page.locator('text=ZIP/Postal code is required')).toBeVisible();
      await expect(page.locator('text=Country is required')).toBeVisible();
    });

    test('should not validate billing address when same as shipping', async ({ page }) => {
      await page.check('input[name="sameAsShipping"]');

      await page.fill('input[name="cardNumber"]', '4111 1111 1111 1111');
      await page.fill('input[name="cardholderName"]', 'John Doe');
      await page.fill('input[name="expiryDate"]', '12/25');
      await page.fill('input[name="cvv"]', '123');

      await page.click('button:has-text("Submit")');

      await expect(page.locator('text=Form submitted successfully!')).toBeVisible();
    });
  });

  test.describe('Credit Card Form Integration', () => {
    test('should complete full credit card form successfully', async ({ page }) => {
      await page.fill('input[name="cardNumber"]', '4111111111111111');
      await page.fill('input[name="cardholderName"]', 'John Doe');
      await page.fill('input[name="expiryDate"]', '1225');
      await page.fill('input[name="cvv"]', '123');
      await page.check('input[name="sameAsShipping"]');

      await page.click('button:has-text("Submit")');

      await expect(page.locator('text=Form submitted successfully!')).toBeVisible();
    });

    test('should complete form with separate billing address', async ({ page }) => {
      await page.fill('input[name="cardNumber"]', '4111111111111111');
      await page.fill('input[name="cardholderName"]', 'John Doe');
      await page.fill('input[name="expiryDate"]', '1225');
      await page.fill('input[name="cvv"]', '123');

      await page.uncheck('input[name="sameAsShipping"]');
      await page.fill('input[name="billingAddress.street"]', '456 Billing St');
      await page.fill('input[name="billingAddress.city"]', 'Billing City');
      await page.fill('input[name="billingAddress.state"]', 'BC');
      await page.fill('input[name="billingAddress.zipCode"]', '54321');
      await page.fill('input[name="billingAddress.country"]', 'Canada');

      await page.click('button:has-text("Submit")');

      await expect(page.locator('text=Form submitted successfully!')).toBeVisible();
    });
  });
});