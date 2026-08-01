import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { formatNumber, logsQuery, sadhanasQuery, totalMantras } from "@/lib/sadhana";

export const Route = createFileRoute("/_authenticated/compartilhar")({
  head: () => ({
    meta: [
      { title: "Share — Sadhana Tracker" },
      {
        name: "description",
        content:
          "Generate a minimalist card with your sadhana progress and share it as an image.",
      },
      { property: "og:title", content: "Share — Sadhana Tracker" },
      {
        property: "og:description",
        content: "A quiet card with your mantra and your progress.",
      },
    ],
  }),
  component: CompartilharPage,
});

const CARD_W = 1080;
const CARD_H = 1350;

function CompartilharPage() {
  const { theme, user } = useAuth();
  const { t, locale } = useT();
  const sadhanas = useQuery(sadhanasQuery);
  const logs = useQuery(logsQuery);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [sadhanaId, setSadhanaId] = useState("");
  const [frase, setFrase] = useState(t("share.defaultPhrase"));
  const [bgUrl, setBgUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const lista = sadhanas.data ?? [];
  const sadhana = lista.find((item) => item.id === sadhanaId);
  const feitos = sadhana ? totalMantras(logs.data ?? [], sadhana.id) : 0;

  useEffect(() => {
    if (!sadhanaId && lista.length > 0) setSadhanaId(lista[0]!.id);
  }, [lista, sadhanaId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !sadhana) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dark = theme === "dark";
    const bg = dark ? "#000000" : "#ffffff";
    const fg = dark ? "#ffffff" : "#000000";
    const muted = dark ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.55)";

    function drawContent() {
      if (!ctx || !sadhana) return;
      ctx.textAlign = "center";

      ctx.fillStyle = muted;
      ctx.font = "300 30px Karla, sans-serif";
      ctx.fillText(t("share.cardBrand"), CARD_W / 2, 130);

      ctx.fillStyle = fg;
      ctx.font = "300 74px 'Cormorant Garamond', serif";
      wrapText(ctx, sadhana.nome_sadhana, CARD_W / 2, 380, CARD_W - 180, 86);

      ctx.fillStyle = muted;
      ctx.font = "300 34px Karla, sans-serif";
      wrapText(ctx, sadhana.mantra_executado, CARD_W / 2, 520, CARD_W - 200, 48);

      ctx.fillStyle = fg;
      ctx.font = "300 150px 'Cormorant Garamond', serif";
      ctx.fillText(formatNumber(feitos, locale), CARD_W / 2, 810);

      ctx.fillStyle = muted;
      ctx.font = "300 30px Karla, sans-serif";
      ctx.fillText(t("share.cardMantras"), CARD_W / 2, 862);

      const pct = sadhana.meta_total_mantras
        ? Math.min(100, (feitos / sadhana.meta_total_mantras) * 100)
        : 0;
      const barX = 140;
      const barW = CARD_W - 280;
      ctx.fillStyle = muted;
      ctx.fillRect(barX, 960, barW, 2);
      ctx.fillStyle = fg;
      ctx.fillRect(barX, 959, (barW * pct) / 100, 4);

      ctx.fillStyle = muted;
      ctx.font = "300 28px Karla, sans-serif";
      ctx.fillText(
        t("share.cardPercent", {
          pct: pct.toFixed(1),
          goal: formatNumber(sadhana.meta_total_mantras, locale),
        }),
        CARD_W / 2,
        1020,
      );

      if (frase.trim()) {
        ctx.fillStyle = fg;
        ctx.font = "italic 300 42px 'Cormorant Garamond', serif";
        wrapText(ctx, frase.trim(), CARD_W / 2, 1180, CARD_W - 200, 56);
      }
    }

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    if (bgUrl) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const scale = Math.max(CARD_W / img.width, CARD_H / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (CARD_W - w) / 2, (CARD_H - h) / 2, w, h);
        ctx.fillStyle = dark ? "rgba(0,0,0,0.62)" : "rgba(255,255,255,0.72)";
        ctx.fillRect(0, 0, CARD_W, CARD_H);
        drawContent();
      };
      img.onerror = () => drawContent();
      img.src = bgUrl;
    } else {
      drawContent();
    }
  }, [sadhana, feitos, frase, bgUrl, theme, locale, t]);

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !user) return;
    if (!file.type.startsWith("image/")) {
      toast.error(t("share.notImage"));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error(t("share.tooLarge"));
      return;
    }
    setUploading(true);
    const path = `${user.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
    const { error } = await supabase.storage.from("share-cards").upload(path, file);
    if (error) {
      setUploading(false);
      toast.error(t("share.uploadFailed"));
      return;
    }
    const { data } = await supabase.storage
      .from("share-cards")
      .createSignedUrl(path, 60 * 60);
    setUploading(false);
    if (data?.signedUrl) {
      setBgUrl(data.signedUrl);
      toast.success(t("share.applied"));
    }
  }

  function withBlob(action: (blob: Blob) => void) {
    canvasRef.current?.toBlob((blob) => {
      if (blob) action(blob);
    }, "image/png");
  }

  function download() {
    withBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `sadhana-${sadhana?.nome_sadhana ?? "card"}.png`.replace(/\s+/g, "-");
      link.click();
      URL.revokeObjectURL(url);
    });
  }

  function share() {
    withBlob(async (blob) => {
      const file = new File([blob], "sadhana.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: sadhana?.nome_sadhana ?? "Sadhana" });
        } catch {
          /* cancelado pelo usuário */
        }
      } else {
        toast.info(t("share.shareUnavailable"));
        download();
      }
    });
  }

  return (
    <main className="space-y-10">
      <header className="space-y-2">
        <p className="text-[10px] uppercase tracking-widest-sm text-muted-foreground">
          {t("share.eyebrow")}
        </p>
        <h1 className="font-serif text-3xl">{t("share.title")}</h1>
      </header>

      {lista.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {t("share.empty")}
        </p>
      ) : (
        <div className="grid gap-10 md:grid-cols-2">
          <div className="space-y-5">
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-widest-sm">
                {t("share.sadhana")}
              </Label>
              <Select value={sadhanaId} onValueChange={setSadhanaId}>
                <SelectTrigger>
                  <SelectValue placeholder={t("share.choose")} />
                </SelectTrigger>
                <SelectContent>
                  {lista.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.nome_sadhana}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="frase" className="text-xs uppercase tracking-widest-sm">
                {t("share.phrase")}
              </Label>
              <Input
                id="frase"
                maxLength={120}
                value={frase}
                onChange={(e) => setFrase(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bg" className="text-xs uppercase tracking-widest-sm">
                {t("share.background")}
              </Label>
              <Input id="bg" type="file" accept="image/*" onChange={handleUpload} />
              <p className="text-xs text-muted-foreground">
                {uploading ? t("share.uploading") : t("share.backgroundHint")}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button onClick={download} className="text-xs uppercase tracking-widest-sm">
                {t("share.download")}
              </Button>
              <Button
                onClick={share}
                variant="outline"
                className="text-xs uppercase tracking-widest-sm"
              >
                {t("share.share")}
              </Button>
              {bgUrl && (
                <Button
                  onClick={() => setBgUrl(null)}
                  variant="ghost"
                  className="text-xs uppercase tracking-widest-sm"
                >
                  {t("share.removeBackground")}
                </Button>
              )}
            </div>
          </div>

          <div className="border border-border">
            <canvas
              ref={canvasRef}
              width={CARD_W}
              height={CARD_H}
              className="block h-auto w-full"
            />
          </div>
        </div>
      )}
    </main>
  );
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(/\s+/);
  let line = "";
  let offsetY = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, offsetY);
      line = word;
      offsetY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, offsetY);
}