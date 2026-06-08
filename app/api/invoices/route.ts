import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateInvoiceNumber } from '@/lib/invoice-number';
import { checkInvoiceLimit } from '@/lib/invoice-limit';
import { calculateGST, isValidGSTRate } from '@/lib/gst';

// GET all invoices for the authenticated user
export async function GET() {
  try {
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { clerkId },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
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

    // Get all invoices for this user with client details
    const invoices = await prisma.invoice.findMany({
      where: { userId: user.id },
      include: {
        client: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(invoices);
  } catch (error) {
    console.error('Error fetching invoices:', error);
    return NextResponse.json(
      { error: 'Failed to fetch invoices' },
      { status: 500 }
    );
  }
}

// POST create a new invoice
export async function POST(req: Request) {
  try {
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { clerkId },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check invoice limit for free plan users
    const canCreateInvoice = await checkInvoiceLimit(user.id);
    if (!canCreateInvoice) {
      return NextResponse.json(
        { error: 'Free plan limit reached. Please upgrade to Pro.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { clientId, items, gstRate, dueDate, notes } = body;

    // Validate required fields
    if (!clientId || !items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Client ID and items are required' },
        { status: 400 }
      );
    }

    // Validate each item's structure
    for (const item of items) {
      if (!item || typeof item !== 'object') {
        return NextResponse.json(
          { error: 'Invalid item format' },
          { status: 400 }
        );
      }
      if (!item.name || typeof item.name !== 'string' || item.name.trim() === '') {
        return NextResponse.json(
          { error: 'Each item must have a valid name' },
          { status: 400 }
        );
      }
      if (typeof item.quantity !== 'number' || item.quantity <= 0) {
        return NextResponse.json(
          { error: 'Each item must have a valid quantity greater than 0' },
          { status: 400 }
        );
      }
      if (typeof item.price !== 'number' || item.price < 0) {
        return NextResponse.json(
          { error: 'Each item must have a valid price greater than or equal to 0' },
          { status: 400 }
        );
      }
    }

    if (!dueDate) {
      return NextResponse.json(
        { error: 'Due date is required' },
        { status: 400 }
      );
    }

    // Validate GST rate
    const gstRateValue = gstRate !== undefined ? gstRate : 18;
    if (!isValidGSTRate(gstRateValue)) {
      return NextResponse.json(
        { error: 'Invalid GST rate. Must be one of: 0, 5, 12, 18, 28' },
        { status: 400 }
      );
    }

    // Verify client belongs to user
    const client = await prisma.client.findFirst({
      where: {
        id: clientId,
        userId: user.id,
      },
    });

    if (!client) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 });
    }

    // Calculate totals
    const { subtotal, gstAmount, totalAmount } = calculateGST(items, gstRateValue);

    // Generate invoice number
    const invoiceNumber = await generateInvoiceNumber(user.id);

    // Create invoice
    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        userId: user.id,
        clientId,
        items,
        subtotal,
        gstRate: gstRateValue,
        gstAmount,
        totalAmount,
        dueDate: new Date(dueDate),
        notes: notes || null,
        status: 'pending',
      },
      include: {
        client: true,
      },
    });

    return NextResponse.json(invoice, { status: 201 });
  } catch (error) {
    console.error('Error creating invoice:', error);
    return NextResponse.json(
      { error: 'Failed to create invoice' },
      { status: 500 }
    );
  }
}
