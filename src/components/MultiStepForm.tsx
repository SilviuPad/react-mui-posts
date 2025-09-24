import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Stepper,
  Step,
  StepLabel,
  Typography,
  Alert,
  Container,
  Fade,
} from '@mui/material';
import { PersonalInfoStep } from './PersonalInfoStep';
import { AddressInfoStep } from './AddressInfoStep';
import { CreditCardStep } from './CreditCardStep';
import { PreferencesStep } from './PreferencesStep';
import {
  formSteps,
  completeFormSchema,
  personalInfoSchema,
  addressInfoSchema,
  preferencesSchema,
  creditCardSchema,
  type CompleteFormData
} from '../types/form';

export function MultiStepForm() {
  const [activeStep, setActiveStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const {
    control,
    handleSubmit,
    trigger,
    getValues,
    watch,
    formState: { errors, isValid },
  } = useForm<CompleteFormData>({
    resolver: zodResolver(completeFormSchema),
    mode: 'onChange',
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
      cardNumber: '',
      expiryDate: '',
      cvv: '',
      cardholderName: '',
      billingAddress: {
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: '',
      },
      sameAsShipping: true,
      newsletter: false,
      notifications: true,
      marketingEmails: false,
      preferredContact: 'email',
      interests: [],
    },
  });

  const getFieldsForStep = (step: number): (keyof CompleteFormData)[] => {
    switch (step) {
      case 0: // Personal Information
        return ['firstName', 'lastName', 'email', 'phone'];
      case 1: // Address Details
        return ['street', 'city', 'state', 'zipCode', 'country'];
      case 2: // Payment Information
        const fields: (keyof CompleteFormData)[] = ['cardNumber', 'expiryDate', 'cvv', 'cardholderName'];
        // Only validate billing address if not same as shipping
        const formData = getValues();
        if (!formData.sameAsShipping) {
          fields.push('billingAddress');
        }
        return fields;
      case 3: // Preferences
        return ['preferredContact', 'interests'];
      default:
        return [];
    }
  };

  // Watch all form values to trigger re-render when they change
  const allValues = watch();

  const isCurrentStepValid = () => {
    const fieldsToCheck = getFieldsForStep(activeStep);

    // Check if there are any errors for the current step fields
    const hasErrors = fieldsToCheck.some((field) => errors[field]);
    if (hasErrors) return false;

    // Check if all required fields have values
    const hasAllValues = fieldsToCheck.every((field) => {
      const value = allValues[field];
      if (field === 'interests') {
        // Special case for interests array
        return Array.isArray(value) && value.length > 0;
      }
      return value && value.toString().trim() !== '';
    });

    return hasAllValues;
  };

  const getStepSchema = (step: number) => {
    const stepSchemas = [
      personalInfoSchema,    // step 0: Personal Information
      addressInfoSchema,     // step 1: Address Details
      creditCardSchema,      // step 2: Payment Information
      preferencesSchema,     // step 3: Preferences
    ];
    return stepSchemas[step];
  };

  const handleNext = async () => {
    const fieldsToValidate = getFieldsForStep(activeStep);
    const isStepValid = await trigger(fieldsToValidate);

    if (isStepValid) {
      if (activeStep === formSteps.length - 1) {
        await handleFinalSubmit();
      } else {
        setActiveStep((prev) => prev + 1);
      }
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const formData = getValues();
      console.log('Form submitted:', formData);

      setSubmitSuccess(true);
    } catch (error) {
      console.error('Submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return <PersonalInfoStep control={control} errors={errors} />;
      case 1:
        return <AddressInfoStep control={control} errors={errors} />;
      case 2:
        return <CreditCardStep control={control} errors={errors} />;
      case 3:
        return <PreferencesStep control={control} errors={errors} />;
      default:
        return null;
    }
  };

  if (submitSuccess) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Fade in={submitSuccess}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 6 }}>
              <Typography variant="h4" color="success.main" gutterBottom>
                🎉 Success!
              </Typography>
              <Typography variant="h6" gutterBottom>
                Your form has been submitted successfully
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                Thank you for providing your information. We'll be in touch soon!
              </Typography>
              <Button
                variant="contained"
                onClick={() => {
                  setSubmitSuccess(false);
                  setActiveStep(0);
                }}
              >
                Submit Another Form
              </Button>
            </CardContent>
          </Card>
        </Fade>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Card>
        <CardHeader
          title="Registration Form"
          subheader="Please fill out all required information"
          sx={{ textAlign: 'center', pb: 0 }}
        />

        <CardContent>
          {/* Stepper */}
          <Box sx={{ mb: 4 }}>
            <Stepper activeStep={activeStep} alternativeLabel>
              {formSteps.map((step) => (
                <Step key={step.id}>
                  <StepLabel>{step.title}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Box>

          {/* Step Content */}
          <Box sx={{ mb: 4 }}>
            <Typography variant="h6" gutterBottom>
              {formSteps[activeStep].title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {formSteps[activeStep].description}
            </Typography>

            <form onSubmit={handleSubmit(handleFinalSubmit)}>
              {renderStepContent(activeStep)}
            </form>
          </Box>

          {/* Error Alert */}
          {Object.keys(errors).length > 0 && (
            <Alert severity="error" sx={{ mb: 3 }}>
              Please fix the errors above before continuing.
            </Alert>
          )}

          {/* Navigation Buttons */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              disabled={activeStep === 0}
              onClick={handleBack}
              variant="outlined"
            >
              Back
            </Button>

            <Button
              variant="contained"
              onClick={handleNext}
              disabled={isSubmitting || !isCurrentStepValid()}
            >
              {isSubmitting
                ? 'Submitting...'
                : activeStep === formSteps.length - 1
                ? 'Submit'
                : 'Next'}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
}