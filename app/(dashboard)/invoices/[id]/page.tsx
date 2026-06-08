'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Topbar from '@/components/dashboard/Topbar';
import InvoiceDetail from '@/components/invoices/InvoiceDetail';
import { useToast } from '@/components/ui/Toast';

interface InvoiceItem {
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

interface Invoice {
  id: string;
  invoiceNumber: string;
  createdAt: Date;
  dueDate: Date;
  items: InvoiceItem[];
  subtotal: number;
  gstRate: number;
  gstAmount: number;
  totalAmount: number;
  status: string;
  notes?: string | null;
  razorpayLink?: string | null;
  client: {
    name: string;
    email: string;
    phone?: string | null;
    address?: string | null;
    gstin?: string | null;
  };
}

export default function InvoiceDetailPage() {
  const params = useParams();
  const { showToast } = useToast();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchInvoice();
    }
  }, [params.id]);

  const fetchInvoice = async () => {
    try {
      const response = await fetch(`/api/invoices/${params.id}`);
      if (!response.ok) throw new Error('Failed to fetch invoice');
      const data = await response.json();
      setInvoice(data);
    } catch (error) {
      showToast('Failed to load invoice', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = async (status: string) => {
    try {
      const response = await fetch(`/api/invoices/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) throw new Error('Failed to update status');

      // Refresh invoice data
      fetchInvoice();
    } catch (error) {
      throw error;
    }
  };

  if (isLoading) {
    return (
      <div>
        <Topbar title="Invoice Details" />
        <div className="p-6 flex items-center justify-center">
          <p className="text-gray-500">Loading invoice...</p>
        </div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div>
        <Topbar title="Invoice Not Found" />
        <div className="p-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-800 font-medium">Invoice not found</p>
            <p className="text-red-700 text-sm mt-2">
              The invoice you're looking for doesn't exist or has been deleted.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Topbar title="Invoice Details" />
      
      <div className="p-6">
        <InvoiceDetail invoice={invoice} onStatusUpdate={handleStatusUpdate} />
      </div>
    </div>
  );
}
