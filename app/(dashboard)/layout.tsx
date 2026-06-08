import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import Sidebar from '@/components/dashboard/Sidebar';
import { ToastProvider } from '@/components/ui/Toast';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  return (
    <ToastProvider>
      <div className="flex h-screen bg-gray-50">
        {/* Sidebar — responsive: hidden on mobile, 64px on desktop */}
        <div className="hidden lg:block w-64 flex-shrink-0">
          <Sidebar />
        </div>
        {/* Mobile sidebar (rendered inside Sidebar component as fixed overlay) */}
        <div className="lg:hidden">
          <Sidebar />
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto pl-0 lg:pl-0">
          {children}
        </div>
      </div>
    </ToastProvider>
  );
}
