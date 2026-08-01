import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { deleteSadhana } from "@/lib/sadhana";

type Props = {
  id: string;
  name: string;
  logCount: number;
  variant?: "button" | "icon";
  redirectTo?: boolean;
};

export function DeleteSadhanaDialog({
  id,
  name,
  logCount,
  variant = "button",
  redirectTo = false,
}: Props) {
  const { t } = useT();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function confirm() {
    setDeleting(true);
    try {
      await deleteSadhana(id);
      await queryClient.invalidateQueries();
      toast.success(t("delete.done"));
      setOpen(false);
      if (redirectTo) void navigate({ to: "/sadhanas", replace: true });
    } catch {
      toast.error(t("delete.failed"));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      {variant === "icon" ? (
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("delete.trigger")}
          title={t("delete.trigger")}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setOpen(true);
          }}
        >
          <Trash2 className="size-4" />
        </Button>
      ) : (
        <Button
          variant="outline"
          className="gap-2 text-xs uppercase tracking-widest-sm"
          onClick={() => setOpen(true)}
        >
          <Trash2 className="size-3.5" />
          {t("delete.trigger")}
        </Button>
      )}

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-2xl">
              {t("delete.title")}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm leading-relaxed">
              {t("delete.body", { name, count: logCount })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="text-xs uppercase tracking-widest-sm">
              {t("common.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                void confirm();
              }}
              disabled={deleting}
              className="text-xs uppercase tracking-widest-sm"
            >
              {deleting ? t("common.deleting") : t("delete.confirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}