import { Request, Response } from 'express';
import prisma from '../utils/database';
import { hashPassword, comparePassword } from '../utils/bcrypt';
import { generateToken } from '../utils/jwt';
import { sendSuccess, sendError } from '../utils/response';
import {
  signupSchema,
  signinSchema,
  forgotPasswordSchema,
} from '../utils/validation';
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
} from '../services/emailService';
import crypto from 'crypto';

export const signup = async (req: Request, res: Response): Promise<Response> => {
  try {
    const validatedData = signupSchema.parse(req.body);

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: validatedData.email },
          { employeeId: validatedData.employeeId },
        ],
      },
    });

    if (existingUser) {
      return sendError(res, 'User with this email or employee ID already exists', 409);
    }

    // Hash password
    const passwordHash = await hashPassword(validatedData.password);

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');

    // Create user
    const user = await prisma.user.create({
      data: {
        employeeId: validatedData.employeeId,
        email: validatedData.email,
        passwordHash,
        role: validatedData.role || 'EMPLOYEE',
        verificationToken,
      },
      select: {
        id: true,
        employeeId: true,
        email: true,
        role: true,
        isVerified: true,
        createdAt: true,
      },
    });

    // Create profile
    await prisma.profile.create({
      data: {
        userId: user.id,
        firstName: validatedData.employeeId, // Default, can be updated later
      },
    });

    // Send verification email
    try {
      await sendVerificationEmail(user.email, verificationToken);
    } catch (emailError) {
      console.error('Failed to send verification email:', emailError);
      // Continue even if email fails
    }

    return sendSuccess(
      res,
      {
        user,
        message: 'User created successfully. Please check your email for verification.',
      },
      'Signup successful',
      201
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return sendError(res, 'Validation failed', 400, 'VALIDATION_ERROR');
    }
    return sendError(res, error.message || 'Signup failed', 500);
  }
};

export const signin = async (req: Request, res: Response): Promise<Response> => {
  try {
    const validatedData = signinSchema.parse(req.body);

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: validatedData.email },
      include: {
        profile: true,
      },
    });

    if (!user) {
      return sendError(res, 'Invalid email or password', 401);
    }

    // Verify password
    const isPasswordValid = await comparePassword(
      validatedData.password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      return sendError(res, 'Invalid email or password', 401);
    }

    // Check if verified
    if (!user.isVerified) {
      return sendError(
        res,
        'Please verify your email before signing in',
        403,
        'EMAIL_NOT_VERIFIED'
      );
    }

    // Generate token
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
      employeeId: user.employeeId,
    });

    return sendSuccess(
      res,
      {
        token,
        user: {
          id: user.id,
          employeeId: user.employeeId,
          email: user.email,
          role: user.role,
          profile: user.profile,
        },
      },
      'Signin successful'
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return sendError(res, 'Validation failed', 400);
    }
    return sendError(res, error.message || 'Signin failed', 500);
  }
};

export const verifyEmail = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { token } = req.params;

    const user = await prisma.user.findFirst({
      where: { verificationToken: token },
    });

    if (!user) {
      return sendError(res, 'Invalid verification token', 400);
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        isVerified: true,
        verificationToken: null,
      },
    });

    return sendSuccess(
      res,
      { userId: user.id },
      'Email verified successfully'
    );
  } catch (error: any) {
    return sendError(res, error.message || 'Verification failed', 500);
  }
};

export const forgotPassword = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const validatedData = forgotPasswordSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });

    if (!user) {
      // Don't reveal if user exists
      return sendSuccess(
        res,
        null,
        'If an account exists, a password reset link has been sent to your email'
      );
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 3600000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetPasswordToken: resetToken,
        resetPasswordExpires: resetExpires,
      },
    });

    // Send reset email
    try {
      await sendPasswordResetEmail(user.email, resetToken);
    } catch (emailError) {
      console.error('Failed to send password reset email:', emailError);
    }

    return sendSuccess(
      res,
      null,
      'If an account exists, a password reset link has been sent to your email'
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return sendError(res, 'Validation failed', 400);
    }
    return sendError(res, error.message || 'Failed to process request', 500);
  }
};

