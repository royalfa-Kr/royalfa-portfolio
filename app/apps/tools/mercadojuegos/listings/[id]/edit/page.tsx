import { notFound, redirect } from "next/navigation";
import { ListingForm } from "@/components/mercadojuegos/listings/ListingForm";
import { requireAuthUser } from "@/lib/mercadojuegos/auth";
import { MERCADOJUEGOS_BASE_PATH } from "@/lib/mercadojuegos/constants";
import { getListingById } from "@/lib/mercadojuegos/listings";

interface EditListingPageProps {
  params: Promise<{ id: string }>;
}

export default async function MercadoJuegosEditListingPage({
  params,
}: EditListingPageProps) {
  const { id } = await params;
  const user = await requireAuthUser(
    `${MERCADOJUEGOS_BASE_PATH}/listings/${id}/edit`
  );
  const listing = await getListingById(id);

  if (!listing) {
    notFound();
  }

  if (listing.seller_id !== user.id) {
    redirect(`${MERCADOJUEGOS_BASE_PATH}/listings/${id}`);
  }

  return (
    <section className="py-4">
      <ListingForm mode="edit" userId={user.id} initialListing={listing} />
    </section>
  );
}