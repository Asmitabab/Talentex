// POST /api/auth/login
// Logs in an HR user and sets a secure httpOnly cookie with the JWT.

import dbConnect from '@/lib/mongodb';
import Hr from '@/models/Hr';
import bcrypt from 'bcryptjs';
import { createToken } from '@/lib/auth'; // Our helper function from lib/auth.js
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(request) {
  try {
    await dbConnect();

    const { email, password } = await request.json();

    if (!email || !password) {
        return NextResponse.json(
            { success: false, error: 'Email and password are required' },
            { status: 400 }
        );
    }

    // Find user by company email, and explicitly select the password
    const user = await Hr.findOne({ companyEmail: email }).select('+password');
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Check password
    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return NextResponse.json(
        { success: false, error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Create JWT payload
    const payload = {
      hrId: user.hrId,
      companyId: user.companyId,
      name: user.name,
      email: user.companyEmail,
    };

    // Create the token
    const token = createToken(payload);

    // Set the httpOnly cookie
    cookies().set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV !== 'development',
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 60 * 24, // 1 day
    });

    return NextResponse.json(
      { success: true, data: payload },
      { status: 200 }
    );
  } catch (error) {
    console.error('Login Error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

