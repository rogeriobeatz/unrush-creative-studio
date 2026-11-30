"use client";

import { useState } from "react";
import { CheckCircle, DownloadSimple, Info } from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";

export default function SettingsPage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function exportData() {
    setPending(true);
    setMessage("");
    setError("");

    try {
      const client = createClient();
      const [projects, profile, assets, colors, moodboards, moodboardItems] = await Promise.all([
        client.from("projects").select("*"),
        client.from("brand_profiles").select("*").maybeSingle(),
        client.from("brand_assets").select("*"),
        client.from("brand_colors").select("*"),
        client.from("brand_moodboards").select("*"),
        client.from("brand_moodboard_items").select("*"),
      ]);
      const failed = [projects.error, profile.error, assets.error, colors.error, moodboards.error, moodboardItems.error].find(Boolean);
      if (failed) throw failed;

      const backup = {
        product: "UNRUSH Creative Studio",
        exportedAt: new Date().toISOString(),
        projects: projects.data,
        brandProfile: profile.data,
        assets: assets.data,
        colors: colors.data,
        moodboards: moodboards.data,
        moodboardItems: moodboardItems.data,
        note: "Backup dos dados e metadados. Os arquivos binários permanecem no bucket privado do Supabase.",
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "unrush-studio-backup.json";
      anchor.click();
      URL.revokeObjectURL(url);
      setMessage("Backup de dados e metadados exportado.");
    } catch (exportError) {
      setError(exportError instanceof Error ? exportError.message : "Não foi possível gerar o backup.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1450px] px-5 py-9 sm:px-9 sm:py-12">
      <p className="mb-3 text-[9px] font-bold tracking-[0.25em] text-[#d52b27]">SISTEMA / 05</p>
      <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">Configurações</h1>
      <p className="mt-3 text-[12px] text-[#777]">Gerencie a conexão e os dados deste espaço de trabalho.</p>

      <div className="mt-10 max-w-3xl space-y-4">
        <section className="border border-white/[0.07] bg-[#111] p-6">
          <div className="flex items-center gap-3"><Info size={18} className="text-[#d52b27]" /><h2 className="text-[11px] font-bold tracking-widest text-white">BANCO E ARQUIVOS</h2></div>
          <p className="mt-4 text-[12px] leading-6 text-[#888]">Projetos, identidade da marca, cores e metadados ficam no PostgreSQL do Supabase. Os arquivos são enviados ao bucket privado e controlados por políticas de acesso por usuário.</p>
          <p className="mt-3 text-[11px] leading-5 text-[#666]">O backup JSON inclui os cadastros, não os arquivos binários. Faça também cópias dos arquivos importantes pelo Storage do Supabase.</p>
        </section>

        <section className="border border-white/[0.07] bg-[#111] p-6">
          <h2 className="text-[11px] font-bold tracking-widest text-white">CÓPIA DE SEGURANÇA</h2>
          <p className="mt-3 text-[12px] leading-6 text-[#888]">Exporte um JSON com projetos, perfil de marca, cores e metadados de assets.</p>
          <button onClick={exportData} disabled={pending} className="mt-5 flex h-10 items-center gap-2 bg-white px-4 text-[10px] font-bold tracking-wider text-black hover:bg-[#ddd] disabled:opacity-50"><DownloadSimple size={16} /> {pending ? "GERANDO…" : "EXPORTAR DADOS"}</button>
        </section>

        {message && <p role="status" className="flex items-center gap-2 text-[11px] text-[#aaa]"><CheckCircle size={16} className="text-[#d52b27]" />{message}</p>}
        {error && <p role="alert" className="border border-[#d52b27]/30 p-3 text-[11px] text-[#e36b67]">{error}</p>}
      </div>
    </div>
  );
}
