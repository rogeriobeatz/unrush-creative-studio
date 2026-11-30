"use client";

import { useState } from "react";
import { DownloadSimple, Trash, Info, CheckCircle } from "@phosphor-icons/react";

export default function SettingsPage() {
  const [message, setMessage] = useState("");

  function exportarDados() {
    const data: Record<string, unknown> = {};
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (!key?.startsWith("unrush.")) continue;
      const value = localStorage.getItem(key);
      if (value !== null) {
        try { data[key] = JSON.parse(value); } catch { data[key] = value; }
      }
    }
    const blob = new Blob([JSON.stringify({ produto: "UNRUSH Creative Studio", exportadoEm: new Date().toISOString(), dados: data }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "unrush-studio-backup.json";
    anchor.click();
    URL.revokeObjectURL(url);
    setMessage("Backup dos dados locais gerado.");
  }

  function limparDados() {
    const confirmado = window.confirm("Isso apagará os projetos e os dados da marca salvos neste navegador. Esta ação não pode ser desfeita. Deseja continuar?");
    if (!confirmado) return;
    Object.keys(localStorage).filter((key) => key.startsWith("unrush.")).forEach((key) => localStorage.removeItem(key));
    setMessage("Dados locais removidos. Recarregue a página para atualizar os módulos.");
  }

  return (
    <div className="mx-auto max-w-[1450px] px-5 py-9 sm:px-9 sm:py-12">
      <p className="mb-3 text-[9px] font-bold tracking-[0.25em] text-[#d52b27]">SISTEMA / 05</p>
      <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">Configurações</h1>
      <p className="mt-3 text-[12px] text-[#777]">Gerencie os dados e as preferências deste ambiente.</p>

      <div className="mt-10 max-w-3xl space-y-4">
        <section className="border border-white/[0.07] bg-[#111] p-6">
          <div className="flex items-center gap-3"><Info size={18} className="text-[#d52b27]" /><h2 className="text-[11px] font-bold tracking-widest text-white">ARMAZENAMENTO LOCAL</h2></div>
          <p className="mt-4 text-[12px] leading-6 text-[#888]">Nesta versão, projetos, textos da central da marca e registros de assets são armazenados no localStorage deste navegador. Os dados não são sincronizados entre dispositivos ou usuários. Os arquivos originais selecionados na biblioteca ainda não são enviados nem armazenados.</p>
          <p className="mt-3 text-[11px] leading-5 text-[#666]">A integração com banco de dados e armazenamento em nuvem ainda precisa ser configurada.</p>
        </section>

        <section className="border border-white/[0.07] bg-[#111] p-6">
          <h2 className="text-[11px] font-bold tracking-widest text-white">CÓPIA DE SEGURANÇA</h2>
          <p className="mt-3 text-[12px] leading-6 text-[#888]">Exporte os cadastros e textos salvos neste navegador para um arquivo JSON.</p>
          <button onClick={exportarDados} className="mt-5 flex h-10 items-center gap-2 bg-white px-4 text-[10px] font-bold tracking-wider text-black hover:bg-[#ddd]"><DownloadSimple size={16} /> EXPORTAR DADOS</button>
        </section>

        <section className="border border-white/[0.07] bg-[#111] p-6">
          <h2 className="text-[11px] font-bold tracking-widest text-white">ZONA DE ATENÇÃO</h2>
          <p className="mt-3 text-[12px] leading-6 text-[#888]">Remova os cadastros locais deste navegador. Exporte um backup antes de continuar.</p>
          <button onClick={limparDados} className="mt-5 flex h-10 items-center gap-2 border border-[#d52b27]/50 px-4 text-[10px] font-bold tracking-wider text-[#e36b67] hover:bg-[#d52b27]/10"><Trash size={16} /> LIMPAR DADOS LOCAIS</button>
        </section>

        {message && <p role="status" className="flex items-center gap-2 text-[11px] text-[#aaa]"><CheckCircle size={16} className="text-[#d52b27]" />{message}</p>}
      </div>
    </div>
  );
}
