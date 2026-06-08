'use client';

import React from 'react';
import Link from 'next/link';
import Table, { TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';

interface Invoice {
  id: string;
  invoiceNumber: string;
  client: {
    name: string;
  };
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  status: string;
  dueDate: Date;
}

interface InvoiceTableProps {
  invoices: Invoice[];
}

export default function InvoiceTable({ invoices }: InvoiceTableProps) {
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
      month: 'short',
      day: 'numeric',
    });
  };

  if (invoices.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">No invoices found</p>
        <p className="text-gray-400 text-sm mt-2">Create your first invoice to get started</p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice No.</TableHead>
          <TableHead>Client</TableHead>
          <TableHead>Subtotal</TableHead>
          <TableHead>GST</TableHead>
          <TableHead>Total</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Due Date</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map((invoice) => (
          <TableRow key={invoice.id}>
            <TableCell>
              <Link
                href={`/invoices/${invoice.id}`}
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                {invoice.invoiceNumber}
              </Link>
            </TableCell>
            <TableCell>{invoice.client.name}</TableCell>
            <TableCell>₹{invoice.subtotal.toFixed(2)}</TableCell>
            <TableCell>₹{invoice.gstAmount.toFixed(2)}</TableCell>
            <TableCell className="font-semibold">₹{invoice.totalAmount.toFixed(2)}</TableCell>
            <TableCell>
              <Badge variant={getStatusVariant(invoice.status)}>
                {invoice.status.toUpperCase()}
              </Badge>
            </TableCell>
            <TableCell>{formatDate(invoice.dueDate)}</TableCell>
            <TableCell>
              <Link
                href={`/invoices/${invoice.id}`}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                View →
              </Link>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
