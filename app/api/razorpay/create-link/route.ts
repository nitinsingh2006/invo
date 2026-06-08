import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createPaymentLink } from '@/lib/razorpay';

// POST create a Razorpay payment link
export async function POST(req: Request) {
  try {
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { clerkId },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const body = await req.json();
    const { invoiceId } = body;

    if (!invoiceId) {
      return NextResponse.json(
        { error: 'Invoice ID is required' },
        { status: 400 }
      );
    }

    // Get invoice with client details
    const invoice = await prisma.invoice.findFirst({
      where: {
        id: invoiceId,
        userId: user.id,
      },
      include: {
        client: true,
      },
    });

    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    // Check if payment link already exists
    if (invoice.razorpayLink) {
      return NextResponse.json({
        paymentLink: invoice.razorpayLink,
        message: 'Payment link already exists',
      });
    }

    // Create payment link
    const paymentLink = await createPaymentLink(
      invoice.totalAmount,
      `Payment for Invoice ${invoice.invoiceNumber}`,
      invoice.client.name,
      invoice.client.email,
      invoice.invoiceNumber
    );

    // Update invoice with payment link
    await prisma.invoice.update({
      where: { id: invoiceId },
      data: { razorpayLink: paymentLink },
    });

    return NextResponse.json({
      paymentLink,
      message: 'Payment link created successfully',
    });
  } catch (error) {
    console.error('Error creating payment link:', error);
    return NextResponse.json(
      { error: 'Failed to create payment link' },
      { status: 500 }
    );
  }
}
