'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Card from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface AnalyticsData {
  totalMessages: number;
  totalFactChecks: number;
  activeUsers: number;
  topMyths: Array<{
    claim: string;
    count: number;
  }>;
  factCheckTrends: Array<{
    date: string;
    count: number;
  }>;
  verdictDistribution: Array<{
    name: string;
    value: number;
  }>;
  topCategories: Array<{
    category: string;
    count: number;
  }>;
}

export default function AnalyticsDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    } else if (status === 'authenticated') {
      fetchAnalytics();
    }
  }, [status, router]);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('/api/analytics');
      if (response.ok) {
        const data = await response.json();
        setAnalytics(data);
      } else {
        console.error('Error fetching analytics:', response.statusText);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-2xl font-semibold text-gray-700">Loading analytics...</div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-2xl text-red-600">Error loading analytics</div>
      </div>
    );
  }

  // Colors for charts
  const VERDICT_COLORS = ['#10B981', '#EF4444', '#F59E0B', '#6B7280']; // green, red, yellow, gray

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Debate Analytics Dashboard</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-600">{analytics.totalMessages}</p>
              <p className="text-gray-600">Total Messages</p>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <p className="text-3xl font-bold text-purple-600">{analytics.totalFactChecks}</p>
              <p className="text-gray-600">Fact-Checks</p>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <p className="text-3xl font-bold text-green-600">{analytics.activeUsers}</p>
              <p className="text-gray-600">Active Users</p>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <p className="text-3xl font-bold text-yellow-600">
                {analytics.totalMessages > 0
                  ? (analytics.totalFactChecks / analytics.totalMessages * 100).toFixed(1) + '%'
                  : '0%'}
              </p>
              <p className="text-gray-600">Fact-Check Rate</p>
            </div>
          </Card>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Fact-Check Trends */}
          <Card title="Fact-Check Activity Over Time">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.factCheckTrends}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#8884d8" name="Fact-Checks" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Verdict Distribution */}
          <Card title="Fact-Check Verdict Distribution">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.verdictDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {analytics.verdictDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={VERDICT_COLORS[index % VERDICT_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} fact-checks`, 'Count']} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Top Categories */}
          <Card title="Top Discussion Categories">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.topCategories}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#82ca9d" name="Debates Count" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Top Debunked Myths */}
          <Card title="Top Debunked Myths">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Myth
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Fact-Check Count
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {analytics.topMyths.map((myth, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {myth.claim}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {myth.count}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Additional insights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card title="Accuracy by Category">
            <ul className="space-y-2">
              <li className="flex justify-between">
                <span>Science</span>
                <span className="font-semibold">78%</span>
              </li>
              <li className="flex justify-between">
                <span>Politics</span>
                <span className="font-semibold">42%</span>
              </li>
              <li className="flex justify-between">
                <span>Health</span>
                <span className="font-semibold">65%</span>
              </li>
              <li className="flex justify-between">
                <span>Technology</span>
                <span className="font-semibold">82%</span>
              </li>
            </ul>
          </Card>

          <Card title="Top Contributors">
            <ul className="space-y-2">
              <li className="flex justify-between">
                <span>Alex Johnson</span>
                <span className="font-semibold">+42 rep</span>
              </li>
              <li className="flex justify-between">
                <span>Sam Chen</span>
                <span className="font-semibold">+38 rep</span>
              </li>
              <li className="flex justify-between">
                <span>Rachel Doe</span>
                <span className="font-semibold">+35 rep</span>
              </li>
              <li className="flex justify-between">
                <span>Mike Wilson</span>
                <span className="font-semibold">+29 rep</span>
              </li>
            </ul>
          </Card>

          <Card title="Platform Health">
            <ul className="space-y-2">
              <li className="flex justify-between">
                <span>Active Groups</span>
                <span className="font-semibold">24</span>
              </li>
              <li className="flex justify-between">
                <span>Daily Active Users</span>
                <span className="font-semibold">89</span>
              </li>
              <li className="flex justify-between">
                <span>Messages Today</span>
                <span className="font-semibold">342</span>
              </li>
              <li className="flex justify-between">
                <span>Fact-Checks Today</span>
                <span className="font-semibold">12</span>
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}