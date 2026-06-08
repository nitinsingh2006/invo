'use client';

import React, { useState } from 'react';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { useToast } from '@/components/ui/Toast';

interface InvoiceItem {
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

interface InvoiceDetailProps {
  invoice: {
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
  };
  onStatusUpdate: (status: string) => Promise<void>;
}

export default function InvoiceDetail({ invoice, onStatusUpdate }: InvoiceDetailProps) {
  const { showToast } = useToast();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSendingReminder, setIsSendingReminder] = useState(false);
  const [isGeneratingLink, setIsGeneratingLink] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const getStatusVariant = (status: string): 'success' | 'warning' | 'danger' => {
    switch (status) {
      case 'paid':
        return 'success';
      case 'pending':
        return 'warning';
      case 'overdue':
        return 'danger';
      default:
        return 'warning';
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    try {
      const response = await fetch(`/api/invoices/${invoice.id}/pdf`);
      if (!response.ok) throw new Error('Failed to download PDF');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${invoice.invoiceNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      showToast('PDF downloaded successfully', 'success');
    } catch (error) {
      showToast('Failed to download PDF', 'error');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleSendReminder = async () => {
    setIsSendingReminder(true);
    try {
      const response = await fetch(`/api/invoices/${invoice.id}/remind`, {
        method: 'POST',
      });

      if (!response.ok) throw new Error('Failed to send reminder');

      showToast('Reminder sent successfully', 'success');
    } catch (error) {
      showToast('Failed to send reminder', 'error');
    } finally {
      setIsSendingReminder(false);
    }
  };

  const handleGeneratePaymentLink = async () => {
    setIsGeneratingLink(true);
    try {
      const response = await fetch('/api/razorpay/create-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invoiceId: invoice.id }),
      });

      if (!response.ok) throw new Error('Failed to generate payment link');

      const data = await response.json();
      showToast('Payment link generated successfully', 'success');
      
      // Reload page to show updated link
      window.location.reload();
    } catch (error) {
      showToast('Failed to generate payment link', 'error');
    } finally {
      setIsGeneratingLink(false);
    }
  };

  const handleMarkAsPaid = async () => {
    setIsUpdatingStatus(true);
    try {
      await onStatusUpdate('paid');
      showToast('Invoice marked as paid', 'success');
    } catch (error) {
      showToast('Failed to update invoice status', 'error');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">{invoice.invoiceNumber}</h2>
          <p className="text-gray-600 mt-1">Created on {formatDate(invoice.createdAt)}</p>
        </div>
        <Badge variant={getStatusVariant(invoice.status)} className="text-lg px-4 py-2">
          {invoice.status.toUpperCase()}
        </Badge>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <Button onClick={handleDownloadPDF} isLoading={isDownloading}>
          📥 Download PDF
        </Button>
        <Button onClick={handleSendReminder} variant="secondary" isLoading={isSendingReminder}>
          📧 Send Reminder
        </Button>
        {!invoice.razorpayLink && (
          <Button onClick={handleGeneratePaymentLink} variant="secondary" isLoading={isGeneratingLink}>
            💳 Generate Payment Link
          </Button>
        )}
        {invoice.status !== 'paid' && (
          <Button onClick={handleMarkAsPaid} variant="secondary" isLoading={isUpdatingStatus}>
            ✓ Mark as Paid
          </Button>
        )}
      </div>

      {/* Payment Link */}
      {invoice.razorpayLink && (
        <Card className="bg-blue-50 border border-blue-200">
          <CardContent>
            <p className="text-sm font-medium text-blue-900 mb-2">Payment Link:</p>
            <a
              href={invoice.razorpayLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-800 underline break-all"
            >
              {invoice.razorpayLink}
            </a>
          </CardContent>
        </Card>
      )}

      {/* Client Details */}
      <Card>
        <CardHeader>
          <CardTitle>Client Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Name</p>
              <p className="font-medium">{invoice.client.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Email</p>
              <p className="font-medium">{invoice.client.email}</p>
            </div>
            {invoice.client.phone && (
              <div>
                <p className="text-sm text-gray-600">Phone</p>
                <p className="font-medium">{invoice.client.phone}</p>
              </div>
            )}
            {invoice.client.gstin && (
              <div>
                <p className="text-sm text-gray-600">GSTIN</p>
                <p className="font-medium">{invoice.client.gstin}</p>
              </div>
            )}
            {invoice.client.address && (
              <div className="md:col-span-2">
                <p className="text-sm text-gray-600">Address</p>
                <p className="font-medium">{invoice.client.address}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Invoice Details */}
      <Card>
        <CardHeader>
          <CardTitle>Invoice Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Description
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Quantity
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Rate
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {invoice.items.map((item, index) => (
                  <tr key={index}>
                    <td className="px-4 py-3 text-sm">{item.description}</td>
                    <td className="px-4 py-3 text-sm text-right">{item.quantity}</td>
                    <td className="px-4 py-3 text-sm text-right">₹{item.rate.toFixed(2)}</td>
                    <td className="px-4 py-3 text-sm text-right font-medium">
                      ₹{item.amount.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal:</span>
              <span className="font-medium">₹{invoice.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">GST ({invoice.gstRate}%):</span>
              <span className="font-medium">₹{invoice.gstAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t border-gray-300 pt-2">
              <span>Total Amount:</span>
              <span className="text-blue-600">₹{invoice.totalAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm pt-2">
              <span className="text-gray-600">Due Date:</span>
              <span className="font-medium">{formatDate(invoice.dueDate)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notes */}
      {invoice.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 whitespace-pre-wrap">{invoice.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
