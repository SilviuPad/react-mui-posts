import { Page, expect } from '@playwright/test';

export interface FormData {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  street?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  newsletter?: boolean;
  notifications?: boolean;
  marketingEmails?: boolean;
  preferredContact?: 'email' | 'phone' | 'sms';
  interests?: string[];
  cardNumber?: string;
  cardholderName?: string;
  expiryDate?: string;
  cvv?: string;
  sameAsShipping?: boolean;
  billingAddress?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
}

export class FormTestHelper {
  constructor(private page: Page) {}

  async fillPersonalInfo(data: Partial<FormData> = {}) {
    const defaultData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      phone: '1234567890',
      ...data,
    };

    if (defaultData.firstName) {
      await this.page.fill('input[name="firstName"]', defaultData.firstName);
    }
    if (defaultData.lastName) {
      await this.page.fill('input[name="lastName"]', defaultData.lastName);
    }
    if (defaultData.email) {
      await this.page.fill('input[name="email"]', defaultData.email);
    }
    if (defaultData.phone) {
      await this.page.fill('input[name="phone"]', defaultData.phone);
    }
  }

  async fillAddressInfo(data: Partial<FormData> = {}) {
    const defaultData = {
      street: '123 Main St',
      city: 'Anytown',
      state: 'CA',
      zipCode: '12345',
      country: 'USA',
      ...data,
    };

    if (defaultData.street) {
      await this.page.fill('input[name="street"]', defaultData.street);
    }
    if (defaultData.city) {
      await this.page.fill('input[name="city"]', defaultData.city);
    }
    if (defaultData.state) {
      await this.page.fill('input[name="state"]', defaultData.state);
    }
    if (defaultData.zipCode) {
      await this.page.fill('input[name="zipCode"]', defaultData.zipCode);
    }
    if (defaultData.country) {
      await this.page.fill('input[name="country"]', defaultData.country);
    }
  }

  async fillPreferences(data: Partial<FormData> = {}) {
    const defaultData = {
      newsletter: false,
      notifications: false,
      marketingEmails: false,
      preferredContact: 'email' as const,
      interests: ['Technology'],
      ...data,
    };

    if (defaultData.newsletter) {
      await this.page.check('input[name="newsletter"]');
    } else {
      await this.page.uncheck('input[name="newsletter"]');
    }

    if (defaultData.notifications) {
      await this.page.check('input[name="notifications"]');
    } else {
      await this.page.uncheck('input[name="notifications"]');
    }

    if (defaultData.marketingEmails) {
      await this.page.check('input[name="marketingEmails"]');
    } else {
      await this.page.uncheck('input[name="marketingEmails"]');
    }

    if (defaultData.preferredContact) {
      await this.page.click(`input[value="${defaultData.preferredContact}"]`);
    }

    if (defaultData.interests) {
      for (const interest of defaultData.interests) {
        await this.page.click(`text=${interest}`);
      }
    }
  }

  async fillCreditCard(data: Partial<FormData> = {}) {
    const defaultData = {
      cardNumber: '4111 1111 1111 1111',
      cardholderName: 'John Doe',
      expiryDate: '12/25',
      cvv: '123',
      sameAsShipping: true,
      ...data,
    };

    if (defaultData.cardNumber) {
      await this.page.fill('input[name="cardNumber"]', defaultData.cardNumber);
    }
    if (defaultData.cardholderName) {
      await this.page.fill('input[name="cardholderName"]', defaultData.cardholderName);
    }
    if (defaultData.expiryDate) {
      await this.page.fill('input[name="expiryDate"]', defaultData.expiryDate);
    }
    if (defaultData.cvv) {
      await this.page.fill('input[name="cvv"]', defaultData.cvv);
    }

    if (defaultData.sameAsShipping) {
      await this.page.check('input[name="sameAsShipping"]');
    } else {
      await this.page.uncheck('input[name="sameAsShipping"]');

      if (defaultData.billingAddress) {
        const billing = defaultData.billingAddress;
        if (billing.street) {
          await this.page.fill('input[name="billingAddress.street"]', billing.street);
        }
        if (billing.city) {
          await this.page.fill('input[name="billingAddress.city"]', billing.city);
        }
        if (billing.state) {
          await this.page.fill('input[name="billingAddress.state"]', billing.state);
        }
        if (billing.zipCode) {
          await this.page.fill('input[name="billingAddress.zipCode"]', billing.zipCode);
        }
        if (billing.country) {
          await this.page.fill('input[name="billingAddress.country"]', billing.country);
        }
      }
    }
  }

  async navigateToStep(stepNumber: 1 | 2 | 3 | 4, fillData = true) {
    if (stepNumber >= 2 && fillData) {
      await this.fillPersonalInfo();
      await this.page.click('button:has-text("Next")');
    }

    if (stepNumber >= 3 && fillData) {
      await this.fillAddressInfo();
      await this.page.click('button:has-text("Next")');
    }

    if (stepNumber >= 4 && fillData) {
      await this.fillPreferences();
      await this.page.click('button:has-text("Next")');
    }
  }

  async completeEntireForm(data: Partial<FormData> = {}) {
    await this.fillPersonalInfo(data);
    await this.page.click('button:has-text("Next")');

    await this.fillAddressInfo(data);
    await this.page.click('button:has-text("Next")');

    await this.fillPreferences(data);
    await this.page.click('button:has-text("Next")');

    await this.fillCreditCard(data);
    await this.page.click('button:has-text("Submit")');

    await expect(this.page.locator('text=Form submitted successfully!')).toBeVisible();
  }

  async expectValidationError(fieldName: string, errorMessage: string) {
    await expect(this.page.locator(`text=${errorMessage}`)).toBeVisible();

    // Also check that the field is marked as invalid
    const field = this.page.locator(`input[name="${fieldName}"]`);
    if (await field.count() > 0) {
      await expect(field).toHaveAttribute('aria-invalid', 'true');
    }
  }

  async expectNoValidationError(errorMessage: string) {
    await expect(this.page.locator(`text=${errorMessage}`)).not.toBeVisible();
  }

  async expectStepToBeActive(stepLabel: string) {
    await expect(this.page.locator('.MuiStepLabel-active')).toContainText(stepLabel);
  }

  async expectStepToBeCompleted(stepIndex: number) {
    const completedSteps = this.page.locator('.MuiStep-completed');
    await expect(completedSteps.nth(stepIndex)).toBeVisible();
  }

  async expectFormField(fieldName: string, expectedValue: string) {
    await expect(this.page.locator(`input[name="${fieldName}"]`)).toHaveValue(expectedValue);
  }
}

export const testUsers = {
  validUser: {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    phone: '1234567890',
    street: '123 Main St',
    city: 'Anytown',
    state: 'CA',
    zipCode: '12345',
    country: 'USA',
    preferredContact: 'email' as const,
    interests: ['Technology'],
    cardNumber: '4111 1111 1111 1111',
    cardholderName: 'John Doe',
    expiryDate: '12/25',
    cvv: '123',
    sameAsShipping: true,
  },
  internationalUser: {
    firstName: 'Maria',
    lastName: 'García',
    email: 'maria.garcia@example.es',
    phone: '+34123456789',
    street: 'Calle Mayor 123',
    city: 'Madrid',
    state: 'Madrid',
    zipCode: '28001',
    country: 'Spain',
    preferredContact: 'email' as const,
    interests: ['Travel', 'Art'],
    cardNumber: '5555 5555 5555 4444',
    cardholderName: 'Maria García',
    expiryDate: '03/26',
    cvv: '456',
    sameAsShipping: false,
    billingAddress: {
      street: 'Billing Street 456',
      city: 'Barcelona',
      state: 'Catalonia',
      zipCode: '08001',
      country: 'Spain',
    },
  },
  minimalUser: {
    firstName: 'Min',
    lastName: 'User',
    email: 'min@example.com',
    phone: '1111111111',
    street: 'A',
    city: 'B',
    state: 'C',
    zipCode: '12345',
    country: 'D',
    preferredContact: 'sms' as const,
    interests: ['Gaming'],
    cardNumber: '3782 822463 10005',
    cardholderName: 'Min User',
    expiryDate: '01/30',
    cvv: '1234',
    sameAsShipping: true,
  },
};

export const invalidTestData = {
  invalidEmails: [
    'notanemail',
    'missing@domain',
    '@missinguser.com',
    'spaces in@email.com',
    'toolong'.repeat(50) + '@example.com',
  ],
  invalidPhones: [
    '123',
    'abc',
    '123-456-7890-extra',
    '',
  ],
  invalidZipCodes: [
    '123',
    'abc',
    '',
  ],
  invalidCardNumbers: [
    '4111 1111 1111 1112', // Invalid Luhn
    '123', // Too short
    '12345678901234567890', // Too long
    'abcd efgh ijkl mnop', // Non-numeric
  ],
  invalidExpiryDates: [
    '13/25', // Invalid month
    '00/25', // Invalid month
    '12/20', // Past date (assuming current year > 2020)
    '1/25', // Single digit month
    'ab/cd', // Non-numeric
  ],
  invalidCVVs: [
    '12', // Too short
    '12345', // Too long
    'abc', // Non-numeric
  ],
};

export async function waitForFormSubmission(page: Page) {
  await expect(page.locator('text=Form submitted successfully!')).toBeVisible({ timeout: 10000 });
}

export async function takeScreenshot(page: Page, name: string) {
  await page.screenshot({ path: `test-results/${name}.png`, fullPage: true });
}

export async function expectButtonState(page: Page, buttonText: string, expectedState: 'enabled' | 'disabled') {
  const button = page.locator(`button:has-text("${buttonText}")`);
  if (expectedState === 'enabled') {
    await expect(button).toBeEnabled();
  } else {
    await expect(button).toBeDisabled();
  }
}

export async function clearAllFormFields(page: Page) {
  const inputs = page.locator('input[type="text"], input[type="email"], input[type="tel"], input[type="password"]');
  const count = await inputs.count();

  for (let i = 0; i < count; i++) {
    await inputs.nth(i).clear();
  }

  const checkboxes = page.locator('input[type="checkbox"]');
  const checkboxCount = await checkboxes.count();

  for (let i = 0; i < checkboxCount; i++) {
    await checkboxes.nth(i).uncheck();
  }
}

export function getRandomTestData(): Partial<FormData> {
  const random = Math.random().toString(36).substring(7);
  return {
    firstName: `Test${random}`,
    lastName: `User${random}`,
    email: `test${random}@example.com`,
    phone: `555${Math.floor(Math.random() * 10000).toString().padStart(7, '0')}`,
    street: `${Math.floor(Math.random() * 9999)} Test St`,
    city: `Test City ${random}`,
    state: 'CA',
    zipCode: Math.floor(Math.random() * 90000 + 10000).toString(),
    country: 'USA',
  };
}