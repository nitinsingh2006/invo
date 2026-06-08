import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateReminderEmail } from '@/lib/gemini';
import { sendReminderEmail } from '@/lib/mailer';

// POST send AI-generated reminder email
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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

    const invoice = await prisma.invoice.findFirst({
      where: {
        id,
        userId: user.id,
      },
      include: {
        client: true,
      },
    });

    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    // Format due date
    const dueDate = new Date(invoice.dueDate).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    // Generate AI email content
    const emailContent = await generateReminderEmail(
      invoice.client.name,
      invoice.invoiceNumber,
      invoice.totalAmount,
      dueDate,
      invoice.razorpayLink || undefined
    );

    // Send email
    await sendReminderEmail(
      invoice.client.email,
      invoice.client.name,
      invoice.invoiceNumber,
      emailContent
    );

    return NextResponse.json({
      success: true,
      message: 'Reminder sent successfully',
    });
  } catch (error) {
    console.error('Error sending reminder:', error);
    return NextResponse.json(
      { error: 'Failed to send reminder' },
      { status: 500 }
    );
  }
}
