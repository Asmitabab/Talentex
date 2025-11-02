// GET /api/dashboard/[jobId]
// Gets all related stats for a single job dashboard. (Protected HR route)

import dbConnect from '@/lib/mongodb';
import JobOpenings from '@/models/JobOpenings';
import Applications from '@/models/Applications';
import Summary from '@/models/Summary';
import OverallStats from '@/models/OverallStats';
import EvaluationStatus from '@/models/EvaluationStatus'; // Import the new model
import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';

export async function GET(request, { params }) {
  const authCheck = await verifyAuth();
  if (!authCheck.success) return authCheck;
  const { user } = authCheck;
  
  const { jobId } = params;

  try {
    await dbConnect();

    // 1. Get the Job itself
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

    // 2. Get all Applications for this job (created by the AI)
    const applications = await Applications.find({ 
      jobId: jobId, 
      companyId: user.companyId 
    });

    // 3. Get all Summaries for these applications (created by the AI)
    const applicationIds = applications.map(app => app.applicationId);
    const summaries = await Summary.find({ 
      applicationId: { $in: applicationIds } 
    });

    // 4. Get the Overall Job Stats (updated by the AI)
    const stats = await OverallStats.findOne({ jobId: jobId });

    // 5. === NEW: Get the Evaluation Status and Insights ===
    const evaluationStatus = await EvaluationStatus.findOne({ jobId: jobId });

    // 6. Combine and return all data
    const dashboardData = {
      job,
      applications,
      summaries,
      stats: stats || { numberOfApplicants: 0, numberOfShortlistedApplicants: 0, skillsScore: [] },
      evaluation: evaluationStatus || { status: 'Not Started', currentInsight: 'N/A', history: [] }
    };

    return NextResponse.json({ success: true, data: dashboardData }, { status: 200 });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return NextResponse.json(
      { success: false, error: 'Server Error' },
      { status: 500 }
    );
  }
}

