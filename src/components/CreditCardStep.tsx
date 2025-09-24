import { Control, Controller, FieldErrors, useWatch } from 'react-hook-form';
import {
  TextField,
  Grid,
  Typography,
  FormControlLabel,
  Checkbox,
  Box,
  InputAdornment,
  Paper
} from '@mui/material';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import SecurityIcon from '@mui/icons-material/Security';
import type { CompleteFormData } from '../types/form';

interface CreditCardStepProps {
  control: Control<CompleteFormData>;
  errors: FieldErrors<CompleteFormData>;
}

export function CreditCardStep({ control, errors }: CreditCardStepProps) {
  const sameAsShipping = useWatch({ control, name: 'sameAsShipping' });

  const formatCardNumber = (value: string) => {
    // Remove all non-digits
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    // Add space every 4 digits
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiryDate = (value: string) => {
    // Remove all non-digits
    const v = value.replace(/\D/g, '');
    // Add slash after 2 digits
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  return (
    <Box>
      {/* Credit Card Information */}
      <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CreditCardIcon />
          Credit Card Information
        </Typography>
        <Grid container spacing={3}>
          <Grid size={12}>
            <Controller
              name="cardNumber"
              control={control}
              render={({ field: { onChange, value, ...field } }) => (
                <TextField
                  {...field}
                  fullWidth
                  label="Card Number"
                  placeholder="1234 5678 9012 3456"
                  value={value}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(formatCardNumber(e.target.value))}
                  error={!!errors.cardNumber}
                  helperText={errors.cardNumber?.message}
                  inputProps={{ maxLength: 19 }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <CreditCardIcon />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              )}
            />
          </Grid>
          <Grid size={12}>
            <Controller
              name="cardholderName"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  label="Cardholder Name"
                  placeholder="John Doe"
                  error={!!errors.cardholderName}
                  helperText={errors.cardholderName?.message}
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name="expiryDate"
              control={control}
              render={({ field: { onChange, value, ...field } }) => (
                <TextField
                  {...field}
                  fullWidth
                  label="Expiry Date"
                  placeholder="MM/YY"
                  value={value}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(formatExpiryDate(e.target.value))}
                  error={!!errors.expiryDate}
                  helperText={errors.expiryDate?.message}
                  inputProps={{ maxLength: 5 }}
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name="cvv"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  label="CVV"
                  placeholder="123"
                  type="password"
                  error={!!errors.cvv}
                  helperText={errors.cvv?.message}
                  inputProps={{ maxLength: 4 }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SecurityIcon />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              )}
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Billing Address */}
      <Paper elevation={1} sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Billing Address
        </Typography>

        <Box sx={{ mb: 3 }}>
          <Controller
            name="sameAsShipping"
            control={control}
            render={({ field: { onChange, value, ...field } }) => (
              <FormControlLabel
                control={
                  <Checkbox
                    {...field}
                    checked={value}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.checked)}
                  />
                }
                label="Same as shipping address"
              />
            )}
          />
        </Box>

        {!sameAsShipping && (
          <Grid container spacing={3}>
            <Grid size={12}>
              <Controller
                name="billingAddress.street"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Street Address"
                    error={!!errors.billingAddress?.street}
                    helperText={errors.billingAddress?.street?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="billingAddress.city"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="City"
                    error={!!errors.billingAddress?.city}
                    helperText={errors.billingAddress?.city?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="billingAddress.state"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="State/Province"
                    error={!!errors.billingAddress?.state}
                    helperText={errors.billingAddress?.state?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="billingAddress.zipCode"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="ZIP/Postal Code"
                    error={!!errors.billingAddress?.zipCode}
                    helperText={errors.billingAddress?.zipCode?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="billingAddress.country"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Country"
                    error={!!errors.billingAddress?.country}
                    helperText={errors.billingAddress?.country?.message}
                  />
                )}
              />
            </Grid>
          </Grid>
        )}
      </Paper>
    </Box>
  );
}