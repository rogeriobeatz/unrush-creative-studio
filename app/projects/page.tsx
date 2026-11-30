"use client";

import { useState } from "react";
import { FolderOpen, Plus, ArrowRight } from "@phosphor-icons/react";
import { useLocalStorage } from "@/lib/use-local-storage";

type Project = {
  id: string;
  name: string;
  category: string;
  status: "Briefing" | "In progress" | "Review";
};

export default function ProjectsPage() {
  const [projects, setProjects, loaded] = useLocalStorage<Project[]>("unrush.projects", []);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Collection");
  const [status, setStatus] = useState<Project["status"]>("Briefing");

  function createProject() {
    if (!name.trim()) return;
    setProjects((current) => [
      { id: crypto.randomUUID(), name: name.trim(), category, status },
      ...current,
    ]);
    setName("");
    setOpen(false);
  }

  return (
    <div className="mx-auto max-w-[1450px] px-5 py-9 sm:px-9 sm:py-12">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="mb-3 text-[9px] font-bold tracking-[0.25em] text-[#d52b27]">WORKSPACE / 01</p>
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">Projects</h1>
        </div>
        <button onClick={() => setOpen(true)} className="flex h-11 items-center gap-3 bg-[#d52b27] px-5 text-[10px] font-bold tracking-[0.12em] text-white">
          <Plus size={17} weight="bold" /> NEW PROJECT
        </button>
      </div>

      {open && (
        <div className="mt-8 border border-white/10 bg-[#141414] p-5">
          <div className="grid gap-4 md:grid-cols-[1.4fr_1fr_1fr_auto] md:items-end">
            <label className="text-[9px] font-bold tracking-widest text-[#777]">PROJECT NAME
              <input value={name} onChange={(event) => setName(event.target.value)} autoFocus placeholder="Project name..." className="mt-2 h-11 w-full border border-white/10 bg-[#0c0c0c] px-3 text-sm text-white outline-none focus:border-[#d52b27]" />
            </label>
            <label className="text-[9px] font-bold tracking-widest text-[#777]">CATEGORY
              <select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-2 h-11 w-full border border-white/10 bg-[#0c0c0c] px-3 text-sm text-white">
                <option>Collection</option><option>Campaign</option><option>Graphic</option><option>Identity</option>
              </select>
            </label>
            <label className="text-[9px] font-bold tracking-widest text-[#777]">STATUS
              <select value={status} onChange={(event) => setStatus(event.target.value as Project["status"])} className="mt-2 h-11 w-full border border-white/10 bg-[#0c0c0c] px-3 text-sm text-white">
                <option>Briefing</option><option>In progress</option><option>Review</option>
              </select>
            </label>
            <div className="flex gap-2">
              <button onClick={() => setOpen(false)} className="h-11 px-4 text-[10px] text-[#888]">CANCEL</button>
              <button onClick={createProject} disabled={!name.trim()} className="h-11 bg-white px-5 text-[10px] font-bold text-black disabled:opacity-30">CREATE</button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-10">
        {!loaded ? (
          <p className="text-[11px] text-[#666]">Loading local workspace...</p>
        ) : projects.length === 0 ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center border border-dashed border-white/[0.12] bg-[#101010] text-center">
            <FolderOpen size={28} className="mb-4 text-[#666]" />
            <h2 className="text-sm font-semibold text-white">No projects yet</h2>
            <p className="mt-2 max-w-sm text-[11px] leading-5 text-[#666]">Create a project to establish the first stage of a collection or campaign.</p>
            <button onClick={() => setOpen(true)} className="mt-5 flex items-center gap-2 text-[10px] font-bold text-[#d52b27]">CREATE FIRST PROJECT <ArrowRight size={14} /></button>
          </div>
        ) : (
          <div className="grid gap-px border border-white/[0.07] bg-white/[0.07] md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <article key={project.id} className="bg-[#111] p-5">
                <div className="flex items-start justify-between">
                  <FolderOpen size={20} className="text-[#d52b27]" />
                  <span className="border border-white/10 px-2 py-1 text-[9px] text-[#888]">{project.status}</span>
                </div>
                <h2 className="mt-8 text-lg font-bold text-white">{project.name}</h2>
                <p className="mt-2 text-[10px] tracking-wider text-[#666]">{project.category.toUpperCase()}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
