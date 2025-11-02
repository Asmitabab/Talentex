// POST /api/auth/register
// Creates a new HR user and their company if it doesn't exist.

import dbConnect from '@/lib/mongodb';
import Hr from '@/models/Hr';
import Companies from '@/models/Companies';
import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    await dbConnect();

    const { name, personalEmail, companyEmail, phoneNo, companyId, password, companyName } = await request.json();

    // --- Validation ---
    if (!name || !personalEmail || !companyEmail || !phoneNo || !companyId || !password) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }
    
    // Check if user already exists
    const existingUser = await Hr.findOne({ $or: [{ personalEmail }, { companyEmail }] });
    if (existingUser) {
      return NextResponse.json(
        { success: false, error: 'User with this email already exists' },
        { status: 400 }
      );
    }

    // --- Company Logic ---
    // Check if company exists, if not, create it
    let company = await Companies.findOne({ companyId });
    if (!company) {
      if (!companyName) {
        return NextResponse.json(
          { success: false, error: 'A name is required for a new company' },
          { status: 400 }
        );
      }
      company = new Companies({ companyId, companyName });
      await company.save();
    }

    // --- User Creation ---
    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate a unique hrId
    const hrId = `${companyId}_${Date.now()}`;

    const newUser = new Hr({
      hrId,
      name,
      personalEmail,
      companyEmail,
      phoneNo,
      companyId,
      password: hashedPassword,
    });

    await newUser.save();

    // Don't return the password
    newUser.password = undefined;

    return NextResponse.json(
      { success: true, data: newUser },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration Error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

