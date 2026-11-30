"use client";

import Image from "next/image";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Check, FileArrowUp, ImageSquare, Plus, TextT, Trash } from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import {
  createAssetSignedUrl,
  deleteBrandAsset,
  uploadBrandAsset,
  type BrandAsset,
} from "@/lib/supabase/storage";
import type { AssetCategory, Tables } from "@/lib/supabase/types";

const sections = [
  { id: "dna", number: "01", label: "DNA da marca" },
  { id: "logos", number: "02", label: "Logotipos e símbolos" },
  { id: "typography", number: "03", label: "Tipografia" },
  { id: "colors", number: "04", label: "Sistema de cores" },
  { id: "references", number: "05", label: "Referências visuais" },
  { id: "guidelines", number: "06", label: "Diretrizes criativas" },
] as const;

type SectionId = (typeof sections)[number]["id"];
type ProfileFields = Omit<Tables<"brand_profiles">, "user_id" | "updated_at">;
type Color = Tables<"brand_colors">;
type Asset = BrandAsset & { signedUrl: string | null };
type Moodboard = Tables<"brand_moodboards">;
type MoodboardItem = Tables<"brand_moodboard_items">;
type EditableAssetField = "name" | "detail" | "source" | "tags" | "official";

const emptyProfile: ProfileFields = {
  manifesto: "",
  history: "",
  positioning: "",
  personality: "",
  audience: "",
  brand_values: "",
  tone: "",
  signatures: "",
  creative_guidelines: "",
};

const brandFields: Array<{ key: keyof ProfileFields; label: string; placeholder: string }> = [
  { key: "manifesto", label: "Manifesto", placeholder: "O que a UNRUSH acredita e defende?" },
  { key: "history", label: "História da marca", placeholder: "Origem, evolução e marcos importantes." },
  { key: "positioning", label: "Posicionamento", placeholder: "Como a marca se apresenta no mercado." },
  { key: "personality", label: "Personalidade", placeholder: "Atributos, atitude e comportamento." },
  { key: "audience", label: "Público", placeholder: "Para quem a marca cria." },
  { key: "brand_values", label: "Valores", placeholder: "Princípios que orientam decisões." },
  { key: "tone", label: "Tom de comunicação", placeholder: "Vocabulário, linguagem e atitude." },
  { key: "signatures", label: "Assinaturas institucionais", placeholder: "Slogans e expressões oficiais." },
];

const knownTypefaces = [
  ["Brigends", "Família tipográfica utilizada pela marca. Cadastre aqui os pesos e aplicações oficiais."],
  ["Helvena Black", "Registrar arquivo e aplicação aprovada."],
  ["Helvena Regular", "Registrar arquivo e aplicação aprovada."],
  ["Rushic", "Tipografia esportiva utilizada pela marca. Registrar aplicação recomendada."],
  ["Frintake", "Registrar arquivo, licença e aplicação aprovada."],
];

const categoryBySection: Partial<Record<SectionId, AssetCategory>> = {
  logos: "Logotipos",
  typography: "Fontes",
  references: "Referências",
};

export default function BrandCenterPage() {
  const [active, setActive] = useState<SectionId>("dna");
  const [profile, setProfile] = useState<ProfileFields>(emptyProfile);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [colors, setColors] = useState<Color[]>([]);
  const [moodboards, setMoodboards] = useState<Moodboard[]>([]);
  const [moodboardItems, setMoodboardItems] = useState<MoodboardItem[]>([]);
  const [referenceView, setReferenceView] = useState<"references" | "moodboards">("references");
  const [newMoodboardName, setNewMoodboardName] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let activeRequest = true;

    async function loadBrandCenter() {
      try {
        const client = createClient();
        const [profileResult, assetsResult, colorsResult, moodboardsResult, moodboardItemsResult] = await Promise.all([
          client.from("brand_profiles").select("*").maybeSingle(),
          client.from("brand_assets").select("*").order("added_at", { ascending: false }),
          client.from("brand_colors").select("*").order("created_at", { ascending: false }),
          client.from("brand_moodboards").select("*").order("created_at", { ascending: false }),
          client.from("brand_moodboard_items").select("*"),
        ]);
        if (profileResult.error) throw profileResult.error;
        if (assetsResult.error) throw assetsResult.error;
        if (colorsResult.error) throw colorsResult.error;
        if (moodboardsResult.error) throw moodboardsResult.error;
        if (moodboardItemsResult.error) throw moodboardItemsResult.error;

        const assetsWithUrls = await Promise.all(assetsResult.data.map(async (asset) => ({
          ...asset,
          signedUrl: asset.file_path ? await createAssetSignedUrl(client, asset.file_path) : null,
        })));

        if (activeRequest) {
          setProfile(profileResult.data ?? emptyProfile);
          setAssets(assetsWithUrls);
          setColors(colorsResult.data);
          setMoodboards(moodboardsResult.data);
          setMoodboardItems(moodboardItemsResult.data);
        }
      } catch (loadError) {
        if (activeRequest) {
          setLoadFailed(true);
          setError(loadError instanceof Error ? loadError.message : "Não foi possível carregar a Central da marca.");
        }
      } finally {
        if (activeRequest) setLoaded(true);
      }
    }

    void loadBrandCenter();
    return () => { activeRequest = false; };
  }, []);

  function showError(actionError: unknown, fallback: string) {
    setError(actionError instanceof Error ? actionError.message : fallback);
    setNotice("");
  }

  async function saveProfile() {
    setPending(true);
    setError("");
    setNotice("");
    try {
      const { error: saveError } = await createClient()
        .from("brand_profiles")
        .upsert(profile, { onConflict: "user_id" });
      if (saveError) throw saveError;
      setNotice("Informações da marca salvas no Supabase.");
    } catch (saveError) {
      showError(saveError, "Não foi possível salvar os dados da marca.");
    } finally {
      setPending(false);
    }
  }

  async function addAsset(category: AssetCategory, name = "Novo item", detail = "") {
    setError("");
    try {
      const { data, error: insertError } = await createClient()
        .from("brand_assets")
        .insert({ category, name, detail })
        .select()
        .single();
      if (insertError) throw insertError;
      setAssets((current) => [{ ...data, signedUrl: null }, ...current]);
    } catch (insertError) {
      showError(insertError, "Não foi possível adicionar o item.");
    }
  }

  async function seedKnownTypefaces() {
    const existing = new Set(assets.filter((asset) => asset.category === "Fontes").map((asset) => asset.name.toLocaleLowerCase("pt-BR")));
    const rows = knownTypefaces
      .filter(([name]) => !existing.has(name.toLocaleLowerCase("pt-BR")))
      .map(([name, detail]) => ({ category: "Fontes" as const, name, detail }));
    if (!rows.length) {
      setNotice("As tipografias conhecidas já estão cadastradas.");
      return;
    }
    setError("");
    try {
      const { data, error: insertError } = await createClient()
        .from("brand_assets")
        .insert(rows)
        .select();
      if (insertError) throw insertError;
      setAssets((current) => [...data.map((asset) => ({ ...asset, signedUrl: null })), ...current]);
      setNotice("Tipografias conhecidas cadastradas como registros editáveis; os arquivos ainda precisam ser enviados.");
    } catch (insertError) {
      showError(insertError, "Não foi possível cadastrar as famílias tipográficas.");
    }
  }

  async function uploadFiles(event: ChangeEvent<HTMLInputElement>, category: AssetCategory) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;
    setPending(true);
    setError("");
    setNotice("");
    const client = createClient();
    const uploaded: Asset[] = [];

    try {
      for (const file of files) {
        const record = await uploadBrandAsset(client, file, { category, name: file.name });
        uploaded.push({ ...record, signedUrl: null });
        const signedUrl = record.file_path
          ? await createAssetSignedUrl(client, record.file_path)
          : null;
        uploaded[uploaded.length - 1] = { ...record, signedUrl };
      }
      setAssets((current) => [...uploaded, ...current]);
      setNotice(`${uploaded.length} arquivo(s) enviados para o Storage privado.`);
    } catch (uploadError) {
      setAssets((current) => [...uploaded, ...current]);
      showError(uploadError, "Falha inesperada ao enviar o arquivo.");
    } finally {
      setPending(false);
    }
  }

  async function updateAsset(id: string, field: EditableAssetField, value: string | boolean | string[]) {
    setError("");
    const values: {
      name?: string;
      detail?: string;
      source?: string;
      tags?: string[];
      official?: boolean;
    } = {};
    if (field === "tags") {
      if (typeof value === "string") {
        values.tags = value.split(",").map((tag) => tag.trim()).filter(Boolean);
      } else if (Array.isArray(value)) {
        values.tags = value;
      } else {
        throw new Error("As tags devem ser uma lista de textos.");
      }
    } else if (field === "official" && typeof value === "boolean") {
      values.official = value;
    } else if (typeof value === "string") {
      if (field === "name") values.name = value;
      else if (field === "detail") values.detail = value;
      else if (field === "source") values.source = value;
      else throw new Error("Campo inválido para atualização do asset.");
    } else {
      throw new Error("Valor inválido para atualização do asset.");
    }
    try {
      const { data, error: updateError } = await createClient()
        .from("brand_assets")
        .update(values)
        .eq("id", id)
        .select()
        .single();
      if (updateError) throw updateError;
      setAssets((current) => current.map((asset) => asset.id === id ? { ...data, signedUrl: asset.signedUrl } : asset));
    } catch (updateError) {
      showError(updateError, "Não foi possível atualizar o asset.");
    }
  }

  async function removeAsset(asset: Asset) {
    if (!window.confirm(`Excluir "${asset.name}" e seu arquivo permanentemente?`)) return;
    setError("");
    try {
      await deleteBrandAsset(createClient(), asset);
      setAssets((current) => current.filter((item) => item.id !== asset.id));
      setMoodboardItems((current) => current.filter((item) => item.asset_id !== asset.id));
    } catch (deleteError) {
      showError(deleteError, "Não foi possível excluir o asset.");
    }
  }

  async function addColor() {
    try {
      const { data, error: insertError } = await createClient()
        .from("brand_colors")
        .insert({ name: "Nova cor", hex: "#000000" })
        .select()
        .single();
      if (insertError) throw insertError;
      setColors((current) => [data, ...current]);
    } catch (insertError) {
      showError(insertError, "Não foi possível adicionar a cor.");
    }
  }

  function editColor(id: string, field: keyof Pick<Color, "name" | "hex" | "rgb" | "cmyk" | "category" | "recommended_application">, value: string) {
    setColors((current) => current.map((color) => color.id === id ? { ...color, [field]: value } : color));
  }

  async function saveColor(color: Color) {
    setError("");
    try {
      const { data, error: updateError } = await createClient()
        .from("brand_colors")
        .update({
          name: color.name,
          hex: color.hex,
          rgb: color.rgb,
          cmyk: color.cmyk,
          category: color.category,
          recommended_application: color.recommended_application,
        })
        .eq("id", color.id)
        .select()
        .single();
      if (updateError) throw updateError;
      setColors((current) => current.map((item) => item.id === color.id ? data : item));
      setNotice(`Cor “${color.name}” salva no Supabase.`);
    } catch (updateError) {
      showError(updateError, "Não foi possível salvar a cor.");
    }
  }

  async function removeColor(color: Color) {
    if (!window.confirm(`Excluir a cor "${color.name}"?`)) return;
    try {
      const { error: deleteError } = await createClient().from("brand_colors").delete().eq("id", color.id);
      if (deleteError) throw deleteError;
      setColors((current) => current.filter((item) => item.id !== color.id));
    } catch (deleteError) {
      showError(deleteError, "Não foi possível excluir a cor.");
    }
  }

  async function createMoodboard(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newMoodboardName.trim();
    if (!name) return;
    setError("");
    try {
      const { data, error: insertError } = await createClient()
        .from("brand_moodboards")
        .insert({ name })
        .select()
        .single();
      if (insertError) throw insertError;
      setMoodboards((current) => [data, ...current]);
      setNewMoodboardName("");
      setNotice(`Moodboard “${data.name}” criado.`);
    } catch (createError) {
      showError(createError, "Não foi possível criar o moodboard.");
    }
  }

  async function updateMoodboard(id: string, field: "name" | "description", value: string) {
    setError("");
    try {
      const update = field === "name" ? { name: value } : { description: value };
      const { data, error: updateError } = await createClient()
        .from("brand_moodboards")
        .update(update)
        .eq("id", id)
        .select()
        .single();
      if (updateError) throw updateError;
      setMoodboards((current) => current.map((board) => board.id === id ? data : board));
    } catch (updateError) {
      showError(updateError, "Não foi possível atualizar o moodboard.");
    }
  }

  async function addReferenceToMoodboard(moodboardId: string, assetId: string) {
    if (!assetId) return;
    setError("");
    try {
      const { data, error: insertError } = await createClient()
        .from("brand_moodboard_items")
        .insert({ moodboard_id: moodboardId, asset_id: assetId })
        .select()
        .single();
      if (insertError) throw insertError;
      setMoodboardItems((current) => [...current, data]);
    } catch (insertError) {
      showError(insertError, "Não foi possível adicionar a referência ao moodboard.");
    }
  }

  async function removeMoodboardItem(item: MoodboardItem) {
    setError("");
    try {
      const { error: deleteError } = await createClient()
        .from("brand_moodboard_items")
        .delete()
        .eq("moodboard_id", item.moodboard_id)
        .eq("asset_id", item.asset_id);
      if (deleteError) throw deleteError;
      setMoodboardItems((current) => current.filter((row) => row.moodboard_id !== item.moodboard_id || row.asset_id !== item.asset_id));
    } catch (deleteError) {
      showError(deleteError, "Não foi possível remover a referência do moodboard.");
    }
  }

  async function removeMoodboard(board: Moodboard) {
    if (!window.confirm(`Excluir o moodboard "${board.name}"?`)) return;
    setError("");
    try {
      const { error: deleteError } = await createClient().from("brand_moodboards").delete().eq("id", board.id);
      if (deleteError) throw deleteError;
      setMoodboards((current) => current.filter((item) => item.id !== board.id));
      setMoodboardItems((current) => current.filter((item) => item.moodboard_id !== board.id));
    } catch (deleteError) {
      showError(deleteError, "Não foi possível excluir o moodboard.");
    }
  }

  const currentCategory = categoryBySection[active];
  const visibleAssets = currentCategory ? assets.filter((asset) => asset.category === currentCategory) : [];

  return (
    <div className="mx-auto max-w-[1450px] px-5 py-9 sm:px-9 sm:py-12">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-3 text-[9px] font-bold tracking-[0.25em] text-[#d52b27]">INTELIGÊNCIA DA MARCA / 03</p>
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">Central da marca</h1>
          <p className="mt-3 max-w-xl text-[12px] leading-6 text-[#777]">A fonte de referência para identidade, materiais e direção criativa da UNRUSH.</p>
        </div>
        <button onClick={saveProfile} disabled={!loaded || pending} className="flex h-11 items-center justify-center gap-2 bg-white px-5 text-[10px] font-bold tracking-wider text-black disabled:opacity-50">
          <Check size={16} /> {pending ? "SALVANDO…" : "SALVAR DNA E DIRETRIZES"}
        </button>
      </div>

      <div className="mt-10 flex gap-1 overflow-x-auto border-b border-white/[0.07]" role="tablist" aria-label="Seções da Central da marca">
        {sections.map((section) => (
          <button key={section.id} role="tab" aria-selected={active === section.id} onClick={() => setActive(section.id)} className={`flex shrink-0 items-center gap-3 border-b-2 px-4 pb-4 text-[10px] transition ${active === section.id ? "border-[#d52b27] text-white" : "border-transparent text-[#777] hover:text-white"}`}>
            <span className="font-mono text-[9px] text-[#d52b27]">{section.number}</span>{section.label}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mt-5 border border-[#d52b27]/30 bg-[#d52b27]/[0.05] p-3 text-[11px] text-[#e36b67]">{error}</p>}
      {notice && <p role="status" className="mt-5 border border-white/10 p-3 text-[11px] text-[#aaa]">{notice}</p>}

      {!loaded ? <div className="mt-8 border border-white/[0.07] bg-[#111] p-8 text-[11px] text-[#777]">Carregando os dados da marca…</div> : loadFailed ? (
        <div className="mt-8 border border-[#d52b27]/30 bg-[#111] p-8 text-[11px] leading-5 text-[#e36b67]">Os dados da marca não foram carregados. O formulário foi bloqueado para evitar sobrescrever conteúdo com valores vazios. Corrija a conexão e recarregue.</div>
      ) : (
        <section className="mt-8 border border-white/[0.07] bg-[#111]">
          {active === "dna" && (
            <div className="p-5 sm:p-7">
              <SectionHeading number="01" title="DNA da marca" description="Registre os fundamentos que definem a UNRUSH e orientam os próximos trabalhos criativos." />
              <div className="mt-8 grid gap-5 md:grid-cols-2">
                {brandFields.map(({ key, label, placeholder }) => (
                  <label key={key} className="text-[9px] font-bold tracking-[0.16em] text-[#888]">
                    {label.toUpperCase()}
                    <textarea value={profile[key]} onChange={(event) => setProfile((current) => ({ ...current, [key]: event.target.value }))} className="mt-2 min-h-28 w-full resize-y border border-white/10 bg-[#0c0c0c] p-4 text-[12px] leading-6 text-white outline-none focus:border-[#d52b27]" placeholder={placeholder} />
                  </label>
                ))}
              </div>
            </div>
          )}

          {active === "logos" && (
            <AssetSection
              number="02"
              title="Logotipos e símbolos"
              description="Catalogue arquivos, aplicações e versões oficiais do logotipo e do monograma."
              category="Logotipos"
              assets={visibleAssets}
              pending={pending}
              onAdd={() => addAsset("Logotipos")}
              onUpload={(event) => uploadFiles(event, "Logotipos")}
              onUpdate={updateAsset}
              onDelete={removeAsset}
              empty="Nenhum logotipo cadastrado. Crie um registro ou envie um arquivo."
            />
          )}

          {active === "typography" && (
            <div className="p-5 sm:p-7">
              <SectionHeading number="03" title="Tipografia" description="Organize famílias, arquivos de fonte, classificações e aplicações recomendadas." />
              <div className="mt-6 flex flex-wrap gap-3">
                <button onClick={() => addAsset("Fontes")} className="flex h-10 items-center gap-2 border border-white/10 px-4 text-[10px] text-white hover:border-[#d52b27]"><Plus size={15} /> ADICIONAR FAMÍLIA</button>
                <button onClick={seedKnownTypefaces} className="flex h-10 items-center gap-2 border border-white/10 px-4 text-[10px] text-[#aaa] hover:border-[#d52b27]">CADASTRAR FONTES CONHECIDAS</button>
                <FileUpload label="ENVIAR ARQUIVOS DE FONTE" accept=".woff,.woff2,.ttf,.otf" disabled={pending} onChange={(event) => uploadFiles(event, "Fontes")} />
              </div>
              <AssetGrid assets={visibleAssets} category="Fontes" onUpdate={updateAsset} onDelete={removeAsset} empty="Nenhuma família tipográfica cadastrada." />
            </div>
          )}

          {active === "colors" && (
            <div className="p-5 sm:p-7">
              <SectionHeading number="04" title="Sistema de cores" description="Registre especificações digitais e de produção. O vermelho listado como referência provisória não é confirmado como especificação oficial." />
              <button onClick={addColor} className="mt-6 flex h-10 items-center gap-2 border border-white/10 px-4 text-[10px] text-white hover:border-[#d52b27]"><Plus size={15} /> ADICIONAR COR</button>
              {colors.length === 0 ? <EmptyState text="Nenhuma cor cadastrada. Adicione a paleta oficial quando as especificações forem confirmadas." /> : (
                <div className="mt-6 grid gap-px border border-white/[0.07] bg-white/[0.07] md:grid-cols-2">
                  {colors.map((color) => (
                    <article key={color.id} className="bg-[#111] p-4">
                      <div className="relative mb-4 flex h-20 items-end border border-white/10 p-2" style={{ backgroundColor: /^#[\da-fA-F]{6}$/.test(color.hex) ? color.hex : "#242424" }}>
                        <span className="bg-black/70 px-2 py-1 font-mono text-[10px] text-white">{color.hex}</span>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <ColorField label="NOME" value={color.name} onChange={(value) => editColor(color.id, "name", value)} />
                        <ColorField label="HEX" value={color.hex} onChange={(value) => editColor(color.id, "hex", value)} />
                        <ColorField label="RGB" value={color.rgb} onChange={(value) => editColor(color.id, "rgb", value)} />
                        <ColorField label="CMYK" value={color.cmyk} onChange={(value) => editColor(color.id, "cmyk", value)} />
                        <ColorField label="CATEGORIA" value={color.category} onChange={(value) => editColor(color.id, "category", value)} />
                        <ColorField label="APLICAÇÃO RECOMENDADA" value={color.recommended_application} onChange={(value) => editColor(color.id, "recommended_application", value)} />
                      </div>
                      <div className="mt-4 flex justify-between">
                        <button onClick={() => void saveColor(color)} className="text-[9px] font-bold tracking-wider text-white">SALVAR COR</button>
                        <button onClick={() => void removeColor(color)} className="flex items-center gap-2 text-[9px] text-[#666] hover:text-[#d52b27]"><Trash size={13} /> REMOVER</button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {active === "references" && (
            <div className="p-5 sm:p-7">
              <SectionHeading number="05" title="Referências visuais" description="Registre a origem, o motivo e as tags de referências e reúna-as em moodboards." />
              <div className="mt-6 flex gap-2 border-b border-white/[0.07]">
                <button onClick={() => setReferenceView("references")} className={`border-b-2 px-3 pb-3 text-[10px] ${referenceView === "references" ? "border-[#d52b27] text-white" : "border-transparent text-[#777]"}`}>REFERÊNCIAS</button>
                <button onClick={() => setReferenceView("moodboards")} className={`border-b-2 px-3 pb-3 text-[10px] ${referenceView === "moodboards" ? "border-[#d52b27] text-white" : "border-transparent text-[#777]"}`}>MOODBOARDS ({moodboards.length})</button>
              </div>
              {referenceView === "references" ? (
                <>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button onClick={() => addAsset("Referências")} className="flex h-10 items-center gap-2 border border-white/10 px-4 text-[10px] text-white hover:border-[#d52b27]"><Plus size={15} /> ADICIONAR REGISTRO</button>
                    <FileUpload label={pending ? "ENVIANDO…" : "ENVIAR REFERÊNCIAS"} accept="image/*,.pdf" disabled={pending} onChange={(event) => uploadFiles(event, "Referências")} />
                  </div>
                  <AssetGrid assets={visibleAssets} category="Referências" onUpdate={updateAsset} onDelete={removeAsset} empty="Nenhuma referência cadastrada. Crie um registro ou envie uma imagem." />
                </>
              ) : (
                <div className="mt-6">
                  <form onSubmit={createMoodboard} className="flex flex-col gap-3 sm:flex-row">
                    <label className="sr-only" htmlFor="moodboard-name">Nome do moodboard</label>
                    <input id="moodboard-name" value={newMoodboardName} onChange={(event) => setNewMoodboardName(event.target.value)} required placeholder="Nome do moodboard" className="h-10 min-w-0 flex-1 border border-white/10 bg-[#0c0c0c] px-3 text-[11px] text-white outline-none focus:border-[#d52b27]" />
                    <button type="submit" className="flex h-10 items-center justify-center gap-2 bg-white px-4 text-[10px] font-bold text-black"><Plus size={15} /> CRIAR MOODBOARD</button>
                  </form>
                  {moodboards.length === 0 ? <EmptyState text="Ainda não há moodboards. Crie um para reunir referências visuais." /> : (
                    <div className="mt-6 grid gap-px border border-white/[0.07] bg-white/[0.07] xl:grid-cols-2">
                      {moodboards.map((board) => {
                        const boardItems = moodboardItems.filter((item) => item.moodboard_id === board.id);
                        const boardAssets = boardItems
                          .map((item) => assets.find((asset) => asset.id === item.asset_id))
                          .filter((asset): asset is Asset => Boolean(asset));
                        const availableAssets = visibleAssets.filter((asset) => !boardItems.some((item) => item.asset_id === asset.id));
                        return (
                          <article key={board.id} className="bg-[#111] p-5">
                            <div className="flex items-start gap-3">
                              <label className="min-w-0 flex-1 text-[8px] font-bold tracking-widest text-[#666]">NOME DO MOODBOARD
                                <input defaultValue={board.name} onBlur={(event) => { if (event.target.value.trim() && event.target.value !== board.name) void updateMoodboard(board.id, "name", event.target.value.trim()); }} className="mt-1 w-full border-b border-white/10 bg-transparent pb-2 text-sm font-bold text-white outline-none focus:border-[#d52b27]" />
                              </label>
                              <button aria-label={`Excluir moodboard ${board.name}`} onClick={() => void removeMoodboard(board)} className="mt-5 text-[#666] hover:text-[#d52b27]"><Trash size={15} /></button>
                            </div>
                            <label className="mt-4 block text-[8px] font-bold tracking-widest text-[#666]">DESCRIÇÃO
                              <textarea defaultValue={board.description} onBlur={(event) => { if (event.target.value !== board.description) void updateMoodboard(board.id, "description", event.target.value); }} className="mt-1 min-h-16 w-full resize-y border border-white/[0.07] bg-[#0c0c0c] p-3 text-[11px] text-[#aaa] outline-none focus:border-[#d52b27]" />
                            </label>
                            <label className="mt-4 block text-[8px] font-bold tracking-widest text-[#666]">ADICIONAR REFERÊNCIA
                              <select value="" onChange={(event) => void addReferenceToMoodboard(board.id, event.target.value)} className="mt-1 h-10 w-full border border-white/[0.07] bg-[#0c0c0c] px-3 text-[11px] text-white" disabled={availableAssets.length === 0}>
                                <option value="">{availableAssets.length ? "Selecione uma referência..." : "Cadastre referências primeiro"}</option>
                                {availableAssets.map((asset) => <option key={asset.id} value={asset.id}>{asset.name}</option>)}
                              </select>
                            </label>
                            {boardAssets.length === 0 ? <p className="mt-5 text-[10px] text-[#666]">Este moodboard ainda não tem referências.</p> : (
                              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                                {boardItems.map((item) => {
                                  const asset = assets.find((row) => row.id === item.asset_id);
                                  if (!asset) return null;
                                  return (
                                    <div key={`${item.moodboard_id}-${item.asset_id}`} className="relative border border-white/[0.07] bg-[#0c0c0c] p-2">
                                      {asset.signedUrl && asset.content_type?.startsWith("image/") ? <Image src={asset.signedUrl} alt={asset.name} width={240} height={160} unoptimized className="h-24 w-full object-contain" /> : <div className="flex h-24 items-center justify-center text-[#666]"><ImageSquare size={20} /></div>}
                                      <p className="mt-2 truncate text-[9px] text-white" title={asset.name}>{asset.name}</p>
                                      <button aria-label={`Remover ${asset.name} do moodboard ${board.name}`} onClick={() => void removeMoodboardItem(item)} className="mt-2 text-[8px] text-[#777] hover:text-[#d52b27]">REMOVER</button>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {active === "guidelines" && (
            <div className="p-5 sm:p-7">
              <SectionHeading number="06" title="Diretrizes criativas" description="Documente as regras que orientam a direção de arte e futuras integrações criativas." />
              <label className="mt-8 block text-[9px] font-bold tracking-[0.16em] text-[#888]">MANUAL DE DIREÇÃO DE ARTE
                <textarea value={profile.creative_guidelines} onChange={(event) => setProfile((current) => ({ ...current, creative_guidelines: event.target.value }))} className="mt-3 min-h-[420px] w-full resize-y border border-white/10 bg-[#0c0c0c] p-5 text-[12px] leading-7 text-white outline-none focus:border-[#d52b27]" placeholder={"Descreva as diretrizes da UNRUSH.\n\n• Hierarquia e composição\n• Tratamento fotográfico\n• Uso de tipografia e texturas\n• Elementos que devem ser evitados\n• Exemplos positivos e negativos"} />
              </label>
              <button onClick={saveProfile} disabled={pending} className="mt-4 h-10 bg-white px-4 text-[10px] font-bold text-black disabled:opacity-50">{pending ? "SALVANDO…" : "SALVAR DIRETRIZES"}</button>
            </div>
          )}
        </section>
      )}
      <p className="mt-5 text-[10px] leading-5 text-[#555]">Textos, especificações e arquivos são associados à conta autenticada e sincronizados pelo Supabase.</p>
    </div>
  );
}

function SectionHeading({ number, title, description }: { number: string; title: string; description: string }) {
  return <div className="flex gap-5 border-b border-white/[0.07] pb-6"><span className="font-mono text-[10px] text-[#d52b27]">{number}</span><div><h2 className="text-xl font-bold text-white">{title}</h2><p className="mt-2 max-w-xl text-[11px] leading-5 text-[#777]">{description}</p></div></div>;
}

function AssetSection(props: {
  number: string;
  title: string;
  description: string;
  category: AssetCategory;
  assets: Asset[];
  pending: boolean;
  onAdd: () => void;
  onUpload: (event: ChangeEvent<HTMLInputElement>) => void;
  onUpdate: (id: string, field: EditableAssetField, value: string | boolean | string[]) => Promise<void>;
  onDelete: (asset: Asset) => Promise<void>;
  empty: string;
}) {
  return (
    <div className="p-5 sm:p-7">
      <SectionHeading number={props.number} title={props.title} description={props.description} />
      <div className="mt-6 flex flex-wrap gap-3">
        <button onClick={props.onAdd} className="flex h-10 items-center gap-2 border border-white/10 px-4 text-[10px] text-white hover:border-[#d52b27]"><Plus size={15} /> ADICIONAR REGISTRO</button>
        <FileUpload label={props.pending ? "ENVIANDO…" : "ENVIAR ARQUIVO"} accept={props.category === "Logotipos" ? "image/*,.svg,.pdf" : "image/*,.pdf"} disabled={props.pending} onChange={props.onUpload} />
      </div>
      <AssetGrid assets={props.assets} category={props.category} onUpdate={props.onUpdate} onDelete={props.onDelete} empty={props.empty} />
    </div>
  );
}

function FileUpload({ label, accept, disabled, onChange }: { label: string; accept: string; disabled: boolean; onChange: (event: ChangeEvent<HTMLInputElement>) => void }) {
  return <label className={`flex h-10 cursor-pointer items-center gap-2 border border-white/10 px-4 text-[10px] text-[#aaa] hover:border-[#d52b27] ${disabled ? "pointer-events-none opacity-50" : ""}`}><FileArrowUp size={15} /> {label}<input type="file" multiple accept={accept} className="sr-only" disabled={disabled} onChange={onChange} /></label>;
}

function AssetGrid({ assets, category, onUpdate, onDelete, empty }: {
  assets: Asset[];
  category: AssetCategory;
  onUpdate: (id: string, field: EditableAssetField, value: string | boolean | string[]) => Promise<void>;
  onDelete: (asset: Asset) => Promise<void>;
  empty: string;
}) {
  if (!assets.length) return <EmptyState text={empty} />;
  const icon = category === "Fontes" ? <TextT size={22} /> : <ImageSquare size={22} />;
  return (
    <div className="mt-6 grid gap-px border border-white/[0.07] bg-white/[0.07] md:grid-cols-2">
      {assets.map((asset) => (
        <article key={asset.id} className="bg-[#111] p-4">
          <div className="mb-4 flex h-24 items-center justify-center overflow-hidden border border-white/[0.07] bg-[#0c0c0c] text-[#777]">
            {asset.signedUrl && asset.content_type?.startsWith("image/") ? <Image src={asset.signedUrl} alt={asset.name} width={600} height={300} unoptimized className="h-full w-full object-contain" /> : icon}
          </div>
          <label className="block text-[8px] font-bold tracking-widest text-[#666]">NOME
            <input aria-label="Nome do asset" defaultValue={asset.name} onBlur={(event) => { if (event.target.value !== asset.name) void onUpdate(asset.id, "name", event.target.value); }} className="mt-1 w-full border-b border-white/10 bg-transparent pb-2 text-[12px] font-bold text-white outline-none focus:border-[#d52b27]" />
          </label>
          <label className="mt-3 block text-[8px] font-bold tracking-widest text-[#666]">{category === "Referências" ? "MOTIVO / DESCRIÇÃO" : "APLICAÇÃO / CLASSIFICAÇÃO"}
            <textarea aria-label="Descrição e aplicação" defaultValue={asset.detail} onBlur={(event) => { if (event.target.value !== asset.detail) void onUpdate(asset.id, "detail", event.target.value); }} className="mt-1 min-h-16 w-full resize-y border border-white/[0.07] bg-[#0c0c0c] p-3 text-[11px] text-[#aaa] outline-none focus:border-[#d52b27]" />
          </label>
          {category === "Referências" && (
            <>
              <label className="mt-3 block text-[8px] font-bold tracking-widest text-[#666]">ORIGEM
                <input defaultValue={asset.source} onBlur={(event) => { if (event.target.value !== asset.source) void onUpdate(asset.id, "source", event.target.value); }} placeholder="Fonte da referência" className="mt-1 h-9 w-full border border-white/[0.07] bg-[#0c0c0c] px-3 text-[11px] text-white outline-none focus:border-[#d52b27]" />
              </label>
              <label className="mt-3 block text-[8px] font-bold tracking-widest text-[#666]">TAGS (SEPARADAS POR VÍRGULA)
                <input defaultValue={asset.tags.join(", ")} onBlur={(event) => { const tags = event.target.value.split(",").map((tag) => tag.trim()).filter(Boolean); if (tags.join(",") !== asset.tags.join(",")) void onUpdate(asset.id, "tags", tags); }} placeholder="JDM, editorial, pit lane…" className="mt-1 h-9 w-full border border-white/[0.07] bg-[#0c0c0c] px-3 text-[11px] text-white outline-none focus:border-[#d52b27]" />
              </label>
            </>
          )}
          {category === "Logotipos" && <label className="mt-3 flex items-center gap-2 text-[10px] text-[#aaa]"><input type="checkbox" checked={asset.official} onChange={(event) => void onUpdate(asset.id, "official", event.target.checked)} /> Versão oficial</label>}
          <div className="mt-4 flex items-center justify-between">
            {asset.file_path ? <a href={asset.signedUrl ?? "#"} target="_blank" rel="noreferrer" className="text-[9px] text-[#aaa] underline underline-offset-4">ABRIR ARQUIVO</a> : <span className="text-[9px] text-[#555]">SEM ARQUIVO VINCULADO</span>}
            <button onClick={() => void onDelete(asset)} className="flex items-center gap-2 text-[9px] text-[#666] hover:text-[#d52b27]"><Trash size={13} /> REMOVER</button>
          </div>
        </article>
      ))}
    </div>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className="block text-[8px] font-bold tracking-widest text-[#666]">{label}<input value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 h-9 w-full border border-white/[0.07] bg-[#0c0c0c] px-3 text-[11px] text-white outline-none focus:border-[#d52b27]" /></label>;
}

function EmptyState({ text }: { text: string }) {
  return <div className="mt-6 flex min-h-48 items-center justify-center border border-dashed border-white/[0.12] px-6 text-center"><p className="max-w-md text-[11px] leading-5 text-[#666]">{text}</p></div>;
}
