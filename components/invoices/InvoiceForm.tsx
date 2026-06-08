'use client';

import React, { useState, useEffect } from 'react';
import Input, { Select, Textarea } from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { calculateItemAmount, GST_RATES } from '@/lib/gst';

interface Client {
  id: string;
  name: string;
  email: string;
}

interface InvoiceItem {
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

interface InvoiceFormProps {
  clients: Client[];
  onSubmit: (data: any) => Promise<void>;
  isLoading?: boolean;
}

export default function InvoiceForm({ clients, onSubmit, isLoading = false }: InvoiceFormProps) {
  const [clientId, setClientId] = useState('');
  const [items, setItems] = useState<InvoiceItem[]>([
    { description: '', quantity: 1, rate: 0, amount: 0 },
  ]);
  const [gstRate, setGstRate] = useState(18);
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const addItem = () => {
    setItems([...items, { description: '', quantity: 1, rate: 0, amount: 0 }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const updateItem = (index: number, field: keyof InvoiceItem, value: string | number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };

    // Recalculate amount if quantity or rate changes
    if (field === 'quantity' || field === 'rate') {
      newItems[index].amount = calculateItemAmount(
        newItems[index].quantity,
        newItems[index].rate
      );
    }

    setItems(newItems);
  };

  const calculateSubtotal = () => {
    return items.reduce((sum, item) => sum + item.amount, 0);
  };

  const calculateGSTAmount = () => {
    return (calculateSubtotal() * gstRate) / 100;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateGSTAmount();
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!clientId) {
      newErrors.clientId = 'Please select a client';
    }

    if (!dueDate) {
      newErrors.dueDate = 'Due date is required';
    }

    items.forEach((item, index) => {
      if (!item.description.trim()) {
        newErrors[`item_${index}_description`] = 'Description is required';
      }
      if (item.quantity <= 0) {
        newErrors[`item_${index}_quantity`] = 'Quantity must be greater than 0';
      }
      if (item.rate <= 0) {
        newErrors[`item_${index}_rate`] = 'Rate must be greater than 0';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    await onSubmit({
      clientId,
      items,
      gstRate,
      dueDate,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Client Selection */}
      <Select
        label="Client"
        required
        value={clientId}
        onChange={(e) => setClientId(e.target.value)}
        options={[
          { value: '', label: 'Select a client' },
          ...clients.map((client) => ({ value: client.id, label: client.name })),
        ]}
        error={errors.clientId}
      />

      {/* Invoice Items */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Invoice Items <span className="text-red-500">*</span>
        </label>
        <div className="space-y-4">
          {items.map((item, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-5">
                  <Input
                    placeholder="Description"
                    value={item.description}
                    onChange={(e) => updateItem(index, 'description', e.target.value)}
                    error={errors[`item_${index}_description`]}
                  />
                </div>
                <div className="md:col-span-2">
                  <Input
                    type="number"
                    placeholder="Qty"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                    error={errors[`item_${index}_quantity`]}
                  />
                </div>
                <div className="md:col-span-2">
                  <Input
                    type="number"
                    placeholder="Rate"
                    min="0"
                    step="0.01"
                    value={item.rate}
                    onChange={(e) => updateItem(index, 'rate', parseFloat(e.target.value) || 0)}
                    error={errors[`item_${index}_rate`]}
                  />
                </div>
                <div className="md:col-span-2">
                  <Input
                    type="text"
                    placeholder="Amount"
                    value={`₹${item.amount.toFixed(2)}`}
                    disabled
                  />
                </div>
                <div className="md:col-span-1 flex items-start">
                  {items.length > 1 && (
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => removeItem(index)}
                    >
                      ✕
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={addItem} className="mt-3">
          + Add Item
        </Button>
      </div>

      {/* GST Rate */}
      <Select
        label="GST Rate"
        required
        value={gstRate}
        onChange={(e) => setGstRate(parseFloat(e.target.value))}
        options={GST_RATES.map((rate) => ({ value: rate, label: `${rate}%` }))}
      />

      {/* Due Date */}
      <Input
        type="date"
        label="Due Date"
        required
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
        error={errors.dueDate}
      />

      {/* Notes */}
      <Textarea
        label="Notes (Optional)"
        placeholder="Add any additional notes or payment terms..."
        rows={3}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />

      {/* Summary */}
      <div className="bg-gray-50 rounded-lg p-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Subtotal:</span>
          <span className="font-medium">₹{calculateSubtotal().toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">GST ({gstRate}%):</span>
          <span className="font-medium">₹{calculateGSTAmount().toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-lg font-bold border-t border-gray-300 pt-2">
          <span>Total:</span>
          <span className="text-blue-600">₹{calculateTotal().toFixed(2)}</span>
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end gap-3">
        <Button type="submit" isLoading={isLoading}>
          Create Invoice
        </Button>
      </div>
    </form>
  );
}
