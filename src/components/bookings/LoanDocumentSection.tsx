import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, FileText, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useUploadProof } from "@/hooks/mutations/useProofMutations";
import { useT } from "@/i18n/LanguageProvider";
import { friendlyError } from "@/lib/errors";
import { fmtDateTime } from "@/lib/format";
import type { Booking, Proof } from "@/types";

const longDate = (ymd: string) =>
  new Date(`${ymd}T00:00:00+07:00`).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });

/**
 * Temporary BMN loan document. Its layout is replaced once the official Word
 * template arrives; the fields stay the same.
 */
export function LoanDocument({ booking }: { booking: Booking }) {
  const rows: [string, string][] = [
    ["Nama Peminjam", booking.user?.fullName ?? "—"],
    ["Email", booking.user?.email ?? "—"],
    ["Nama Barang", booking.resource?.name ?? "—"],
    ["Jumlah", `${booking.quantity ?? 1} unit`],
    ["Keterangan Barang", booking.resource?.description || "—"],
    ["Lokasi Barang", booking.resource?.location || "—"],
    ["Tanggal Pinjam", `${longDate(booking.date)}, pukul ${booking.startTime} WIB`],
    [
      "Tanggal Kembali",
      booking.noReturn
        ? "Tanpa pengembalian"
        : `${longDate(booking.endDate ?? booking.date)}, pukul ${booking.endTime} WIB`,
    ],
    ["Keperluan", booking.purpose || "—"],
  ];

  return (
    <article className="loan-document mx-auto w-[210mm] max-w-none bg-white p-[20mm] font-serif text-[12pt] leading-relaxed text-black">
      <header className="mb-8 text-center">
        <h1 className="text-[14pt] font-bold uppercase">
          Berita Acara Peminjaman Barang Milik Negara
        </h1>
        <p>Nomor: SILAPET/BMN/{booking.id.slice(0, 8).toUpperCase()}</p>
      </header>
      <p className="mb-4">
        Pada tanggal {longDate(booking.date)} telah dilakukan peminjaman Barang Milik Negara dengan
        rincian sebagai berikut:
      </p>
      <table className="mb-6 w-full border-collapse">
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label}>
              <td className="w-[45mm] border border-black px-2 py-1 align-top">{label}</td>
              <td className="border border-black px-2 py-1">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mb-12">
        Peminjam bertanggung jawab menjaga barang tersebut dan{" "}
        {booking.noReturn
          ? "melaporkan kepada Pengelola BMN apabila terjadi kerusakan atau kehilangan."
          : "mengembalikannya dalam kondisi baik pada tanggal pengembalian."}
      </p>
      <div className="grid grid-cols-2 gap-8 text-center">
        <div>
          <p>Peminjam,</p>
          <div className="h-24" />
          <p className="font-semibold underline">
            {booking.user?.fullName ?? "(....................)"}
          </p>
        </div>
        <div>
          <p>Pengelola BMN,</p>
          <div className="h-24" />
          <p>(..............................)</p>
        </div>
      </div>
    </article>
  );
}

export function LoanDocumentSection({
  booking,
  proofs,
  canUpload = false,
}: {
  booking: Booking;
  proofs: Proof[];
  canUpload?: boolean;
}) {
  const t = useT();
  const [previewOpen, setPreviewOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const upload = useUploadProof(booking.id);
  const documents = proofs.filter((p) => p.kind === "loan_document");
  const uploadAllowed =
    canUpload && booking.status !== "rejected" && booking.status !== "cancelled";

  function downloadPdf() {
    // The browser's print dialog saves the page as PDF; the title becomes the file name.
    const previous = document.title;
    document.title = `Dokumen Peminjaman BMN - ${booking.resource?.name ?? booking.id}`;
    window.print();
    document.title = previous;
  }

  async function uploadSigned(file: File) {
    try {
      await upload.mutateAsync({ kind: "loan_document", file });
      toast.success(t("loanDoc.uploaded"));
    } catch (e: unknown) {
      toast.error(friendlyError(e, t("bookingDetail.failed")));
    }
  }

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">{t("loanDoc.title")}</h2>
      <p className="text-sm text-muted-foreground">
        {t(canUpload ? "loanDoc.hintAdmin" : "loanDoc.hintUser")}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setPreviewOpen(true)}>
          <FileText className="mr-1 size-4" />
          {t("loanDoc.preview")}
        </Button>
        {uploadAllowed && (
          <>
            <input
              ref={fileRef}
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void uploadSigned(file);
                e.target.value = "";
              }}
            />
            <Button
              variant="outline"
              disabled={upload.isPending}
              onClick={() => fileRef.current?.click()}
            >
              {upload.isPending ? (
                <Loader2 className="mr-1 size-4 animate-spin" />
              ) : (
                <Upload className="mr-1 size-4" />
              )}
              {t("loanDoc.upload")}
            </Button>
          </>
        )}
      </div>
      {documents.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("loanDoc.none")}</p>
      ) : (
        <ul className="space-y-1 text-sm">
          {documents.map((d, i) => (
            <li key={d.id}>
              <a
                href={d.url}
                target="_blank"
                rel="noreferrer"
                className="text-primary hover:underline"
              >
                {t("loanDoc.signed")} {documents.length > 1 ? i + 1 : ""}
              </a>{" "}
              <span className="text-muted-foreground">· {fmtDateTime(d.uploadedAt)}</span>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>{t("loanDoc.previewTitle")}</DialogTitle>
            <DialogDescription>{t("loanDoc.previewDesc")}</DialogDescription>
          </DialogHeader>
          <div className="max-h-[65vh] overflow-auto rounded-md border border-border bg-muted p-3">
            <LoanDocument booking={booking} />
          </div>
          <DialogFooter>
            <Button onClick={downloadPdf}>
              <Download className="mr-1 size-4" />
              {t("loanDoc.download")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Print copy outside the dialog, so the scroll box cannot clip it. */}
      {previewOpen &&
        createPortal(
          <div className="loan-print-root hidden">
            <LoanDocument booking={booking} />
          </div>,
          document.body,
        )}
    </section>
  );
}
