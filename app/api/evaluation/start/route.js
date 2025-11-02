// POST /api/evaluation/start
// Tells the AI service to start an evaluation for a job. (Protected HR route)

import dbConnect from '@/lib/mongodb';
import JobOpenings from '@/models/JobOpenings';
import EvaluationStatus from '@/models/EvaluationStatus';
import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';

export async function POST(request) {
  const authCheck = await verifyAuth();
  if (!authCheck.success) return authCheck;
  const { user } = authCheck;

  // 1. Get the jobId and resumeSource (e.g., Drive link) from the HR
  const { jobId, resumeSource } = await request.json();

  if (!jobId || !resumeSource) {
    return NextResponse.json(
      { success: false, error: 'Job ID and Resume Source (e.g., drive link, csv) are required' },
      { status: 400 }
    );
  }
  
  // 2. Define the AI Service URL (from your .env.local)
  const AI_SERVICE_URL = process.env.AI_SERVICE_URL_START_EVAL; // e.g., http://localhost:8001/start-evaluation
  
  if (!AI_SERVICE_URL) {
     return NextResponse.json(
      { success: false, error: 'AI Service URL is not configured' },
      { status: 500 }
    );
  }

  try {
    await dbConnect();
    
    // 3. Verify the job exists and belongs to the user's company
    const job = await JobOpenings.findOne({ 
      jobId: jobId, 
      companyId: user.companyId 
    });
    
    if (!job) {
      return NextResponse.json(
        { success: false, error: 'Job not found or unauthorized' },
        { status: 404 }
      );
    }
    
    // 4. Update your local database status immediately
    // The AI service will update this later with more details
    const status = await EvaluationStatus.findOneAndUpdate(
      { jobId: jobId },
      { 
        status: 'Parsing Resumes',
        currentInsight: 'Sent request to AI service. Pending confirmation...',
        companyId: user.companyId,
        $push: { history: { message: 'Evaluation started by HR.' } }
      },
      { upsert: true, new: true } // Create if it doesn't exist
    );

    // 5. === CALL THE AI SERVICE (Fire-and-Forget) ===
    // We tell the AI service to start, but we don't wait for it to finish.
    // It will work in the background.
    
    fetch(AI_SERVICE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jobId: jobId,
        companyId: user.companyId,
        resumeSource: resumeSource, // The Google Drive link, etc.
        jobRequirements: job.testingRequirements // Pass the job requirements to the AI
      }),
    }).catch(err => {
      // If the call fails, we log it, but we don't block the user.
      // The AI service might be temporarily down.
      console.error('Failed to trigger AI service:', err.message);
      // In a real app, you might add a retry queue here.
    });

    // 6. Return the new status to the frontend immediately
    return NextResponse.json(
      { success: true, message: 'Evaluation started!', data: status },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error starting evaluation:', error);
    return NextResponse.json(
      { success: false, error: 'Server Error' },
      { status: 500 }
    );
  }
}
