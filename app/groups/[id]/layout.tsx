'use client';

import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import { ReactNode } from 'react';
import AuthenticatedLayout from '@/components/layout/AuthenticatedLayout';

export default function GroupDetailLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AuthenticatedLayout>
      <ProtectedContent>{children}</ProtectedContent>
    </AuthenticatedLayout>
  );
}

function ProtectedContent({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>;
  }

  if (status === 'unauthenticated') {
    redirect('/auth/login');
  }

  return <>{children}</>;
}