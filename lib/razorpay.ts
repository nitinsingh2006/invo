import Razorpay from 'razorpay';

let razorpayInstance: Razorpay | null = null;

function getRazorpay(): Razorpay {
  if (!razorpayInstance) {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      throw new Error('Razorpay credentials are not defined in environment variables');
    }
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return razorpayInstance;
}

export async function createPaymentLink(
  amount: number,
  description: string,
  customerName: string,
  customerEmail: string,
  invoiceNumber: string
): Promise<string> {
  try {
    const razorpay = getRazorpay();
    const paymentLink = await razorpay.paymentLink.create({
      amount: Math.round(amount * 100), // Convert to paise
      currency: 'INR',
      description: description,
      customer: {
        name: customerName,
        email: customerEmail,
      },
      notify: {
        sms: false,
        email: true,
      },
      reminder_enable: true,
      notes: {
        invoice_number: invoiceNumber,
      },
      callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/invoices/${invoiceNumber}`,
      callback_method: 'get',
    });

    return paymentLink.short_url;
  } catch (error) {
    console.error('Error creating Razorpay payment link:', error);
    throw new Error('Failed to create payment link');
  }
}

export default getRazorpay;
