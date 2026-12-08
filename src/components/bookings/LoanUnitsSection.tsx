import { useId, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useReturnLoan } from "@/hooks/mutations/useBookingMutations";
import { useT } from "@/i18n/LanguageProvider";
import { friendlyError } from "@/lib/errors";
import { fill } from "@/lib/format";
import type { Booking } from "@/types";

const toCount = (value: string) => Math.max(0, Math.floor(Number(value) || 0));

/** Units of a loan without return, and the borrower's return form. */
export function LoanUnitsSection({ booking, canReturn }: { booking: Booking; canReturn: boolean }) {
  const t = useT();
  const uid = useId();
  const returnLoan = useReturnLoan();
  const [good, setGood] = useState(0);
  const [damaged, setDamaged] = useState(0);

  const quantity = booking.quantity ?? 1;
  const returnedGood = booking.returnedGood ?? 0;
  const returnedDamaged = booking.returnedDamaged ?? 0;
  const outstanding = quantity - returnedGood - returnedDamaged;
  const total = good + damaged;

  async function submit() {
    try {
      await returnLoan.mutateAsync({ id: booking.id, good, damaged });
      toast.success(fill(t("loanUnits.returnedToast"), { n: total }));
      setGood(0);
      setDamaged(0);
    } catch (e: unknown) {
      toast.error(friendlyError(e, t("bookingDetail.failed")));
    }
  }

  const stats: [string, number][] = [
    ["loanUnits.borrowed", quantity],
    ["loanUnits.damagedLent", booking.qtyDamagedLent ?? 0],
    ["loanUnits.returnedGood", returnedGood],
    ["loanUnits.returnedDamaged", returnedDamaged],
  ];

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">{t("loanUnits.title")}</h2>
      <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-md border border-border p-2">
            <dt className="text-xs text-muted-foreground">{t(label)}</dt>
            <dd className="text-lg font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-muted-foreground">
        {outstanding > 0
          ? fill(t("loanUnits.outstanding"), { n: outstanding })
          : t("loanUnits.allReturned")}
      </p>
      {canReturn && outstanding > 0 && (
        <div className="space-y-3 rounded-lg border border-border p-3">
          <p className="text-sm font-medium">{t("loanUnits.returnTitle")}</p>
          <div className="grid max-w-sm grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor={`${uid}-good`}>{t("loanUnits.good")}</Label>
              <Input
                id={`${uid}-good`}
                type="number"
                min={0}
                max={outstanding}
                value={good}
                onChange={(e) => setGood(toCount(e.target.value))}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={`${uid}-damaged`}>{t("loanUnits.damaged")}</Label>
              <Input
                id={`${uid}-damaged`}
                type="number"
                min={0}
                max={outstanding}
                value={damaged}
                onChange={(e) => setDamaged(toCount(e.target.value))}
              />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            {total > outstanding
              ? fill(t("loanUnits.tooMany"), { n: outstanding })
              : t(total === outstanding ? "loanUnits.lastReturnHint" : "loanUnits.partialHint")}
          </p>
          <Button
            disabled={total < 1 || total > outstanding || returnLoan.isPending}
            onClick={() => void submit()}
          >
            {t("loanUnits.submit")}
          </Button>
        </div>
      )}
    </section>
  );
}
