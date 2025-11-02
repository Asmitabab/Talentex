// GET /api/jobs/[jobId] (Get a single job)
// PUT /api/jobs/[jobId] (Update a single job)
// DELETE /api/jobs/[jobId] (Delete a single job)

import dbConnect from '@/lib/mongodb';
import JobOpenings from '@/models/JobOpenings';
import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';

// Get a single job
export async function GET(request, { params }) {
  const authCheck = await verifyAuth();
  if (!authCheck.success) return authCheck;
  const { user } = authCheck;
  
  const { jobId } = params;

  try {
    await dbConnect();

    const job = await JobOpenings.findOne({ 
      jobId: jobId, 
      companyId: user.companyId // Security: Ensure HR can only get their own company's jobs
    });

    if (!job) {
      return NextResponse.json(
        { success: false, error: 'Job not found or unauthorized' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: job }, { status: 200 });
  } catch (error) {
    console.error('Error fetching job:', error);
    return NextResponse.json(
      { success: false, error: 'Server Error' },
      { status: 500 }
    );
  }
}

// Update a single job
export async function PUT(request, { params }) {
  const authCheck = await verifyAuth();
  if (!authCheck.success) return authCheck;
  const { user } = authCheck;

  const { jobId } = params;
  
  try {
    await dbConnect();
    const body = await request.json();

    // Security: Ensure user can only edit their own company's jobs
    const updatedJob = await JobOpenings.findOneAndUpdate(
      { 
        jobId: jobId, 
        companyId: user.companyId 
      },
      body, // The update data
      { new: true, runValidators: true } // Return the new doc and run schema validators
    );

    if (!updatedJob) {
      return NextResponse.json(
        { success: false, error: 'Job not found or unauthorized' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: updatedJob }, { status: 200 });
  } catch (error) {
    console.error('Error updating job:', error);
    return NextResponse.json(
      { success: false, error: 'Server Error' },
      { status: 500 }
    );
  }
}

// Delete a single job
export async function DELETE(request, { params }) {
    const authCheck = await verifyAuth();
    if (!authCheck.success) return authCheck;
    const { user } = authCheck;

    const { jobId } = params;

    try {
        await dbConnect();

        const deletedJob = await JobOpenings.findOneAndDelete({
            jobId: jobId,
            companyId: user.companyId // Security check
        });

        if (!deletedJob) {
            return NextResponse.json(
                { success: false, error: 'Job not found or unauthorized' },
                { status: 404 }
            );
        }
        
        // TODO: In a real app, you would also delete all associated
        // Applications, Summaries, Stats, etc. This is a "cascade delete".

        return NextResponse.json({ success: true, message: "Job deleted" }, { status: 200 });
    } catch (error) {
        console.error('Error deleting job:', error);
        return NextResponse.json(
            { success: false, error: 'Server Error' },
            { status: 500 }
        );
    }
}

