"use client";

import type { ClientStatus, ClientSummary } from "@/types/clients";
import ClientCard from "./ClientCard";
import { useClients } from "./hooks/useClients";
import { useState } from "react";
import { ConfirmDeleteModal } from "@/components/modals/ConfirmDeleteModal";

interface Props {
  clients: ClientSummary[];
  status: ClientStatus;
  emptyMessage: string;
}

export default function ClientCardList({ clients, status, emptyMessage }: Props) {
  const { deleteClientById, updateClientStatus } = useClients();

  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
  const [selectedClientName, setSelectedClientName] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleDeleteClick = (id: number, name: string) => {
    setSelectedClientId(id);
    setSelectedClientName(name);
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedClientId !== null) {
      await deleteClientById(selectedClientId);
      setIsModalOpen(false);
    }
  };

  const handlePromote = async (id: number) => {
    await updateClientStatus(id, "client");
  };

  if (clients.length === 0) {
    return (
      <div className="flex w-full flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-white/20 bg-white/5 py-16 text-center text-white/70">
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.35em] text-white/50">
          Sin resultados
        </span>
        <p className="max-w-md text-lg font-medium leading-relaxed">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {clients.map((client) => (
          <ClientCard
            key={client.id}
            id={client.id}
            name={client.name}
            email={client.email}
            status={client.status}
            onDelete={() => handleDeleteClick(client.id, client.name)}
            onPromote={status === "prospect" ? () => handlePromote(client.id) : undefined}
          />
        ))}
      </div>

      <ConfirmDeleteModal
        open={isModalOpen}
        clientName={selectedClientName}
        onCancel={() => setIsModalOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
