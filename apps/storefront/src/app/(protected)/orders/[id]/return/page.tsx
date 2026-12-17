
export const metadata = { title: 'Request a return', description: 'Request a return for your order.' };
import ReturnRequestForm from "@/components/return-request-form";
import { verifyOrderAccess } from "@/lib/store";
import { notFound } from "next/navigation";

export default async function ReturnRequestPage(props: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ token?: string }>;
}) {
  const { id } = await props.params;
  const searchParams = await props.searchParams;
  const token = searchParams?.token ?? "";
  const order = await verifyOrderAccess(id, token);

  if (!order) return notFound();

  return <ReturnRequestForm order={order} token={token} />;
}
