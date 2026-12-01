import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  turnstileToken: z.string().optional(), // Prepared for Turnstile
})

export const registerSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  turnstileToken: z.string().optional(),
})

export const verifyEmailSchema = z.object({
  email: z.string().email('Invalid email address'),
  otp: z.string().trim().min(6, 'Verification code must be at least 6 digits').max(10, 'Verification code is invalid'),
})

export const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  turnstileToken: z.string().optional(),
})

export const resetPasswordSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters long'),
})

export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, 'Enter your current password'),
    new_password: z.string().min(8, 'New password must be at least 8 characters long').max(72, 'Password is too long'),
    confirm_password: z.string(),
  })
  .refine((d) => d.new_password === d.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  })
  .refine((d) => d.new_password !== d.current_password, {
    message: 'New password must be different from your current password',
    path: ['new_password'],
  })

export const setNewPasswordSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters long').max(72, 'Password is too long'),
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  })
