import type { Proof } from "@/types";
import { EmptyState } from "@/components/common/EmptyState";

export function ProofGallery({ proofs: allProofs }: { proofs: Proof[] }) {
  // Signed loan documents have their own section.
  const proofs = allProofs.filter((p) => p.kind !== "loan_document");
  if (proofs.length === 0) {
    return (
      <EmptyState
        title="No proofs yet"
        description="Photos uploaded for this booking will appear here."
      />
    );
  }
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {proofs.map((p) => (
        <figure key={p.id} className="overflow-hidden rounded-lg border border-border">
          <img
            src={p.url}
            alt={`${p.kind} proof`}
            loading="lazy"
            decoding="async"
            className="aspect-square w-full bg-muted object-cover"
          />
          <figcaption className="bg-muted px-2 py-1 text-xs capitalize text-muted-foreground">
            {p.kind}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
