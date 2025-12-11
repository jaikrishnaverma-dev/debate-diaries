'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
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
}

export default function JoinGroupPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const groupId = params.id as string;
  const [group, setGroup] = useState<Group | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    } else if (status === 'authenticated' && groupId) {
      fetchGroup();
    }
  }, [status, router, groupId]);

  const fetchGroup = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/groups/${groupId}`);
      if (response.ok) {
        const data = await response.json();
        setGroup(data);
      } else {
        setError('Group not found or you do not have permission to view it.');
      }
    } catch (error) {
      setError('An error occurred while fetching the group.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    try {
      const response = await fetch(`/api/groups/${groupId}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        router.push(`/chat/${groupId}`);
        router.refresh();
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to join group');
      }
    } catch (error) {
      setError('An error occurred while joining the group');
      console.error(error);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-2xl font-semibold text-gray-700">Loading group...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-red-600">{error}</div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-700">Group not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <Card title="Join Group">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{group.name}</h2>
            <div className="flex items-center text-sm text-gray-500 mb-4">
              <span className="mr-4">👥 {group.stats.activeMembers} members</span>
              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                {group.category}
              </span>
              <span className="ml-2 px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                Public
              </span>
            </div>
            <p className="text-gray-600">{group.description}</p>
          </div>

          <div className="mt-6">
            <Button 
              onClick={handleJoin} 
              fullWidth
              className="py-3"
            >
              Join Group
            </Button>
            <Button 
              variant="outline" 
              fullWidth
              className="mt-3 py-3"
              onClick={() => router.back()}
            >
              Cancel
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}