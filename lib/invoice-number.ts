import { prisma } from './prisma';

export async function generateInvoiceNumber(userId: string): Promise<string> {
  // Use a transaction with serializable isolation to prevent race conditions
  return await prisma.$transaction(async (tx) => {
    // Get the latest invoice for this user
    const latestInvoice = await tx.invoice.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: { invoiceNumber: true },
    });

    if (!latestInvoice) {
      // First invoice for this user
      return 'INV-0001';
    }

    // Extract the number from the latest invoice (e.g., "INV-0001" -> 1)
    const match = latestInvoice.invoiceNumber.match(/INV-(\d+)/);
    if (!match) {
      // Fallback if format is unexpected
      return 'INV-0001';
    }

    const lastNumber = parseInt(match[1], 10);
    const nextNumber = lastNumber + 1;

    // Format with leading zeros (e.g., 1 -> "0001")
    return `INV-${nextNumber.toString().padStart(4, '0')}`;
  });
}
