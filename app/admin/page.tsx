'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser } from '@/app/lib/api';
import { AdminDashboard } from '@/app/components/AdminDashboard';

export default function AdminPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadUser = async () => {
      try {
        const user = await getCurrentUser();

        if (!isMounted) {
          return;
        }

        if (!user) {
          router.push('/login');
        } else if (user.role !== "dermatologist") {
          router.push("/patient");
        } else {
          setIsLoading(false);
        }
      } catch {
        if (isMounted) {
          router.push('/login');
        }
      }
    };

    void loadUser();

    return () => {
      isMounted = false;
    };
  }, [router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return <AdminDashboard />;
}
