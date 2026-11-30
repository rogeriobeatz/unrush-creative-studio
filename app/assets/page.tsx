"use client";

import { useState } from "react";
import { FileArrowUp, FolderOpen } from "@phosphor-icons/react";

const categories = ["All assets", "Logos", "Typefaces", "Photography", "References", "Graphic elements", "T-shirt templates"];

export default function AssetsPage() {
  const [category, setCategory] = useState("All assets");
  const [files, setFiles] = useState<string[]>([]);

  function handleFiles(selected: FileList | null) {
    if (!selected) return;
    setFiles((current) => [...Array.from(selected).map((file) => file.name), ...current]);
  }

  return (
    <div className="mx-auto max-w-[1450px] px-5 py-9 sm:px-9 sm:py-12">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div><p className="mb-3 text-[9px] font-bold tracking-[0.25em] text-[#d52b27]">LIBRARY / 02</p><h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">Asset Library</h1></div>
        <label className="flex h-11 cursor-pointer items-center gap-3 bg-[#d52b27] px-5 text-[10px] font-bold tracking-[0.12em] text-white">
          <FileArrowUp size={17} /> ADD ASSETS
          <input type="file" multiple className="sr-only" onChange={(event) => handleFiles(event.target.files)} />
        </label>
      </div>
      <div className="mt-8 flex gap-2 overflow-x-auto border-b border-white/[0.07]">
        {categories.map((item) => (
          <button key={item} onClick={() => setCategory(item)} className={`shrink-0 border-b-2 px-3 pb-3 text-[10px] ${category === item ? "border-[#d52b27] text-white" : "border-transparent text-[#777]"}`}>{item}</button>
        ))}
      </div>
      {files.length === 0 ? (
        <div className="mt-8 flex min-h-[390px] flex-col items-center justify-center border border-dashed border-white/[0.12] bg-[#101010] text-center">
          <FolderOpen size={30} className="mb-4 text-[#666]" />
          <h2 className="text-sm font-semibold text-white">The library is empty</h2>
          <p className="mt-2 max-w-sm text-[11px] leading-5 text-[#666]">Selected files are listed only in this browser session. File storage is not connected.</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-px border border-white/[0.07] bg-white/[0.07] sm:grid-cols-2 xl:grid-cols-4">
          {files.map((file, index) => (
            <article key={`${file}-${index}`} className="bg-[#111] p-4">
              <div className="flex aspect-[4/3] items-center justify-center border border-white/[0.07] bg-[#0c0c0c]"><FileArrowUp size={24} className="text-[#555]" /></div>
              <p className="mt-4 truncate text-[11px] text-white">{file}</p>
              <p className="mt-1 text-[9px] text-[#666]">SESSION METADATA</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
