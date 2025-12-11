import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Message from '@/models/Message';
import FactCheck from '@/models/FactCheck';
import Group from '@/models/Group';
import User from '@/models/User';

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get date range from query params (default to last 7 days)
    const { searchParams } = new URL(req.url);
    const days = parseInt(searchParams.get('days') || '7');
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Aggregate analytics data
    const totalMessages = await Message.countDocuments({
      timestamp: { $gte: startDate }
    });

    const totalFactChecks = await FactCheck.countDocuments({
      timestamp: { $gte: startDate }
    });

    // Get active users in the period
    const activeUsersResult = await Message.aggregate([
      { $match: { timestamp: { $gte: startDate } } },
      { $group: { _id: "$senderId" } }
    ]);
    const activeUsers = activeUsersResult.length;

    // Get top myths (most fact-checked claims)
    const topMyths = await FactCheck.aggregate([
      { $match: { timestamp: { $gte: startDate } } },
      { $group: { _id: "$claim", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $project: {
          _id: 0,
          claim: "$_id",
          count: 1
        }
      }
    ]);

    // Get fact-check trends over time (daily)
    const factCheckTrends = await FactCheck.aggregate([
      {
        $match: {
          timestamp: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$timestamp" }
          },
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          date: "$_id",
          count: 1
        }
      },
      { $sort: { date: 1 } }
    ]);

    // Get verdict distribution
    const verdictDistribution = await FactCheck.aggregate([
      { $match: { timestamp: { $gte: startDate } } },
      {
        $group: {
          _id: "$verdict",
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          name: "$_id",
          value: "$count"
        }
      }
    ]);

    // Get top categories
    const topCategories = await Group.aggregate([
      {
        $lookup: {
          from: "messages",
          localField: "_id",
          foreignField: "groupId",
          as: "groupMessages"
        }
      },
      {
        $match: {
          "groupMessages.timestamp": { $gte: startDate }
        }
      },
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $project: {
          _id: 0,
          category: "$_id",
          count: 1
        }
      }
    ]);

    return NextResponse.json({
      totalMessages,
      totalFactChecks,
      activeUsers,
      topMyths,
      factCheckTrends,
      verdictDistribution,
      topCategories
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}