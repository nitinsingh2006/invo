import { prisma } from './prisma';

export async function checkInvoiceLimit(userId: string): Promise<boolean> {
  try {
    // Get user's plan
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { plan: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Pro and Business plans have unlimited invoices
    if (user.plan === 'pro' || user.plan === 'business') {
      return true;
    }

    // Free plan: check if user has created less than 5 invoices this month
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const invoiceCount = await prisma.invoice.count({
      where: {
        userId,
        createdAt: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
    });

    return invoiceCount < 5;
  } catch (error) {
    console.error('Error checking invoice limit:', error);
    throw new Error('Failed to check invoice limit');
  }
}

export async function getInvoiceUsage(userId: string): Promise<{ used: number; limit: number | null }> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { plan: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Pro and Business plans have unlimited invoices
    if (user.plan === 'pro' || user.plan === 'business') {
      const totalInvoices = await prisma.invoice.count({
        where: { userId },
      });
      return { used: totalInvoices, limit: null };
    }

    // Free plan: count invoices this month
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const invoiceCount = await prisma.invoice.count({
      where: {
        userId,
        createdAt: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
    });

    return { used: invoiceCount, limit: 5 };
  } catch (error) {
    console.error('Error getting invoice usage:', error);
    throw new Error('Failed to get invoice usage');
  }
}
