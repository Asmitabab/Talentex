// This is our new Authentication helper file.

import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error('Please define the JWT_SECRET environment variable inside .env.local');
}

// This is the "middleware" function to protect routes
export async function verifyAuth() {
  const cookieStore = cookies();
  const token = cookieStore.get('token')?.value;

  if (!token) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized: No token provided' },
      { status: 401 }
    );
  }

  try {
    // Verify the token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Return the user's data (payload) if verification is successful
    return { success: true, user: decoded };
  } catch (error) {
    // If verification fails (e.g., token expired, invalid signature)
    return NextResponse.json(
      { success: false, error: 'Unauthorized: Invalid token' },
      { status: 401 }
    );
  }
}

// Function to create a JWT
export function createToken(payload) {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: '1d', // Token expires in 1 day
  });
}
