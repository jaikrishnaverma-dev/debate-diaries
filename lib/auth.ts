import { getServerSession } from 'next-auth';
import { authOptions } from '@/config/auth';

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return null;
  }

  return {
    id: session.user.id,
    username: session.user.username,
    email: session.user.email,
  };
}