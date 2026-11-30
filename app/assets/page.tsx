"use client";

import { useMemo, useState } from "react";
import { FileArrowUp, FolderOpen, Trash, MagnifyingGlass } from "@phosphor-icons/react";
import { useLocalStorage } from "@/lib/use-local-storage";

const categories = ["Todos", "Logotipos", "Fontes", "Fotografia", "Referências", "Elementos gráficos", "Moldes de camisetas"];
type AssetRecord = { id: string; name: string; category: string; type: string; size: number; addedAt: string };

export default function AssetsPage() {
  const [category, setCategory] = useState("Todos");
  const [query, setQuery] = useState("");
  const [files, setFiles, loaded] = useLocalStorage<AssetRecord[]>("unrush.assets", []);

  function handleFiles(selected: FileList | null) {
    if (!selected) return;
    const records = Array.from(selected).map((file) => ({
      id: crypto.randomUUID(),
      name: file.name,
      category: category === "Todos" ? "Referências" : category,
      type: file.type || "Arquivo",
      size: file.size,
      addedAt: new Date().toISOString(),
    }));
    setFiles((current) => [...records, ...current]);
  }

  const filtered = useMemo(() => files.filter((file) => {
    const matchesCategory = category === "Todos" || file.category === category;
    const matchesQuery = file.name.toLocaleLowerCase("pt-BR").includes(query.toLocaleLowerCase("pt-BR"));
    return matchesCategory && matchesQuery;
  }), [files, category, query]);

  function formatSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return (
    <div className="mx-auto max-w-[1450px] px-5 py-9 sm:px-9 sm:py-12">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div><p className="mb-3 text-[9px] font-bold tracking-[0.25em] text-[#d52b27]">BIBLIOTECA / 02</p><h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">Biblioteca de assets</h1><p className="mt-3 text-[12px] text-[#777]">Organize os materiais visuais utilizados pela UNRUSH.</p></div>
        <label className="flex h-11 cursor-pointer items-center gap-3 bg-[#d52b27] px-5 text-[10px] font-bold tracking-[0.12em] text-white hover:bg-[#b92220]"><FileArrowUp size={17} /> ADICIONAR ARQUIVOS<input type="file" multiple className="sr-only" onChange={(event) => handleFiles(event.target.files)} /></label>
      </div>
      <div className="mt-8 flex flex-col gap-4 border-b border-white/[0.07] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2 overflow-x-auto">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`shrink-0 border-b-2 px-3 pb-3 text-[10px] ${category === item ? "border-[#d52b27] text-white" : "border-transparent text-[#777]"}`}>{item}</button>)}</div>
        <label className="flex h-9 min-w-52 items-center gap-2 border border-white/10 px-3"><MagnifyingGlass size={15} className="text-[#777]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar arquivo…" className="w-full bg-transparent text-[11px] text-white outline-none placeholder:text-[#666]" /></label>
      </div>
      {!loaded ? <p className="mt-8 text-[11px] text-[#666]">Carregando biblioteca…</p> : filtered.length === 0 ? (
        <div className="mt-8 flex min-h-[340px] flex-col items-center justify-center border border-dashed border-white/[0.12] bg-[#101010] text-center">
          <FolderOpen size={30} className="mb-4 text-[#666]" />
          <h2 className="text-sm font-semibold text-white">{files.length ? "Nenhum resultado encontrado" : "Sua biblioteca está vazia"}</h2>
          <p className="mt-2 max-w-md px-5 text-[11px] leading-5 text-[#666]">Adicione arquivos para catalogar os materiais da marca. Nesta versão, somente os metadados (nome, tipo e tamanho) ficam salvos no navegador; o arquivo original não é enviado nem armazenado.</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-px border border-white/[0.07] bg-white/[0.07] sm:grid-cols-2 xl:grid-cols-4">
          {filtered.map((file) => (
            <article key={file.id} className="bg-[#111] p-4">
              <div className="flex aspect-[4/3] items-center justify-center border border-white/[0.07] bg-[#0c0c0c]"><FileArrowUp size={25} className="text-[#555]" /></div>
              <p className="mt-4 truncate text-[11px] font-semibold text-white" title={file.name}>{file.name}</p>
              <p className="mt-1 text-[9px] text-[#777]">{file.category} · {formatSize(file.size)}</p>
              <div className="mt-3 flex items-center justify-between"><span className="text-[9px] text-[#555]">{new Date(file.addedAt).toLocaleDateString("pt-BR")}</span><button aria-label={`Remover registro ${file.name}`} onClick={() => setFiles((current) => current.filter((item) => item.id !== file.id))} className="text-[#666] hover:text-[#d52b27]"><Trash size={14} /></button></div>
            </article>
          ))}
        </div>
      )}
      <p className="mt-6 text-[10px] leading-5 text-[#555]">Biblioteca em modo local. O armazenamento permanente dos arquivos será conectado ao Supabase Storage em uma próxima etapa.</p>
    </div>
  );
}
