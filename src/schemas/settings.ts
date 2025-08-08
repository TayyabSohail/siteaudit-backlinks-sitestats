import { z } from 'zod';

export const userSettingsSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  dataForSeoUsername: z.string().email(),
  dataForSeoPassword: z.string().nonempty(),
  dataForSeoMinBalance: z
    .number()
    .min(-10, 'Minimum balance required must be greater than 0')
    .default(10),
  domDetailerApiKey: z.string().nonempty(),
  domDetailerMinBalance: z
    .number()
    .min(0, 'Minimum credits required must be greater than 0')
    .default(5),
});

export type UserSettingsFormValues = z.infer<typeof userSettingsSchema>;
