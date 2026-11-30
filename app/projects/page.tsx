"use client";

import { useState } from "react";
import { FolderOpen, Plus, ArrowRight, Trash } from "@phosphor-icons/react";
import { useLocalStorage } from "@/lib/use-local-storage";

type Project = {
  id: string;
  name: string;
  category: string;
  status: "Briefing" | "Em andamento" | "Em revisão" | "In progress" | "Review";
};

const statusLabels: Record<Project["status"], string> = {
  Briefing: "Briefing",
  "Em andamento": "Em andamento",
  "Em revisão": "Em revisão",
  "In progress": "Em andamento",
  "Review": "Em revisão",
};

export default function ProjectsPage() {
  const [projects, setProjects, loaded] = useLocalStorage<Project[]>("unrush.projects", []);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Coleção");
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

  function removeProject(id: string) {
    if (window.confirm("Excluir este projeto do armazenamento local?")) {
      setProjects((current) => current.filter((project) => project.id !== id));
    }
  }

  return (
    <div className="mx-auto max-w-[1450px] px-5 py-9 sm:px-9 sm:py-12">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="mb-3 text-[9px] font-bold tracking-[0.25em] text-[#d52b27]">ESPAÇO DE TRABALHO / 01</p><h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">Projetos</h1><p className="mt-3 text-[12px] text-[#777]">Organize coleções, campanhas e experimentos gráficos.</p></div>
        <button onClick={() => setOpen(true)} className="flex h-11 items-center gap-3 bg-[#d52b27] px-5 text-[10px] font-bold tracking-[0.12em] text-white hover:bg-[#b92220]"><Plus size={17} weight="bold" /> NOVO PROJETO</button>
      </div>

      {open && (
        <form onSubmit={(event) => { event.preventDefault(); createProject(); }} className="mt-8 border border-white/10 bg-[#141414] p-5">
          <div className="grid gap-4 md:grid-cols-[1.4fr_1fr_1fr_auto] md:items-end">
            <label className="text-[9px] font-bold tracking-widest text-[#777]">NOME DO PROJETO
              <input required value={name} onChange={(event) => setName(event.target.value)} autoFocus placeholder="Ex.: Save the Wagons" className="mt-2 h-11 w-full border border-white/10 bg-[#0c0c0c] px-3 text-sm text-white outline-none focus:border-[#d52b27]" />
            </label>
            <label className="text-[9px] font-bold tracking-widest text-[#777]">CATEGORIA
              <select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-2 h-11 w-full border border-white/10 bg-[#0c0c0c] px-3 text-sm text-white"><option>Coleção</option><option>Campanha</option><option>Estampa</option><option>Identidade</option><option>Pesquisa</option></select>
            </label>
            <label className="text-[9px] font-bold tracking-widest text-[#777]">STATUS
              <select value={status} onChange={(event) => setStatus(event.target.value as Project["status"])} className="mt-2 h-11 w-full border border-white/10 bg-[#0c0c0c] px-3 text-sm text-white"><option value="Briefing">Briefing</option><option value="Em andamento">Em andamento</option><option value="Em revisão">Em revisão</option></select>
            </label>
            <div className="flex gap-2"><button type="button" onClick={() => setOpen(false)} className="h-11 px-4 text-[10px] text-[#888]">CANCELAR</button><button type="submit" disabled={!name.trim()} className="h-11 bg-white px-5 text-[10px] font-bold text-black disabled:opacity-30">CRIAR</button></div>
          </div>
        </form>
      )}

      <div className="mt-10">
        {!loaded ? <p className="text-[11px] text-[#666]">Carregando projetos…</p> : projects.length === 0 ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center border border-dashed border-white/[0.12] bg-[#101010] text-center">
            <FolderOpen size={28} className="mb-4 text-[#666]" />
            <h2 className="text-sm font-semibold text-white">Nenhum projeto por enquanto</h2>
            <p className="mt-2 max-w-sm text-[11px] leading-5 text-[#666]">Crie um projeto para iniciar uma coleção, campanha ou desenvolvimento gráfico.</p>
            <button onClick={() => setOpen(true)} className="mt-5 flex items-center gap-2 text-[10px] font-bold text-[#d52b27]">CRIAR PRIMEIRO PROJETO <ArrowRight size={14} /></button>
          </div>
        ) : (
          <div className="grid gap-px border border-white/[0.07] bg-white/[0.07] md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <article key={project.id} className="bg-[#111] p-5">
                <div className="flex items-start justify-between"><FolderOpen size={20} className="text-[#d52b27]" /><button aria-label={`Excluir projeto ${project.name}`} onClick={() => removeProject(project.id)} className="text-[#666] hover:text-[#d52b27]"><Trash size={16} /></button></div>
                <h2 className="mt-8 text-lg font-bold text-white">{project.name}</h2>
                <div className="mt-3 flex items-center justify-between gap-2"><p className="text-[10px] tracking-wider text-[#666]">{project.category.toUpperCase()}</p><span className="border border-white/10 px-2 py-1 text-[9px] text-[#aaa]">{statusLabels[project.status]}</span></div>
              </article>
            ))}
          </div>
        )}
        <p className="mt-5 text-[10px] leading-5 text-[#555]">Os projetos são salvos neste navegador. A sincronização entre dispositivos será disponibilizada após a integração com o banco de dados.</p>
      </div>
    </div>
  );
}
