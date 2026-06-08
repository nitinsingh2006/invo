import { GoogleGenerativeAI } from '@google/generative-ai';

let genAI: GoogleGenerativeAI | null = null;

function getGenAI(): GoogleGenerativeAI {
  if (!genAI) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not defined in environment variables');
    }
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return genAI;
}

export async function generateReminderEmail(
  clientName: string,
  invoiceNumber: string,
  totalAmount: number,
  dueDate: string,
  paymentLink?: string
): Promise<string> {
  try {
    const ai = getGenAI();
    const model = ai.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `Write a professional, polite payment reminder email for the following invoice:
Client Name: ${clientName}
Invoice Number: ${invoiceNumber}
Amount Due: ₹${totalAmount.toFixed(2)}
Due Date: ${dueDate}

Keep it formal, under 150 words, and end with a payment link placeholder [PAYMENT_LINK].`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let emailContent = response.text();

    // Replace placeholder with actual payment link if available
    if (paymentLink) {
      emailContent = emailContent.replace('[PAYMENT_LINK]', paymentLink);
    }

    return emailContent;
  } catch (error) {
    console.error('Error generating email with Gemini:', error);
    throw new Error('Failed to generate reminder email');
  }
}
