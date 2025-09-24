import { Control, Controller, FieldErrors } from 'react-hook-form';
import {
  FormControl,
  FormLabel,
  FormControlLabel,
  RadioGroup,
  Radio,
  FormGroup,
  Checkbox,
  Grid,
  Typography,
  FormHelperText,
  Chip,
  Box
} from '@mui/material';
import type { CompleteFormData } from '../types/form';

interface PreferencesStepProps {
  control: Control<CompleteFormData>;
  errors: FieldErrors<CompleteFormData>;
}

const interestOptions = [
  'Technology',
  'Sports',
  'Music',
  'Travel',
  'Cooking',
  'Reading',
  'Gaming',
  'Photography',
  'Art',
  'Fitness'
];

export function PreferencesStep({ control, errors }: PreferencesStepProps) {
  return (
    <Grid container spacing={4}>
      {/* Communication Preferences */}
      <Grid size={12}>
        <Typography variant="h6" gutterBottom>
          Communication Preferences
        </Typography>
        <FormGroup>
          <Controller
            name="newsletter"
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
                label="Subscribe to newsletter"
              />
            )}
          />
          <Controller
            name="notifications"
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
                label="Receive app notifications"
              />
            )}
          />
          <Controller
            name="marketingEmails"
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
                label="Receive marketing emails"
              />
            )}
          />
        </FormGroup>
      </Grid>

      {/* Preferred Contact Method */}
      <Grid size={12}>
        <Controller
          name="preferredContact"
          control={control}
          render={({ field }) => (
            <FormControl error={!!errors.preferredContact} component="fieldset">
              <FormLabel component="legend">Preferred Contact Method</FormLabel>
              <RadioGroup {...field} row>
                <FormControlLabel
                  value="email"
                  control={<Radio />}
                  label="Email"
                />
                <FormControlLabel
                  value="phone"
                  control={<Radio />}
                  label="Phone"
                />
                <FormControlLabel
                  value="sms"
                  control={<Radio />}
                  label="SMS"
                />
              </RadioGroup>
              {errors.preferredContact && (
                <FormHelperText>{errors.preferredContact.message}</FormHelperText>
              )}
            </FormControl>
          )}
        />
      </Grid>

      {/* Interests */}
      <Grid size={12}>
        <Controller
          name="interests"
          control={control}
          render={({ field: { onChange, value } }) => (
            <FormControl error={!!errors.interests} component="fieldset">
              <FormLabel component="legend">Interests (Select at least one)</FormLabel>
              <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {interestOptions.map((interest) => (
                  <Chip
                    key={interest}
                    label={interest}
                    clickable
                    color={value?.includes(interest) ? 'primary' : 'default'}
                    variant={value?.includes(interest) ? 'filled' : 'outlined'}
                    onClick={() => {
                      const currentInterests = value || [];
                      if (currentInterests.includes(interest)) {
                        onChange(currentInterests.filter(i => i !== interest));
                      } else {
                        onChange([...currentInterests, interest]);
                      }
                    }}
                    aria-pressed={value?.includes(interest)}
                  />
                ))}
              </Box>
              {errors.interests && (
                <FormHelperText>{errors.interests.message}</FormHelperText>
              )}
            </FormControl>
          )}
        />
      </Grid>
    </Grid>
  );
}