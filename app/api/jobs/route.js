// POST /api/jobs (create a new job)
// GET /api/jobs (get all jobs for the HR's company)
import dbConnect from '@/lib/mongodb';
import JobOpenings from '@/models/JobOpenings';
import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';

export async function POST(request) {
  const authCheck = await verifyAuth();
  if (!authCheck.success) return authCheck;
  const { user } = authCheck;

  try {
    await dbConnect();
    const body = await request.json();
    const newJobId = `${user.companyId}_${Date.now()}`;

    const newJob = new JobOpenings({
      ...body,
      jobId: newJobId,
      hrId: user.hrId,
      companyId: user.companyId,
    });
    
    await newJob.save();

    // Also create the initial "Not Started" status for this job
    const newStatus = new (require('@/models/EvaluationStatus').default)({
        jobId: newJobId,
        companyId: user.companyId,
        status: 'Not Started',
        currentInsight: 'Job created. Resumes can now be uploaded.'
    });
    await newStatus.save();

    return NextResponse.json(
      { success: true, data: newJob },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating job:', error);
    return NextResponse.json(
      { success: false, error: 'Server Error' },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  const authCheck = await verifyAuth();
  if (!authCheck.success) return authCheck;
  const { user } = authCheck;

  try {
    await dbConnect();

    // --- NEW LOGIC ---
    // Use an aggregation pipeline to "join" JobOpenings with EvaluationStatus
    const jobsWithStatus = await JobOpenings.aggregate([
      {
        // 1. Find all jobs for the user's company
        $match: { companyId: user.companyId }
      },
      {
        // 2. Sort them (e.g., newest first)
        $sort: { date: -1 }
      },
      {
        // 3. Perform a "left join" to the 'evaluationstatuses' collection
        $lookup: {
          from: 'evaluationstatuses', // The *collection* name (lowercase, plural)
          localField: 'jobId',        // Field from JobOpenings
          foreignField: 'jobId',      // Field from EvaluationStatus
          as: 'evaluation'            // Name of the new array field
        }
      },
      {
        // 4. $lookup returns an array, but we only want one status object.
        // $unwind will deconstruct the array. Use 'preserveNullAndEmptyArrays'
        // to keep jobs even if they have no status doc yet.
        $unwind: {
          path: '$evaluation',
          preserveNullAndEmptyArrays: true
        }
      },
      {
        // 5. Add a 'status' field to the root of the job object
        $addFields: {
           status: { $ifNull: [ "$evaluation.status", "Not Started" ] }
        }
      }
    ]);

    return NextResponse.json({ success: true, data: jobsWithStatus }, { status: 200 });
  } catch (error) {
    console.error('Error fetching jobs with status:', error);
    return NextResponse.json(
      { success: false, error: 'Server Error' },
      { status: 500 }
    );
  }
}

