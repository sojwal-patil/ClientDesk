import type { Metadata } from "next";
import { ClientDetailView } from "@/components/clients/ClientDetailView";

export const metadata: Metadata = {
  title: "Client Details",
};

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ClientDetailView clientId={id} />;
}
