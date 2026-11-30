"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, FolderOpen, Plus, Trash } from "@phosphor-icons/react";
import type { Tables } from "@/lib/supabase/types";
import { createClient } from "@/lib/supabase/client";

type Project = Tables<"projects">;
type ProjectStatus = Project["status"];

const statuses: ProjectStatus[] = ["Briefing", "Em andamento", "Em revisão"];
function isProjectStatus(value: string): value is ProjectStatus {
  return statuses.some((status) => status === value);
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Coleção");
  const [status, setStatus] = useState<ProjectStatus>("Briefing");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProjects() {
      try {
        const { data, error: queryError } = await createClient()
          .from("projects")
          .select("*")
          .order("created_at", { ascending: false });
        if (queryError) throw queryError;
        if (active) setProjects(data);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Não foi possível carregar os projetos.");
      } finally {
        if (active) setLoaded(true);
      }
    }

    void loadProjects();
    return () => { active = false; };
  }, []);

  async function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;
    setPending(true);
    setError("");

    try {
      const { data, error: insertError } = await createClient()
        .from("projects")
        .insert({ name: name.trim(), category, status })
        .select()
        .single();
      if (insertError) throw insertError;
      setProjects((current) => [data, ...current]);
      setName("");
      setOpen(false);
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Não foi possível criar o projeto.");
    } finally {
      setPending(false);
    }
  }

  async function removeProject(id: string) {
    if (!window.confirm("Excluir este projeto permanentemente?")) return;
    setError("");
    try {
      const { error: deleteError } = await createClient().from("projects").delete().eq("id", id);
      if (deleteError) throw deleteError;
      setProjects((current) => current.filter((project) => project.id !== id));
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Não foi possível excluir o projeto.");
    }
  }

  async function changeProjectStatus(projectId: string, nextStatus: ProjectStatus) {
    setError("");
    try {
      const { data, error: updateError } = await createClient()
        .from("projects")
        .update({ status: nextStatus })
        .eq("id", projectId)
        .select()
        .single();
      if (updateError) throw updateError;
      setProjects((current) => current.map((project) => project.id === projectId ? data : project));
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Não foi possível atualizar o status do projeto.");
    }
  }

  return (
    <div className="mx-auto max-w-[1450px] px-5 py-9 sm:px-9 sm:py-12">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="mb-3 text-[9px] font-bold tracking-[0.25em] text-[#d52b27]">ESPAÇO DE TRABALHO / 01</p><h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">Projetos</h1><p className="mt-3 text-[12px] text-[#777]">Organize coleções, campanhas e experimentos gráficos.</p></div>
        <button onClick={() => setOpen(true)} className="flex h-11 items-center gap-3 bg-[#d52b27] px-5 text-[10px] font-bold tracking-[0.12em] text-white hover:bg-[#b92220]"><Plus size={17} weight="bold" /> NOVO PROJETO</button>
      </div>

      {open && (
        <form onSubmit={createProject} className="mt-8 border border-white/10 bg-[#141414] p-5">
          <div className="grid gap-4 md:grid-cols-[1.4fr_1fr_1fr_auto] md:items-end">
            <label className="text-[9px] font-bold tracking-widest text-[#777]">NOME DO PROJETO
              <input required value={name} onChange={(event) => setName(event.target.value)} autoFocus placeholder="Nome do projeto..." className="mt-2 h-11 w-full border border-white/10 bg-[#0c0c0c] px-3 text-sm text-white outline-none focus:border-[#d52b27]" />
            </label>
            <label className="text-[9px] font-bold tracking-widest text-[#777]">CATEGORIA
              <select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-2 h-11 w-full border border-white/10 bg-[#0c0c0c] px-3 text-sm text-white"><option>Coleção</option><option>Campanha</option><option>Estampa</option><option>Identidade</option><option>Pesquisa</option></select>
            </label>
            <label className="text-[9px] font-bold tracking-widest text-[#777]">STATUS
              <select value={status} onChange={(event) => { if (isProjectStatus(event.target.value)) setStatus(event.target.value); }} className="mt-2 h-11 w-full border border-white/10 bg-[#0c0c0c] px-3 text-sm text-white">{statuses.map((item) => <option key={item}>{item}</option>)}</select>
            </label>
            <div className="flex gap-2"><button type="button" onClick={() => setOpen(false)} className="h-11 px-4 text-[10px] text-[#888]">CANCELAR</button><button type="submit" disabled={!name.trim() || pending} className="h-11 bg-white px-5 text-[10px] font-bold text-black disabled:opacity-30">{pending ? "SALVANDO…" : "CRIAR"}</button></div>
          </div>
        </form>
      )}

      {error && <p role="alert" className="mt-5 border border-[#d52b27]/30 bg-[#d52b27]/[0.05] p-3 text-[11px] text-[#e36b67]">{error}</p>}

      <div className="mt-10">
        {!loaded ? <p className="text-[11px] text-[#666]">Carregando projetos…</p> : error ? (
          <div className="flex min-h-[320px] items-center justify-center border border-[#d52b27]/30 bg-[#101010] px-6 text-center text-[11px] text-[#e36b67]">Não foi possível carregar os projetos. Corrija a conexão antes de tentar novamente.</div>
        ) : projects.length === 0 ? (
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
                <div className="mt-3 flex items-center justify-between gap-2">
                  <p className="text-[10px] tracking-wider text-[#666]">{project.category.toUpperCase()}</p>
                  <label className="sr-only" htmlFor={`status-${project.id}`}>Status de {project.name}</label>
                  <select id={`status-${project.id}`} value={project.status} onChange={(event) => { if (isProjectStatus(event.target.value)) void changeProjectStatus(project.id, event.target.value); }} className="border border-white/10 bg-[#0c0c0c] px-2 py-1 text-[9px] text-[#aaa]">
                    {statuses.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
