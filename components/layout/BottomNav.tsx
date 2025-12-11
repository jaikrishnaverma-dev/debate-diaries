'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useSession } from 'next-auth/react';

const BottomNav = () => {
  const pathname = usePathname();
  const { data: session } = useSession();

  // Only show bottom nav when user is authenticated
  if (!session) return null;

  // Navigation items for authenticated users
  const navItems = [
    { name: 'Home', href: '/dashboard', icon: '🏠' },
    { name: 'Groups', href: '/groups', icon: '💬' },
    { name: 'AI Chat', href: '/chat', icon: '🤖' },
    { name: 'Profile', href: '/profile', icon: '👤' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 md:hidden">
      <div className="flex justify-around items-center py-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center justify-center py-2 px-4 rounded-lg w-full ${
              pathname === item.href || pathname.startsWith(item.href + '/')
                ? 'text-blue-600 bg-blue-50'
                : 'text-gray-500'
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="text-xs mt-1">{item.name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default BottomNav;