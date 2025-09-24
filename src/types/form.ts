import { z } from 'zod';

// Step 1: Personal Information
export const personalInfoSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email({ message: 'Please enter a valid email address' }),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
});

// Step 2: Address Information
export const addressInfoSchema = z.object({
  street: z.string().min(5, 'Street address must be at least 5 characters'),
  city: z.string().min(2, 'City must be at least 2 characters'),
  state: z.string().min(2, 'State must be at least 2 characters'),
  zipCode: z.string().min(5, 'ZIP code must be at least 5 characters'),
  country: z.string().min(2, 'Country must be at least 2 characters'),
});

// Step 3: Credit Card Information
export const creditCardSchema = z.object({
  cardNumber: z
    .string()
    .min(1, 'Card number is required')
    .regex(/^\d{4}\s?\d{4}\s?\d{4}\s?\d{4}$/, 'Invalid card number format'),
  expiryDate: z
    .string()
    .min(1, 'Expiry date is required')
    .regex(/^(0[1-9]|1[0-2])\/([0-9]{2})$/, 'Invalid expiry date format (MM/YY)'),
  cvv: z
    .string()
    .min(3, 'CVV must be at least 3 digits')
    .max(4, 'CVV must be at most 4 digits')
    .regex(/^\d+$/, 'CVV must contain only numbers'),
  cardholderName: z
    .string()
    .min(2, 'Cardholder name must be at least 2 characters')
    .regex(/^[a-zA-Z\s]+$/, 'Cardholder name must contain only letters and spaces'),
  billingAddress: z.object({
    street: z.string().min(5, 'Billing street address must be at least 5 characters'),
    city: z.string().min(2, 'Billing city must be at least 2 characters'),
    state: z.string().min(2, 'Billing state must be at least 2 characters'),
    zipCode: z.string().min(5, 'Billing ZIP code must be at least 5 characters'),
    country: z.string().min(2, 'Billing country must be at least 2 characters'),
  }),
  sameAsShipping: z.boolean(),
});

// Step 4: Preferences
export const preferencesSchema = z.object({
  newsletter: z.boolean(),
  notifications: z.boolean(),
  marketingEmails: z.boolean(),
  preferredContact: z.enum(['email', 'phone', 'sms'], {
    message: 'Please select a preferred contact method',
  }),
  interests: z.array(z.string()).min(1, 'Please select at least one interest'),
});

// Complete form schema
export const completeFormSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email({ message: 'Please enter a valid email address' }),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  street: z.string().min(5, 'Street address must be at least 5 characters'),
  city: z.string().min(2, 'City must be at least 2 characters'),
  state: z.string().min(2, 'State must be at least 2 characters'),
  zipCode: z.string().min(5, 'ZIP code must be at least 5 characters'),
  country: z.string().min(2, 'Country must be at least 2 characters'),
  cardNumber: z
    .string()
    .min(1, 'Card number is required')
    .regex(/^[0-9]{4}\s?[0-9]{4}\s?[0-9]{4}\s?[0-9]{4}$/, 'Card number must be 16 digits')
    .refine((val) => {
      // Basic Luhn algorithm check for card validation
      const digits = val.replace(/\s/g, '');
      let sum = 0;
      let shouldDouble = false;

      for (let i = digits.length - 1; i >= 0; i--) {
        let digit = parseInt(digits.charAt(i), 10);

        if (shouldDouble) {
          digit *= 2;
          if (digit > 9) digit -= 9;
        }

        sum += digit;
        shouldDouble = !shouldDouble;
      }

      return sum % 10 === 0;
    }, 'Please enter a valid credit card number'),
  expiryDate: z
    .string()
    .min(1, 'Expiry date is required')
    .regex(/^(0[1-9]|1[0-2])\/([0-9]{2})$/, 'Invalid expiry date format (MM/YY)'),
  cvv: z
    .string()
    .min(3, 'CVV must be at least 3 digits')
    .max(4, 'CVV must be at most 4 digits')
    .regex(/^\d+$/, 'CVV must contain only numbers'),
  cardholderName: z
    .string()
    .min(2, 'Cardholder name must be at least 2 characters')
    .regex(/^[a-zA-Z\s]+$/, 'Cardholder name must contain only letters and spaces'),
  billingAddress: z.object({
    street: z.string().min(5, 'Billing street address must be at least 5 characters'),
    city: z.string().min(2, 'Billing city must be at least 2 characters'),
    state: z.string().min(2, 'Billing state must be at least 2 characters'),
    zipCode: z.string().min(5, 'Billing ZIP code must be at least 5 characters'),
    country: z.string().min(2, 'Billing country must be at least 2 characters'),
  }),
  sameAsShipping: z.boolean(),
  newsletter: z.boolean(),
  notifications: z.boolean(),
  marketingEmails: z.boolean(),
  preferredContact: z.enum(['email', 'phone', 'sms'], {
    message: 'Please select a preferred contact method',
  }),
  interests: z.array(z.string()).min(1, 'Please select at least one interest'),
});

// Type definitions
export type PersonalInfo = z.infer<typeof personalInfoSchema>;
export type AddressInfo = z.infer<typeof addressInfoSchema>;
export type CreditCardInfo = z.infer<typeof creditCardSchema>;
export type Preferences = z.infer<typeof preferencesSchema>;
export type CompleteFormData = z.infer<typeof completeFormSchema>;

// Step configuration
export interface FormStep {
  id: number;
  title: string;
  description: string;
  schema: z.ZodSchema<any>;
}

export const formSteps: FormStep[] = [
  {
    id: 1,
    title: 'Personal Information',
    description: 'Enter your basic information',
    schema: personalInfoSchema,
  },
  {
    id: 2,
    title: 'Address Details',
    description: 'Provide your address information',
    schema: addressInfoSchema,
  },
  {
    id: 3,
    title: 'Payment Information',
    description: 'Enter your credit card details',
    schema: creditCardSchema,
  },
  {
    id: 4,
    title: 'Preferences',
    description: 'Set your preferences and interests',
    schema: preferencesSchema,
  },
];