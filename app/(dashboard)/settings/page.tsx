import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import Topbar from '@/components/dashboard/Topbar';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { getInvoiceUsage } from '@/lib/invoice-limit';
import UpgradeButton from '@/components/ui/UpgradeButton';


export default async function SettingsPage() {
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

  // Get invoice usage
  const usage = await getInvoiceUsage(user.id);

  return (
    <div>
      <Topbar title="Settings" subtitle="Manage your account and preferences" />
      
      <div className="p-6 max-w-4xl">
        {/* Account Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Name</p>
                <p className="font-medium text-gray-900">{user.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="font-medium text-gray-900">{user.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Member Since</p>
                <p className="font-medium text-gray-900">
                  {new Date(user.createdAt).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subscription Plan */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Subscription Plan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-xl font-semibold text-gray-900 capitalize">
                    {user.plan} Plan
                  </h3>
                  <Badge variant={user.plan === 'free' ? 'warning' : 'success'}>
                    {user.plan.toUpperCase()}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600">
                  {user.plan === 'free'
                    ? 'Limited to 5 invoices per month'
                    : 'Unlimited invoices and features'}
                </p>
              </div>
            {user.plan === 'free' && (
              <UpgradeButton />
            )}
            </div>

            {/* Usage Stats */}
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Invoice Usage</h4>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {usage.used}
                    {usage.limit !== null && (
                      <span className="text-lg text-gray-500"> / {usage.limit}</span>
                    )}
                  </p>
                  <p className="text-sm text-gray-600">
                    {usage.limit !== null
                      ? 'Invoices this month'
                      : 'Total invoices created'}
                  </p>
                </div>
                {usage.limit !== null && (
                  <div className="w-32">
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 transition-all"
                        style={{ width: `${(usage.used / usage.limit) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Plan Comparison */}
        {user.plan === 'free' && (
          <Card>
            <CardHeader>
              <CardTitle>Upgrade Benefits</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3">Free Plan</h4>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">✓</span>
                      <span>5 invoices per month</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">✓</span>
                      <span>Basic client management</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">✓</span>
                      <span>PDF generation</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">✓</span>
                      <span>Email reminders</span>
                    </li>
                  </ul>
                </div>
                <div className="border-2 border-blue-500 rounded-lg p-4 bg-blue-50">
                  <h4 className="font-semibold text-gray-900 mb-3">Pro Plan</h4>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">✓</span>
                      <span className="font-medium">Unlimited invoices</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">✓</span>
                      <span>Advanced client management</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">✓</span>
                      <span>Priority support</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">✓</span>
                      <span>Custom branding</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">✓</span>
                      <span>Analytics & reports</span>
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
