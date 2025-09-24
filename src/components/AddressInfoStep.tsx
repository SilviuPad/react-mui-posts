import { Control, Controller, FieldErrors } from 'react-hook-form';
import { TextField, Grid } from '@mui/material';
import type { CompleteFormData } from '../types/form';

interface AddressInfoStepProps {
  control: Control<CompleteFormData>;
  errors: FieldErrors<CompleteFormData>;
}

export function AddressInfoStep({ control, errors }: AddressInfoStepProps) {
  return (
    <Grid container spacing={3}>
      <Grid size={12}>
        <Controller
          name="street"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="Street Address"
              error={!!errors.street}
              helperText={errors.street?.message}
              aria-describedby="street-helper"
            />
          )}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <Controller
          name="city"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="City"
              error={!!errors.city}
              helperText={errors.city?.message}
              aria-describedby="city-helper"
            />
          )}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <Controller
          name="state"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="State/Province"
              error={!!errors.state}
              helperText={errors.state?.message}
              aria-describedby="state-helper"
            />
          )}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <Controller
          name="zipCode"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="ZIP/Postal Code"
              error={!!errors.zipCode}
              helperText={errors.zipCode?.message}
              aria-describedby="zipCode-helper"
            />
          )}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <Controller
          name="country"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="Country"
              error={!!errors.country}
              helperText={errors.country?.message}
              aria-describedby="country-helper"
            />
          )}
        />
      </Grid>
    </Grid>
  );
}