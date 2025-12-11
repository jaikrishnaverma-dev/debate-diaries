'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';

const Sidebar = () => {
  const pathname = usePathname();
  const { data: session } = useSession();

  if (!session) return null;

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: '📊' },
    { name: 'Groups', href: '/groups', icon: '👥' },
    { name: 'Chat', href: '/chat', icon: '💬' },
    { name: 'My Profile', href: '/profile', icon: '👤' },
    { name: 'Settings', href: '/settings', icon: '⚙️' },
  ];

  const handleSignOut = async () => {
    await signOut({ redirect: true, callbackUrl: '/' });
  };

  return (
    <aside className="hidden md:block w-64 bg-white border-r border-gray-200 h-full">
      <div className="p-4">
        <h2 className="text-xl font-bold text-blue-600 mb-6">Debate Diaries</h2>
        
        <nav>
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center p-3 rounded-lg ${
                    pathname === item.href || pathname.startsWith(item.href + '/')
                      ? 'bg-blue-100 text-blue-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="mr-3 text-lg">{item.icon}</span>
                  <span>{item.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        
        <div className="mt-auto pt-6">
          <div className="flex items-center p-3 bg-gray-100 rounded-lg">
            <div className="bg-gray-300 border-2 border-dashed rounded-xl w-10 h-10" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">{session.user?.username}</p>
              <p className="text-xs text-gray-500">Member</p>
            </div>
          </div>
          
          <button
            onClick={handleSignOut}
            className="w-full mt-4 py-2 px-4 bg-red-500 text-white rounded-lg hover:bg-red-600 transition text-sm"
          >
            Sign Out
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;