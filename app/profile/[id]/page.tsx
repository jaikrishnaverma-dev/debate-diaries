'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import Button from '@/components/ui/button';
import Card from '@/components/ui/card';

interface User {
  _id: string;
  username: string;
  email: string;
  profile: {
    avatar?: string;
    bio?: string;
    interests: string[];
    location?: string;
  };
  reputation: {
    score: number;
    accurateStatements: number;
    correctedStatements: number;
    helpfulContributions: number;
  };
}

export default function UserProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const userId = params.id as string;
  
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOwnProfile, setIsOwnProfile] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    } else if (status === 'authenticated' && userId) {
      fetchUserProfile();
    }
  }, [status, router, userId]);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch(`/api/users/${userId}`);
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
        setIsOwnProfile((session?.user as any)?.id === userId);
      } else {
        console.error('Error fetching user profile');
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-2xl font-semibold text-gray-700">Loading profile...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-2xl text-red-600">User not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Profile Card */}
          <div className="md:w-1/3">
            <Card>
              <div className="text-center">
                <div className="mx-auto bg-gray-200 border-2 border-dashed rounded-xl w-24 h-24 flex items-center justify-center mb-4">
                  {user.profile.avatar ? (
                    <img 
                      src={user.profile.avatar} 
                      alt={user.username} 
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-3xl">👤</span>
                  )}
                </div>
                <h1 className="text-2xl font-bold text-gray-900">{user.username}</h1>
                
                {user.profile.location && (
                  <div className="mt-2 text-sm text-gray-500">
                    📍 {user.profile.location}
                  </div>
                )}
                
                <div className="mt-4">
                  <div className="flex items-center justify-center bg-blue-100 text-blue-800 rounded-full px-4 py-2 w-fit mx-auto">
                    <span className="font-bold">Reputation: </span>
                    <span className="ml-2 font-bold">{user.reputation.score}</span>
                  </div>
                </div>
                
                {isOwnProfile ? (
                  <Button 
                    onClick={() => router.push('/profile')}
                    className="mt-4 w-full"
                  >
                    Edit Profile
                  </Button>
                ) : (
                  <Button 
                    className="mt-4 w-full"
                    onClick={() => {
                      // In the future, this could start a private chat with the user
                      alert('Private messaging feature coming soon!');
                    }}
                  >
                    Message
                  </Button>
                )}
              </div>
            </Card>
            
            {/* Reputation Stats */}
            <Card className="mt-6">
              <h2 className="text-lg font-semibold mb-4">Reputation Stats</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Accurate Statements:</span>
                  <span className="font-semibold">{user.reputation.accurateStatements}</span>
                </div>
                <div className="flex justify-between">
                  <span>Corrected Statements:</span>
                  <span className="font-semibold">{user.reputation.correctedStatements}</span>
                </div>
                <div className="flex justify-between">
                  <span>Helpful Contributions:</span>
                  <span className="font-semibold">{user.reputation.helpfulContributions}</span>
                </div>
              </div>
            </Card>
          </div>
          
          {/* Profile Details */}
          <div className="md:w-2/3">
            <Card>
              <h2 className="text-xl font-bold text-gray-900 mb-6">About {user.username}</h2>
              
              <div className="space-y-4">
                {user.profile.bio && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-1">Bio</h3>
                    <p className="text-gray-600">{user.profile.bio}</p>
                  </div>
                )}
                
                {user.profile.interests && user.profile.interests.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-1">Interests</h3>
                    <div className="flex flex-wrap gap-2">
                      {user.profile.interests.map((interest, index) => (
                        <span 
                          key={index} 
                          className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>
            
            {/* Recent Activity */}
            <Card className="mt-6">
              <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
              <div className="text-gray-500 text-center py-8">
                {user.username}'s recent activity will appear here.
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}