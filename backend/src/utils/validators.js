const { z } = require('zod');

const name = z.string({ required_error: 'Name is required' }).trim()
  .min(20, 'Name must be at least 20 characters')
  .max(60, 'Name must be at most 60 characters');
const email = z.string({ required_error: 'Email is required' }).trim().toLowerCase()
  .max(255, 'Email is too long').email('Enter a valid email address');
const address = z.string({ required_error: 'Address is required' }).trim()
  .min(1, 'Address is required').max(400, 'Address must be at most 400 characters');
const password = z.string({ required_error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .max(16, 'Password must be at most 16 characters')
  .regex(/[A-Z]/, 'Password needs at least one uppercase letter')
  .regex(/[^A-Za-z0-9]/, 'Password needs at least one special character');

const signupSchema = z.object({ name, email, address, password });
const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, 'Email is required'),
  password: z.string().min(1, 'Password is required'),
});
const adminUserSchema = signupSchema.extend({
  role: z.enum(['admin', 'user', 'owner'], { errorMap: () => ({ message: 'Choose a valid role' }) }),
});
const storeSchema = z.object({
  name, email, address,
  ownerId: z.preprocess((v) => (v === '' || v === undefined ? null : v),
    z.coerce.number().int().positive().nullable()),
});
const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: password,
});
const ratingSchema = z.object({
  rating: z.coerce.number({ invalid_type_error: 'Rating must be a number' })
    .int('Rating must be a whole number').min(1, 'Minimum rating is 1').max(5, 'Maximum rating is 5'),
});

module.exports = { signupSchema, loginSchema, adminUserSchema, storeSchema, passwordChangeSchema, ratingSchema };
