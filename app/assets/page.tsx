"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import { FileArrowUp, FolderOpen, MagnifyingGlass, Trash } from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import {
  createAssetSignedUrl,
  deleteBrandAsset,
  maxAssetFileSize,
  uploadBrandAsset,
  type BrandAsset,
} from "@/lib/supabase/storage";

const categories = ["Todos", "Logotipos", "Fontes", "Fotografia", "Referências", "Elementos gráficos", "Moldes de camisetas"] as const;
type AssetWithUrl = BrandAsset & { signedUrl: string | null };
const acceptedFiles = "image/*,.svg,.pdf,.woff,.woff2,.ttf,.otf,.ai,.psd,.eps,.zip";

export default function AssetsPage() {
  const [category, setCategory] = useState<(typeof categories)[number]>("Todos");
  const [query, setQuery] = useState("");
  const [assets, setAssets] = useState<AssetWithUrl[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadAssets() {
      try {
        const client = createClient();
        const { data, error: queryError } = await client
          .from("brand_assets")
          .select("*")
          .order("added_at", { ascending: false });
        if (queryError) throw queryError;

        const items = await Promise.all(data.map(async (asset) => {
          if (!asset.file_path) return { ...asset, signedUrl: null };
          return { ...asset, signedUrl: await createAssetSignedUrl(client, asset.file_path) };
        }));
        if (active) setAssets(items);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Não foi possível carregar a biblioteca.");
      } finally {
        if (active) setLoaded(true);
      }
    }

    void loadAssets();
    return () => { active = false; };
  }, []);

  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!selected.length) return;
    if (category === "Todos") {
      setError("Selecione uma categoria antes de enviar os arquivos.");
      return;
    }

    const rejected = selected.find((file) => file.size > maxAssetFileSize);
    if (rejected) {
      setError(`${rejected.name} excede o limite de 50 MB por arquivo.`);
      return;
    }

    setPending(true);
    setError("");
    const client = createClient();
    try {
      const newAssets: AssetWithUrl[] = [];
      const assetCategory = category;

      for (const file of selected) {
        const record = await uploadBrandAsset(client, file, {
          category: assetCategory,
          name: file.name,
        });
        const signedUrl = record.file_path
          ? await createAssetSignedUrl(client, record.file_path)
          : null;
        newAssets.push({ ...record, signedUrl });
      }

      setAssets((current) => [...newAssets, ...current]);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Falha inesperada ao enviar o arquivo.");
    } finally {
      setPending(false);
    }
  }

  async function removeAsset(asset: AssetWithUrl) {
    if (!window.confirm(`Excluir "${asset.name}" e seu arquivo permanentemente?`)) return;
    setError("");
    const client = createClient();

    try {
      await deleteBrandAsset(client, asset);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Não foi possível excluir o asset.");
      return;
    }
    setAssets((current) => current.filter((item) => item.id !== asset.id));
  }

  const filtered = useMemo(() => assets.filter((asset) => {
    const matchesCategory = category === "Todos" || asset.category === category;
    const matchesQuery = asset.name.toLocaleLowerCase("pt-BR").includes(query.toLocaleLowerCase("pt-BR"));
    return matchesCategory && matchesQuery;
  }), [assets, category, query]);

  function formatSize(bytes: number | null) {
    if (bytes === null) return "METADADOS";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return (
    <div className="mx-auto max-w-[1450px] px-5 py-9 sm:px-9 sm:py-12">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div><p className="mb-3 text-[9px] font-bold tracking-[0.25em] text-[#d52b27]">BIBLIOTECA / 02</p><h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">Biblioteca de assets</h1><p className="mt-3 text-[12px] text-[#777]">Arquivos privados armazenados no Supabase Storage.</p></div>
        <label className={`flex h-11 cursor-pointer items-center gap-3 bg-[#d52b27] px-5 text-[10px] font-bold tracking-[0.12em] text-white hover:bg-[#b92220] ${pending ? "pointer-events-none opacity-50" : ""}`}>
          <FileArrowUp size={17} /> {pending ? "ENVIANDO…" : "ADICIONAR ARQUIVOS"}
          <input type="file" multiple accept={acceptedFiles} className="sr-only" disabled={pending} onChange={handleFiles} />
        </label>
      </div>
      <div className="mt-8 flex flex-col gap-4 border-b border-white/[0.07] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2 overflow-x-auto">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`shrink-0 border-b-2 px-3 pb-3 text-[10px] ${category === item ? "border-[#d52b27] text-white" : "border-transparent text-[#777]"}`}>{item}</button>)}</div>
        <label className="flex h-9 min-w-52 items-center gap-2 border border-white/10 px-3"><MagnifyingGlass size={15} className="text-[#777]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar arquivo…" className="w-full bg-transparent text-[11px] text-white outline-none placeholder:text-[#666]" /></label>
      </div>
      {error && <p role="alert" className="mt-5 border border-[#d52b27]/30 p-3 text-[11px] text-[#e36b67]">{error}</p>}
      {!loaded ? <p className="mt-8 text-[11px] text-[#666]">Carregando biblioteca…</p> : error && assets.length === 0 ? (
        <div className="mt-8 flex min-h-[340px] items-center justify-center border border-[#d52b27]/30 bg-[#101010] px-6 text-center text-[11px] text-[#e36b67]">Não foi possível carregar a biblioteca. Verifique a conexão e tente novamente.</div>
      ) : filtered.length === 0 ? (
        <div className="mt-8 flex min-h-[340px] flex-col items-center justify-center border border-dashed border-white/[0.12] bg-[#101010] text-center">
          <FolderOpen size={30} className="mb-4 text-[#666]" />
          <h2 className="text-sm font-semibold text-white">{assets.length ? "Nenhum resultado encontrado" : "Sua biblioteca está vazia"}</h2>
          <p className="mt-2 max-w-md px-5 text-[11px] leading-5 text-[#666]">Envie arquivos para armazenamento privado. Cada arquivo pode ter até 50 MB.</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-px border border-white/[0.07] bg-white/[0.07] sm:grid-cols-2 xl:grid-cols-4">
          {filtered.map((asset) => (
            <article key={asset.id} className="bg-[#111] p-4">
              <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden border border-white/[0.07] bg-[#0c0c0c]">
                {asset.signedUrl && asset.content_type?.startsWith("image/") ? (
                  <Image src={asset.signedUrl} alt={asset.name} width={600} height={450} unoptimized className="h-full w-full object-contain" />
                ) : <FileArrowUp size={25} className="text-[#555]" />}
              </div>
              <p className="mt-4 truncate text-[11px] font-semibold text-white" title={asset.name}>{asset.name}</p>
              <p className="mt-1 text-[9px] text-[#777]">{asset.category} · {formatSize(asset.file_size)}</p>
              <div className="mt-3 flex items-center justify-between">
                {asset.signedUrl ? <a href={asset.signedUrl} target="_blank" rel="noreferrer" className="text-[9px] text-[#aaa] underline underline-offset-4">ABRIR ARQUIVO</a> : <span className="text-[9px] text-[#555]">SEM ARQUIVO</span>}
                <button aria-label={`Excluir ${asset.name}`} onClick={() => removeAsset(asset)} className="text-[#666] hover:text-[#d52b27]"><Trash size={14} /></button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
