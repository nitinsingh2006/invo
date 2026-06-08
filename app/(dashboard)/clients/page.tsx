'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Topbar from '@/components/dashboard/Topbar';
import ClientTable from '@/components/clients/ClientTable';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import ClientForm from '@/components/clients/ClientForm';
import { useToast } from '@/components/ui/Toast';

interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  gstin?: string | null;
}

export default function ClientsPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const response = await fetch('/api/clients');
      if (!response.ok) throw new Error('Failed to fetch clients');
      const data = await response.json();
      setClients(data);
    } catch (error) {
      showToast('Failed to load clients', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateClient = async (data: any) => {
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to create client');

      showToast('Client created successfully', 'success');
      setIsModalOpen(false);
      fetchClients();
    } catch (error) {
      showToast('Failed to create client', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClient = async (data: any) => {
    if (!editingClient) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/clients/${editingClient.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to update client');

      showToast('Client updated successfully', 'success');
      setIsModalOpen(false);
      setEditingClient(null);
      fetchClients();
    } catch (error) {
      showToast('Failed to update client', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteClient = async (clientId: string) => {
    if (!confirm('Are you sure you want to delete this client? This will also delete all associated invoices.')) {
      return;
    }

    try {
      const response = await fetch(`/api/clients/${clientId}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete client');

      showToast('Client deleted successfully', 'success');
      fetchClients();
    } catch (error) {
      showToast('Failed to delete client', 'error');
    }
  };

  const openEditModal = (client: Client) => {
    setEditingClient(client);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingClient(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingClient(null);
  };

  if (isLoading) {
    return (
      <div>
        <Topbar title="Clients" subtitle="Manage your clients" />
        <div className="p-6 flex items-center justify-center">
          <p className="text-gray-500">Loading clients...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Topbar title="Clients" subtitle="Manage your clients" />
      
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">All Clients</h2>
          <Button onClick={openCreateModal}>+ Add Client</Button>
        </div>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <ClientTable
            clients={clients}
            onEdit={openEditModal}
            onDelete={handleDeleteClient}
          />
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingClient ? 'Edit Client' : 'Add New Client'}
      >
        <ClientForm
          initialData={editingClient || undefined}
          onSubmit={editingClient ? handleEditClient : handleCreateClient}
          isLoading={isSubmitting}
          submitLabel={editingClient ? 'Update Client' : 'Create Client'}
        />
      </Modal>
    </div>
  );
}
