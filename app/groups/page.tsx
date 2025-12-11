'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Button from '@/components/ui/button';
import Card from '@/components/ui/card';

interface Group {
  _id: string;
  name: string;
  description: string;
  category: string;
  privacy: {
    isPublic: boolean;
  };
  stats: {
    activeMembers: number;
  };
  createdAt: string;
}

export default function GroupsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    } else if (status === 'authenticated') {
      fetchGroups();
    }
  }, [status, router]);

  const fetchGroups = async () => {
    try {
      const response = await fetch('/api/groups');
      if (response.ok) {
        const data = await response.json();
        setGroups(data);
      }
    } catch (error) {
      console.error('Error fetching groups:', error);
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-2xl font-semibold text-gray-700">Loading groups...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-4 md:mb-0">Groups</h1>
          <div className="flex space-x-4">
            <Link href="/groups/discover">
              <Button variant="outline">Discover Groups</Button>
            </Link>
            <Link href="/groups/new">
              <Button>+ Create Group</Button>
            </Link>
          </div>
        </div>

        {groups.length === 0 ? (
          <div className="text-center py-12">
            <h3 className="text-xl font-medium text-gray-900 mb-2">No groups yet</h3>
            <p className="text-gray-500 mb-6">Create your first group or join an existing one</p>
            <Link href="/groups/new">
              <Button size="lg">Create Your First Group</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groups.map((group) => (
              <Card key={group._id} className="flex flex-col h-full">
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-gray-900">{group.name}</h3>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      group.privacy.isPublic
                        ? 'bg-green-100 text-green-800'
                        : 'bg-purple-100 text-purple-800'
                    }`}>
                      {group.privacy.isPublic ? 'Public' : 'Private'}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-4 line-clamp-2">{group.description}</p>
                  <div className="flex items-center text-sm text-gray-500 mb-4">
                    <span className="mr-4">👥 {group.stats.activeMembers} members</span>
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                      {group.category}
                    </span>
                  </div>
                </div>
                <Link href={`/chat/${group._id}`}>
                  <Button variant="outline" fullWidth>
                    Go to Group
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
