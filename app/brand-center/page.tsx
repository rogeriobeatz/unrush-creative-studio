"use client";

import { useState } from "react";
import { FileArrowUp, Plus, Trash, Check } from "@phosphor-icons/react";
import { useLocalStorage } from "@/lib/use-local-storage";

const sections = [
  { id: "dna", number: "01", label: "Brand DNA" },
  { id: "logos", number: "02", label: "Logos & Symbols" },
  { id: "typography", number: "03", label: "Typography" },
  { id: "colors", number: "04", label: "Color System" },
  { id: "references", number: "05", label: "Visual References" },
  { id: "guidelines", number: "06", label: "Creative Guidelines" },
];

type MetadataItem = { id: string; name: string; detail: string };

export default function BrandCenterPage() {
  const [active, setActive] = useState("dna");
  const [dna, setDna, dnaLoaded] = useLocalStorage("unrush.brand.dna", {
    manifesto: "", history: "", positioning: "", personality: "", audience: "",
    values: "", tone: "", signatures: "",
  });
  const [logos, setLogos] = useLocalStorage<MetadataItem[]>("unrush.brand.logos", []);
  const [fonts, setFonts] = useLocalStorage<MetadataItem[]>("unrush.brand.fonts", []);
  const [colors, setColors] = useLocalStorage<MetadataItem[]>("unrush.brand.colors", []);
  const [references, setReferences] = useLocalStorage<MetadataItem[]>("unrush.brand.references", []);
  const [guidelines, setGuidelines] = useLocalStorage("unrush.brand.guidelines", "");
  const [saved, setSaved] = useState(false);

  function save() {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  function addTextItem(
    setter: (updater: (current: MetadataItem[]) => MetadataItem[]) => void,
  ) {
    setter((current) => [...current, { id: crypto.randomUUID(), name: "Untitled", detail: "" }]);
  }

  function updateTextItem(
    setter: (updater: (current: MetadataItem[]) => MetadataItem[]) => void,
    id: string,
    field: "name" | "detail",
    value: string,
  ) {
    setter((current) => current.map((item) => item.id === id ? { ...item, [field]: value } : item));
  }

  function fileNameList(
    event: React.ChangeEvent<HTMLInputElement>,
    setter: (updater: (current: MetadataItem[]) => MetadataItem[]) => void,
  ) {
    if (!event.target.files) return;
    const names = Array.from(event.target.files).map((file) => file.name);
    setter((current) => [
      ...names.map((name) => ({ id: crypto.randomUUID(), name, detail: "Browser session metadata only" })),
      ...current,
    ]);
  }

  return (
    <div className="mx-auto max-w-[1450px] px-5 py-9 sm:px-9 sm:py-12">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-3 text-[9px] font-bold tracking-[0.25em] text-[#d52b27]">BRAND INTELLIGENCE / 03</p>
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">Brand Center</h1>
        </div>
        <button onClick={save} className="flex h-11 items-center justify-center gap-2 bg-white px-5 text-[10px] font-bold tracking-wider text-black">
          {saved ? <><Check size={16} /> SAVED LOCALLY</> : "SAVE CHANGES"}
        </button>
      </div>

      <div className="mt-10 flex gap-1 overflow-x-auto border-b border-white/[0.07]">
        {sections.map((section) => (
          <button
            key={section.id}
            onClick={() => setActive(section.id)}
            className={`flex shrink-0 items-center gap-3 border-b-2 px-4 pb-4 text-[10px] ${
              active === section.id ? "border-[#d52b27] text-white" : "border-transparent text-[#777]"
            }`}
          >
            <span className="font-mono text-[9px] text-[#d52b27]">{section.number}</span>{section.label}
          </button>
        ))}
      </div>

      <section className="mt-8 border border-white/[0.07] bg-[#111]">
        {active === "dna" && (
          <div className="p-5 sm:p-7">
            <SectionHeading number="01" title="Brand DNA" description="The foundational language that defines UNRUSH and guides future creative work." />
            {!dnaLoaded ? <p className="mt-6 text-[11px] text-[#666]">Loading local data...</p> : (
              <div className="mt-8 grid gap-5 md:grid-cols-2">
                {[
                  ["manifesto", "Manifesto"], ["history", "Brand history"], ["positioning", "Positioning"],
                  ["personality", "Personality"], ["audience", "Public"], ["values", "Values"],
                  ["tone", "Communication tone"], ["signatures", "Institutional signatures"],
                ].map(([key, label]) => (
                  <label key={key} className="text-[9px] font-bold tracking-[0.16em] text-[#777]">
                    {label.toUpperCase()}
                    <textarea
                      value={dna[key as keyof typeof dna]}
                      onChange={(event) => setDna((current) => ({ ...current, [key]: event.target.value }))}
                      className="mt-2 min-h-28 w-full resize-y border border-white/10 bg-[#0c0c0c] p-4 text-[12px] leading-6 text-white outline-none focus:border-[#d52b27]"
                      placeholder="Add brand information..."
                    />
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        {active === "logos" && (
          <div className="p-5 sm:p-7">
            <SectionHeading number="02" title="Logos & Symbols" description="Register official logotypes, the UN monogram and approved applications." />
            <UploadToolbar label="UPLOAD LOGO OR SYMBOL" onChange={(event) => fileNameList(event, setLogos)} />
            <MetadataGrid items={logos} setter={setLogos} update={updateTextItem} empty="No logo or symbol records yet." />
          </div>
        )}

        {active === "typography" && (
          <div className="p-5 sm:p-7">
            <SectionHeading number="03" title="Typography" description="Catalog type families and their recommended uses." />
            <div className="mt-6 flex gap-3">
              <button onClick={() => addTextItem(setFonts)} className="flex h-10 items-center gap-2 border border-white/10 px-4 text-[10px] text-white"><Plus size={15} /> ADD FAMILY</button>
              <label className="flex h-10 cursor-pointer items-center gap-2 border border-white/10 px-4 text-[10px] text-[#aaa]"><FileArrowUp size={15} /> UPLOAD FONT<input type="file" multiple accept=".woff,.woff2,.otf,.ttf" className="sr-only" onChange={(event) => fileNameList(event, setFonts)} /></label>
            </div>
            <MetadataGrid items={fonts} setter={setFonts} update={updateTextItem} empty="No type families registered. Add Brigends, Helvena, Rushic or Frintake when official files and specifications are available." />
          </div>
        )}

        {active === "colors" && (
          <div className="p-5 sm:p-7">
            <SectionHeading number="04" title="Color System" description="Build the brand palette with production specifications." />
            <button onClick={() => addTextItem(setColors)} className="mt-6 flex h-10 items-center gap-2 border border-white/10 px-4 text-[10px] text-white"><Plus size={15} /> ADD COLOR</button>
            <MetadataGrid items={colors} setter={setColors} update={updateTextItem} empty="No colors registered." swatch />
          </div>
        )}

        {active === "references" && (
          <div className="p-5 sm:p-7">
            <SectionHeading number="05" title="Visual References" description="Curate approved references, origins and reasons for their use." />
            <UploadToolbar label="UPLOAD VISUAL REFERENCE" onChange={(event) => fileNameList(event, setReferences)} />
            <MetadataGrid items={references} setter={setReferences} update={updateTextItem} empty="No visual references curated." />
          </div>
        )}

        {active === "guidelines" && (
          <div className="p-5 sm:p-7">
            <SectionHeading number="06" title="Creative Guidelines" description="Document the rules that will guide the brand and future image generation." />
            <textarea
              value={guidelines}
              onChange={(event) => setGuidelines(event.target.value)}
              className="mt-8 min-h-[420px] w-full resize-y border border-white/10 bg-[#0c0c0c] p-5 text-[12px] leading-7 text-white outline-none focus:border-[#d52b27]"
              placeholder="Cover hierarchy, composition, photography, typography, textures, prohibited elements and approved examples..."
            />
          </div>
        )}
      </section>
    </div>
  );
}

function SectionHeading({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <div className="flex gap-5 border-b border-white/[0.07] pb-6">
      <span className="font-mono text-[10px] text-[#d52b27]">{number}</span>
      <div><h2 className="text-xl font-bold text-white">{title}</h2><p className="mt-2 max-w-xl text-[11px] leading-5 text-[#777]">{description}</p></div>
    </div>
  );
}

function UploadToolbar({ label, onChange }: { label: string; onChange: (event: React.ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <label className="mt-6 flex h-11 cursor-pointer items-center justify-center gap-3 border border-dashed border-white/[0.14] px-5 text-[10px] font-bold tracking-wider text-[#aaa] hover:border-[#d52b27] hover:text-white">
      <FileArrowUp size={17} /> {label}
      <input type="file" multiple className="sr-only" onChange={onChange} />
    </label>
  );
}

function MetadataGrid({
  items, setter, update, empty, swatch = false,
}: {
  items: MetadataItem[];
  setter: (updater: (current: MetadataItem[]) => MetadataItem[]) => void;
  update: (setter: (updater: (current: MetadataItem[]) => MetadataItem[]) => void, id: string, field: "name" | "detail", value: string) => void;
  empty: string;
  swatch?: boolean;
}) {
  if (items.length === 0) {
    return <div className="mt-6 flex min-h-48 items-center justify-center border border-dashed border-white/[0.12] text-center"><p className="max-w-md px-6 text-[11px] leading-5 text-[#666]">{empty}</p></div>;
  }
  return (
    <div className="mt-6 grid gap-px border border-white/[0.07] bg-white/[0.07] md:grid-cols-2">
      {items.map((item) => (
        <article key={item.id} className="bg-[#111] p-4">
          {swatch && <div className="mb-4 h-20 border border-white/10 bg-[#242424]" />}
          <input value={item.name} onChange={(event) => update(setter, item.id, "name", event.target.value)} className="w-full border-b border-white/10 bg-transparent pb-2 text-[12px] font-bold text-white outline-none focus:border-[#d52b27]" />
          <textarea value={item.detail} onChange={(event) => update(setter, item.id, "detail", event.target.value)} placeholder="Specifications or usage..." className="mt-3 min-h-20 w-full resize-none border border-white/[0.07] bg-[#0c0c0c] p-3 text-[11px] text-[#aaa] outline-none focus:border-[#d52b27]" />
          <button aria-label={`Remove ${item.name}`} onClick={() => setter((current) => current.filter((row) => row.id !== item.id))} className="mt-3 flex items-center gap-2 text-[9px] text-[#666] hover:text-[#d52b27]"><Trash size={13} /> REMOVE</button>
        </article>
      ))}
    </div>
  );
}
