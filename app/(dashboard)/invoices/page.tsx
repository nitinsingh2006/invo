'use client';

import { useEffect, useState } from 'react';
import Topbar from '@/components/dashboard/Topbar';
import InvoiceTable from '@/components/invoices/InvoiceTable';
import Button from '@/components/ui/Button';
import { Select } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import Link from 'next/link';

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

export default function InvoicesPage() {
  const { showToast } = useToast();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchInvoices();
  }, []);

  useEffect(() => {
    if (statusFilter === 'all') {
      setFilteredInvoices(invoices);
    } else {
      setFilteredInvoices(invoices.filter((inv) => inv.status === statusFilter));
    }
  }, [statusFilter, invoices]);

  const fetchInvoices = async () => {
    try {
      const response = await fetch('/api/invoices');
      if (!response.ok) throw new Error('Failed to fetch invoices');
      const data = await response.json();
      setInvoices(data);
      setFilteredInvoices(data);
    } catch (error) {
      showToast('Failed to load invoices', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div>
        <Topbar title="Invoices" subtitle="Manage your invoices" />
        <div className="p-6 flex items-center justify-center">
          <p className="text-gray-500">Loading invoices...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Topbar title="Invoices" subtitle="Manage your invoices" />
      
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-semibold text-gray-900">All Invoices</h2>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: 'all', label: 'All Status' },
                { value: 'pending', label: 'Pending' },
                { value: 'paid', label: 'Paid' },
                { value: 'overdue', label: 'Overdue' },
              ]}
              className="w-40"
            />
          </div>
          <Link href="/invoices/new">
            <Button>+ Create Invoice</Button>
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <InvoiceTable invoices={filteredInvoices} />
        </div>
      </div>
    </div>
  );
}
