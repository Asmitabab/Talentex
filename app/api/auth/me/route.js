// GET /api/auth/me
// Checks the cookie and returns the logged-in user's data.

import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth'; // Our helper function from lib/auth.js

export async function GET() {
  // Verify Authentication
  const authCheck = await verifyAuth();
  
  // verifyAuth returns a NextResponse on failure, so we can just return it
  if (!authCheck.success) {
    return authCheck; 
  }

  // On success, return the user payload from the token
  return NextResponse.json(
    { success: true, data: authCheck.user },
    { status: 200 }
  );
}

