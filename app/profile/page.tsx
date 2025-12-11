'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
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
  settings: {
    emailNotifications: boolean;
    pushNotifications: boolean;
    aiStrictness: 'strict' | 'moderate' | 'relaxed';
  };
}

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({
    bio: '',
    location: '',
    interests: '' as string,
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    } else if (status === 'authenticated' && session.user.id) {
      fetchUserProfile();
    }
  }, [status, router, session]);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch(`/api/users/${session?.user.id}`);
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
        setEditData({
          bio: userData.profile.bio || '',
          location: userData.profile.location || '',
          interests: userData.profile.interests.join(', '),
        });
      } else {
        console.error('Error fetching user profile');
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditToggle = () => {
    if (editing) {
      // Save changes
      updateProfile();
    }
    setEditing(!editing);
  };

  const updateProfile = async () => {
    if (!user) return;

    try {
      const response = await fetch(`/api/users/${user._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          profile: {
            bio: editData.bio,
            location: editData.location,
            interests: editData.interests.split(',').map(i => i.trim()).filter(i => i),
          },
        }),
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setUser(updatedUser);
        setEditing(false);
      } else {
        console.error('Error updating profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditData(prev => ({
      ...prev,
      [name]: value
    }));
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
                <p className="text-gray-600">{user.email}</p>
                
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
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Profile Information</h2>
                <Button onClick={handleEditToggle} variant={editing ? 'primary' : 'outline'}>
                  {editing ? 'Save Changes' : 'Edit Profile'}
                </Button>
              </div>
              
              {editing ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Bio
                    </label>
                    <textarea
                      name="bio"
                      value={editData.bio}
                      onChange={handleInputChange}
                      className="input-base h-24"
                      placeholder="Tell us about yourself..."
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      name="location"
                      value={editData.location}
                      onChange={handleInputChange}
                      className="input-base"
                      placeholder="Your location"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Interests
                    </label>
                    <input
                      type="text"
                      name="interests"
                      value={editData.interests}
                      onChange={handleInputChange}
                      className="input-base"
                      placeholder="Comma-separated interests"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      Example: Science, Politics, Technology
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {user.profile.bio && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-700 mb-1">Bio</h3>
                      <p className="text-gray-600">{user.profile.bio}</p>
                    </div>
                  )}
                  
                  {user.profile.location && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-700 mb-1">Location</h3>
                      <p className="text-gray-600">{user.profile.location}</p>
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
                  
                  <div className="pt-4">
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Settings</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Email Notifications:</span>
                        <span className="font-semibold">
                          {user.settings.emailNotifications ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Push Notifications:</span>
                        <span className="font-semibold">
                          {user.settings.pushNotifications ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>AI Strictness:</span>
                        <span className="font-semibold capitalize">
                          {user.settings.aiStrictness}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </Card>
            
            {/* Recent Activity */}
            <Card className="mt-6">
              <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
              <div className="text-gray-500 text-center py-8">
                User's recent activity will appear here.
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}