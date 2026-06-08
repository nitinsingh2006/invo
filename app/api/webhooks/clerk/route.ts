import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { WebhookEvent } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    throw new Error('Please add CLERK_WEBHOOK_SECRET from Clerk Dashboard to .env');
  }

  // Get the headers (await required in Next.js 16)
  const headerPayload = await headers();
  const svix_id = headerPayload.get('svix-id');
  const svix_timestamp = headerPayload.get('svix-timestamp');
  const svix_signature = headerPayload.get('svix-signature');

  // If there are no headers, error out
  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new NextResponse('Error occurred -- no svix headers', {
      status: 400,
    });
  }

  // Get the body
  const payload = await req.json();
  const body = JSON.stringify(payload);

  // Create a new Svix instance with your secret.
  const wh = new Webhook(WEBHOOK_SECRET);

  let evt: WebhookEvent;

  // Verify the payload with the headers
  try {
    evt = wh.verify(body, {
      'svix-id': svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    console.error('Error verifying webhook:', err);
    return new NextResponse('Error occurred', {
      status: 400,
    });
  }

  // Handle the webhook
  const eventType = evt.type;

  if (eventType === 'user.created') {
    try {
      const { id, email_addresses, first_name, last_name } = evt.data;

      const email = email_addresses[0]?.email_address;
      const name = `${first_name || ''} ${last_name || ''}`.trim() || 'User';

      if (!email) {
        return new NextResponse('No email found', { status: 400 });
      }

      // Create user in database
      await prisma.user.create({
        data: {
          clerkId: id,
          email,
          name,
          plan: 'free',
        },
      });

      console.log(`User created: ${email}`);
    } catch (error) {
      console.error('Error creating user in database:', error);
      return new NextResponse('Error creating user', { status: 500 });
    }
  }

  // Handle user updates (name/email changes in Clerk)
  if (eventType === 'user.updated') {
    try {
      const { id, email_addresses, first_name, last_name } = evt.data;

      const email = email_addresses[0]?.email_address;
      const name = `${first_name || ''} ${last_name || ''}`.trim() || 'User';

      if (email) {
        await prisma.user.update({
          where: { clerkId: id },
          data: { email, name },
        });
        console.log(`User updated: ${email}`);
      }
    } catch (error) {
      console.error('Error updating user in database:', error);
      return new NextResponse('Error updating user', { status: 500 });
    }
  }

  // Handle user deletion
  if (eventType === 'user.deleted') {
    try {
      const { id } = evt.data;

      if (id) {
        await prisma.user.delete({
          where: { clerkId: id },
        });
        console.log(`User deleted: ${id}`);
      }
    } catch (error) {
      console.error('Error deleting user in database:', error);
      return new NextResponse('Error deleting user', { status: 500 });
    }
  }

  return new NextResponse('Webhook processed successfully', { status: 200 });
}
