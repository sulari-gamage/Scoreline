import { editProfileSchema } from '../../src/features/profile/schemas';

describe('editProfileSchema', () => {
  it('trims names and accepts a valid email', () => {
    const result = editProfileSchema.parse({
      firstName: '  Emily ',
      lastName: 'Johnson',
      email: 'emily@example.com',
    });

    expect(result.firstName).toBe('Emily');
  });

  it('rejects an empty first name', () => {
    const result = editProfileSchema.safeParse({
      firstName: '   ',
      lastName: 'Johnson',
      email: 'emily@example.com',
    });

    expect(result.success).toBe(false);
  });

  it('rejects an invalid email', () => {
    const result = editProfileSchema.safeParse({
      firstName: 'Emily',
      lastName: 'Johnson',
      email: 'not-an-email',
    });

    expect(result.success).toBe(false);
  });
});
