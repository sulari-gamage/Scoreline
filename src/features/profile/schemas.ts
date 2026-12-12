import { z } from 'zod';

const nameField = z
  .string()
  .trim()
  .min(1, 'This field is required.')
  .max(50, 'Use 50 characters or fewer.');

/** Validates the Edit profile form. */
export const editProfileSchema = z.object({
  firstName: nameField,
  lastName: nameField,
  email: z.email({ error: 'Enter a valid email address.' }),
});

export type EditProfileValues = z.infer<typeof editProfileSchema>;

/** Validates profile details read back from storage. */
export const storedProfileSchema = editProfileSchema.extend({
  username: z.string().min(1).max(64),
});
