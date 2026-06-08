import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import Topbar from '@/components/dashboard/Topbar';
import StatsCard from '@/components/dashboard/StatsCard';

export default async function DashboardPage() {
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    redirect('/sign-in');
  }

  // Get user from database
  const user = await prisma.user.findUnique({
    where: { clerkId },
  });

  if (!user) {
    redirect('/sign-in');
  }

  // Auto-mark overdue invoices
  const now = new Date();
  await prisma.invoice.updateMany({
    where: {
      userId: user.id,
      status: 'pending',
      dueDate: { lt: now },
    },
    data: {
      status: 'overdue',
    },
  });

  // Get statistics
  const [totalInvoices, totalClients, invoices] = await Promise.all([
    prisma.invoice.count({
      where: { userId: user.id },
    }),
    prisma.client.count({
      where: { userId: user.id },
    }),
    prisma.invoice.findMany({
      where: { userId: user.id },
      select: {
        totalAmount: true,
        status: true,
      },
    }),
  ]);

  // Calculate revenue and pending amount
  const totalRevenue = invoices
    .filter((inv: { status: string; totalAmount: number }) => inv.status === 'paid')
    .reduce((sum: number, inv: { status: string; totalAmount: number }) => sum + inv.totalAmount, 0);

  const pendingAmount = invoices
    .filter((inv: { status: string; totalAmount: number }) => inv.status === 'pending' || inv.status === 'overdue')
    .reduce((sum: number, inv: { status: string; totalAmount: number }) => sum + inv.totalAmount, 0);

  return (
    <div>
      <Topbar title="Dashboard" subtitle="Overview of your invoicing activity" />
      
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Total Invoices"
            value={totalInvoices}
            icon="📄"
          />
          <StatsCard
            title="Total Revenue"
            value={`₹${totalRevenue.toFixed(2)}`}
            icon="💰"
          />
          <StatsCard
            title="Pending Amount"
            value={`₹${pendingAmount.toFixed(2)}`}
            icon="⏳"
          />
          <StatsCard
            title="Total Clients"
            value={totalClients}
            icon="👥"
          />
        </div>

        {/* Plan Info */}
        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Plan</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-medium text-gray-900 capitalize">{user.plan} Plan</p>
              <p className="text-sm text-gray-600 mt-1">
                {user.plan === 'free'
                  ? 'Limited to 5 invoices per month'
                  : 'Unlimited invoices'}
              </p>
            </div>
            {user.plan === 'free' && (
              <a
                href="/settings"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Upgrade to Pro
              </a>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="/invoices/new"
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer"
            >
              <div className="text-3xl mb-2">📝</div>
              <h3 className="font-semibold text-gray-900">Create Invoice</h3>
              <p className="text-sm text-gray-600 mt-1">Generate a new invoice for your client</p>
            </a>
            <a
              href="/clients"
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer"
            >
              <div className="text-3xl mb-2">➕</div>
              <h3 className="font-semibold text-gray-900">Add Client</h3>
              <p className="text-sm text-gray-600 mt-1">Add a new client to your database</p>
            </a>
            <a
              href="/invoices"
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer"
            >
              <div className="text-3xl mb-2">📊</div>
              <h3 className="font-semibold text-gray-900">View Invoices</h3>
              <p className="text-sm text-gray-600 mt-1">Manage all your invoices</p>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
