"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { FileArrowUp, Plus, Trash, Check, Palette, Type, ImageSquare } from "@phosphor-icons/react";
import { useLocalStorage } from "@/lib/use-local-storage";

const sections = [
  { id: "dna", number: "01", label: "DNA da marca" },
  { id: "logos", number: "02", label: "Logotipos e símbolos" },
  { id: "typography", number: "03", label: "Tipografia" },
  { id: "colors", number: "04", label: "Sistema de cores" },
  { id: "references", number: "05", label: "Referências visuais" },
  { id: "guidelines", number: "06", label: "Diretrizes criativas" },
] as const;

type SectionId = (typeof sections)[number]["id"];
type MetadataItem = { id: string; name: string; detail: string };

const emptyDna = {
  manifesto: "", history: "", positioning: "", personality: "", audience: "",
  values: "", tone: "", signatures: "",
};

export default function BrandCenterPage() {
  const [active, setActive] = useState<SectionId>("dna");
  const [dna, setDna, dnaLoaded] = useLocalStorage("unrush.brand.dna", emptyDna);
  const [logos, setLogos, logosLoaded] = useLocalStorage<MetadataItem[]>("unrush.brand.logos", []);
  const [fonts, setFonts, fontsLoaded] = useLocalStorage<MetadataItem[]>("unrush.brand.fonts", [
    { id: "font-brigends", name: "Brigends", detail: "Família tipográfica utilizada pela marca. Defina aqui os pesos e aplicações oficiais." },
    { id: "font-helvena", name: "Helvena", detail: "Registrar versões Black e Regular e suas aplicações." },
    { id: "font-rushic", name: "Rushic", detail: "Tipografia de apoio com linguagem esportiva." },
    { id: "font-frintake", name: "Frintake", detail: "Lettering de apoio. Confirmar arquivo e licença antes de utilizar." },
  ]);
  const [colors, setColors, colorsLoaded] = useLocalStorage<MetadataItem[]>("unrush.brand.colors", [
    { id: "color-red", name: "Vermelho de interface", detail: "#D52B27 — referência provisória utilizada no Studio; confirmar como cor oficial da marca." },
    { id: "color-black", name: "Preto", detail: "Cadastrar especificações oficiais HEX, RGB e CMYK." },
    { id: "color-white", name: "Branco", detail: "Cadastrar especificações oficiais HEX, RGB e CMYK." },
  ]);
  const [references, setReferences, referencesLoaded] = useLocalStorage<MetadataItem[]>("unrush.brand.references", []);
  const [guidelines, setGuidelines, guidelinesLoaded] = useLocalStorage("unrush.brand.guidelines", "");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const section = new URLSearchParams(window.location.search).get("section");
    if (sections.some((item) => item.id === section)) setActive(section as SectionId);
  }, []);

  const allLoaded = dnaLoaded && logosLoaded && fontsLoaded && colorsLoaded && referencesLoaded && guidelinesLoaded;

  function addItem(setter: (updater: (current: MetadataItem[]) => MetadataItem[]) => void, name = "Novo item", detail = "") {
    setter((current) => [{ id: crypto.randomUUID(), name, detail }, ...current]);
  }

  function updateItem(
    setter: (updater: (current: MetadataItem[]) => MetadataItem[]) => void,
    id: string,
    field: "name" | "detail",
    value: string,
  ) {
    setter((current) => current.map((item) => item.id === id ? { ...item, [field]: value } : item));
  }

  function registerFiles(event: ChangeEvent<HTMLInputElement>, setter: (updater: (current: MetadataItem[]) => MetadataItem[]) => void) {
    const selected = Array.from(event.target.files ?? []);
    if (!selected.length) return;
    setter((current) => [
      ...selected.map((file) => ({
        id: crypto.randomUUID(),
        name: file.name,
        detail: `Arquivo selecionado: ${file.type || "tipo não identificado"} · ${(file.size / 1024).toFixed(1)} KB. O conteúdo do arquivo ainda não foi enviado nem armazenado.`,
      })),
      ...current,
    ]);
    event.target.value = "";
  }

  function showSaved() {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  return (
    <div className="mx-auto max-w-[1450px] px-5 py-9 sm:px-9 sm:py-12">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-3 text-[9px] font-bold tracking-[0.25em] text-[#d52b27]">INTELIGÊNCIA DA MARCA / 03</p>
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">Central da marca</h1>
          <p className="mt-3 max-w-xl text-[12px] leading-6 text-[#777]">A fonte de referência para a identidade, os materiais e a direção criativa da UNRUSH.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-[#666]">Salvamento automático no navegador</span>
          <span className="flex h-9 items-center gap-2 border border-white/10 px-3 text-[9px] text-[#aaa]"><Check size={14} className="text-[#d52b27]" /> {saved ? "ATUALIZADO" : allLoaded ? "SINCRONIZADO LOCALMENTE" : "CARREGANDO"}</span>
        </div>
      </div>

      <div className="mt-10 flex gap-1 overflow-x-auto border-b border-white/[0.07]" role="tablist" aria-label="Seções da central da marca">
        {sections.map((section) => (
          <button key={section.id} role="tab" aria-selected={active === section.id} onClick={() => setActive(section.id)} className={`flex shrink-0 items-center gap-3 border-b-2 px-4 pb-4 text-[10px] transition ${active === section.id ? "border-[#d52b27] text-white" : "border-transparent text-[#777] hover:text-white"}`}>
            <span className="font-mono text-[9px] text-[#d52b27]">{section.number}</span>{section.label}
          </button>
        ))}
      </div>

      {!allLoaded ? <div className="mt-8 border border-white/[0.07] bg-[#111] p-8 text-[11px] text-[#777]">Carregando os dados da marca…</div> : (
        <section className="mt-8 border border-white/[0.07] bg-[#111]">
          {active === "dna" && (
            <div className="p-5 sm:p-7">
              <SectionHeading number="01" title="DNA da marca" description="Registre os fundamentos que definem a UNRUSH e orientam os próximos trabalhos criativos." />
              <div className="mt-8 grid gap-5 md:grid-cols-2">
                {[
                  ["manifesto", "Manifesto", "O que a UNRUSH acredita e defende?"],
                  ["history", "História da marca", "Origem, evolução e marcos importantes."],
                  ["positioning", "Posicionamento", "Como a marca se apresenta no mercado."],
                  ["personality", "Personalidade", "Atributos, atitude e comportamento."],
                  ["audience", "Público", "Para quem a marca cria."],
                  ["values", "Valores", "Princípios que orientam decisões."],
                  ["tone", "Tom de comunicação", "Vocabulário, linguagem e atitude."],
                  ["signatures", "Assinaturas institucionais", "Slogans e expressões oficiais."],
                ].map(([key, label, placeholder]) => (
                  <label key={key} className="text-[9px] font-bold tracking-[0.16em] text-[#888]">
                    {label.toUpperCase()}
                    <textarea value={dna[key as keyof typeof dna]} onChange={(event) => { setDna((current) => ({ ...current, [key]: event.target.value })); showSaved(); }} className="mt-2 min-h-28 w-full resize-y border border-white/10 bg-[#0c0c0c] p-4 text-[12px] leading-6 text-white outline-none focus:border-[#d52b27]" placeholder={placeholder} />
                  </label>
                ))}
              </div>
            </div>
          )}

          {active === "logos" && (
            <div className="p-5 sm:p-7">
              <SectionHeading number="02" title="Logotipos e símbolos" description="Catalogue os logotipos oficiais, o monograma UN e suas aplicações aprovadas." />
              <UploadToolbar label="SELECIONAR LOGOTIPOS E SÍMBOLOS" accept="image/*,.svg,.pdf" onChange={(event) => registerFiles(event, setLogos)} />
              <MetadataGrid items={logos} setter={setLogos} update={updateItem} empty="Nenhum logotipo cadastrado. Selecione os arquivos para registrar seus nomes e especificações." />
            </div>
          )}

          {active === "typography" && (
            <div className="p-5 sm:p-7">
              <SectionHeading number="03" title="Tipografia" description="Organize as famílias tipográficas e documente suas aplicações recomendadas." />
              <div className="mt-6 flex flex-wrap gap-3">
                <button onClick={() => addItem(setFonts)} className="flex h-10 items-center gap-2 border border-white/10 px-4 text-[10px] text-white hover:border-[#d52b27]"><Plus size={15} /> ADICIONAR FAMÍLIA</button>
                <label className="flex h-10 cursor-pointer items-center gap-2 border border-white/10 px-4 text-[10px] text-[#aaa] hover:border-[#d52b27]"><FileArrowUp size={15} /> SELECIONAR ARQUIVOS DE FONTE<input type="file" multiple accept=".woff,.woff2,.otf,.ttf" className="sr-only" onChange={(event) => registerFiles(event, setFonts)} /></label>
              </div>
              <MetadataGrid items={fonts} setter={setFonts} update={updateItem} empty="Nenhuma família tipográfica cadastrada." icon="type" />
            </div>
          )}

          {active === "colors" && (
            <div className="p-5 sm:p-7">
              <SectionHeading number="04" title="Sistema de cores" description="Registre cores e suas especificações para uso digital e produção gráfica. Confirme os valores oficiais antes de fechar arquivos." />
              <button onClick={() => addItem(setColors, "Nova cor", "#000000")} className="mt-6 flex h-10 items-center gap-2 border border-white/10 px-4 text-[10px] text-white hover:border-[#d52b27]"><Plus size={15} /> ADICIONAR COR</button>
              <MetadataGrid items={colors} setter={setColors} update={updateItem} empty="Nenhuma cor cadastrada." swatch />
            </div>
          )}

          {active === "references" && (
            <div className="p-5 sm:p-7">
              <SectionHeading number="05" title="Referências visuais" description="Reúna referências, registre suas origens e explique o que deve ser aproveitado em cada uma." />
              <UploadToolbar label="SELECIONAR REFERÊNCIAS VISUAIS" accept="image/*,.pdf" onChange={(event) => registerFiles(event, setReferences)} />
              <MetadataGrid items={references} setter={setReferences} update={updateItem} empty="Nenhuma referência cadastrada." icon="image" />
            </div>
          )}

          {active === "guidelines" && (
            <div className="p-5 sm:p-7">
              <SectionHeading number="06" title="Diretrizes criativas" description="Documente as regras que devem orientar a direção de arte e, futuramente, o contexto enviado aos modelos de geração de imagens." />
              <label className="mt-8 block text-[9px] font-bold tracking-[0.16em] text-[#888]">MANUAL DE DIREÇÃO DE ARTE
                <textarea value={guidelines} onChange={(event) => { setGuidelines(event.target.value); showSaved(); }} className="mt-3 min-h-[420px] w-full resize-y border border-white/10 bg-[#0c0c0c] p-5 text-[12px] leading-7 text-white outline-none focus:border-[#d52b27]" placeholder={"Descreva aqui as diretrizes da UNRUSH.\n\n• Hierarquia e composição\n• Tratamento fotográfico\n• Uso de tipografia\n• Uso de texturas\n• Elementos que devem ser evitados\n• Exemplos aprovados e reprovados"} />
              </label>
            </div>
          )}
        </section>
      )}
      <p className="mt-5 text-[10px] leading-5 text-[#555]">Os textos e cadastros desta versão ficam no armazenamento local deste navegador. Os arquivos selecionados não são enviados nem armazenados; a integração com armazenamento em nuvem ainda não foi configurada.</p>
    </div>
  );
}

function SectionHeading({ number, title, description }: { number: string; title: string; description: string }) {
  return <div className="flex gap-5 border-b border-white/[0.07] pb-6"><span className="font-mono text-[10px] text-[#d52b27]">{number}</span><div><h2 className="text-xl font-bold text-white">{title}</h2><p className="mt-2 max-w-xl text-[11px] leading-5 text-[#777]">{description}</p></div></div>;
}

function UploadToolbar({ label, accept, onChange }: { label: string; accept: string; onChange: (event: ChangeEvent<HTMLInputElement>) => void }) {
  return <label className="mt-6 flex min-h-11 cursor-pointer items-center justify-center gap-3 border border-dashed border-white/[0.14] px-5 py-3 text-center text-[10px] font-bold tracking-wider text-[#aaa] hover:border-[#d52b27] hover:text-white"><FileArrowUp size={17} /> {label}<input type="file" multiple accept={accept} className="sr-only" onChange={onChange} /></label>;
}

function MetadataGrid({ items, setter, update, empty, swatch = false, icon }: {
  items: MetadataItem[];
  setter: (updater: (current: MetadataItem[]) => MetadataItem[]) => void;
  update: (setter: (updater: (current: MetadataItem[]) => MetadataItem[]) => void, id: string, field: "name" | "detail", value: string) => void;
  empty: string;
  swatch?: boolean;
  icon?: "type" | "image";
}) {
  if (!items.length) return <div className="mt-6 flex min-h-48 items-center justify-center border border-dashed border-white/[0.12] px-6 text-center"><p className="max-w-md text-[11px] leading-5 text-[#666]">{empty}</p></div>;
  return (
    <div className="mt-6 grid gap-px border border-white/[0.07] bg-white/[0.07] md:grid-cols-2">
      {items.map((item) => {
        const hex = item.detail.match(/#[0-9a-fA-F]{6}/)?.[0];
        const PreviewIcon = icon === "type" ? Type : ImageSquare;
        return (
          <article key={item.id} className="bg-[#111] p-4">
            {swatch ? <div className="mb-4 flex h-20 items-end border border-white/10 p-2" style={{ backgroundColor: hex || "#242424" }}><span className="bg-black/60 px-2 py-1 font-mono text-[10px] text-white">{hex || "HEX não definido"}</span></div> : icon ? <div className="mb-4 flex h-14 items-center border border-white/[0.07] bg-[#0c0c0c] px-4 text-[#777]"><PreviewIcon size={22} /></div> : null}
            <input aria-label="Nome do item" value={item.name} onChange={(event) => update(setter, item.id, "name", event.target.value)} className="w-full border-b border-white/10 bg-transparent pb-2 text-[12px] font-bold text-white outline-none focus:border-[#d52b27]" />
            <textarea aria-label="Detalhes do item" value={item.detail} onChange={(event) => update(setter, item.id, "detail", event.target.value)} placeholder={swatch ? "HEX, RGB, CMYK e aplicação recomendada…" : "Especificações, origem ou aplicação…"} className="mt-3 min-h-20 w-full resize-y border border-white/[0.07] bg-[#0c0c0c] p-3 text-[11px] text-[#aaa] outline-none focus:border-[#d52b27]" />
            <button onClick={() => setter((current) => current.filter((row) => row.id !== item.id))} className="mt-3 flex items-center gap-2 text-[9px] text-[#666] hover:text-[#d52b27]"><Trash size={13} /> REMOVER</button>
          </article>
        );
      })}
    </div>
  );
}
