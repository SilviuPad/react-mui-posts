import { Control, Controller, FieldErrors } from 'react-hook-form';
import { TextField, Grid } from '@mui/material';
import type { CompleteFormData } from '../types/form';

interface PersonalInfoStepProps {
  control: Control<CompleteFormData>;
  errors: FieldErrors<CompleteFormData>;
}

export function PersonalInfoStep({ control, errors }: PersonalInfoStepProps) {
  return (
    <Grid container spacing={3}>
      <Grid xs={12} sm={6}>
        <Controller
          name="firstName"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="First Name"
              error={!!errors.firstName}
              helperText={errors.firstName?.message}
              aria-describedby="firstName-helper"
            />
          )}
        />
      </Grid>
      <Grid xs={12} sm={6}>
        <Controller
          name="lastName"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="Last Name"
              error={!!errors.lastName}
              helperText={errors.lastName?.message}
              aria-describedby="lastName-helper"
            />
          )}
        />
      </Grid>
      <Grid xs={12}>
        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="Email Address"
              type="email"
              error={!!errors.email}
              helperText={errors.email?.message}
              aria-describedby="email-helper"
            />
          )}
        />
      </Grid>
      <Grid xs={12}>
        <Controller
          name="phone"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="Phone Number"
              type="tel"
              error={!!errors.phone}
              helperText={errors.phone?.message}
              aria-describedby="phone-helper"
            />
          )}
        />
      </Grid>
    </Grid>
  );
}