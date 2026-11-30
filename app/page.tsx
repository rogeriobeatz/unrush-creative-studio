"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle, FolderOpen, Images, Plus, Sparkle } from "@phosphor-icons/react";
import { useLocalStorage } from "@/lib/use-local-storage";

type Project = { id: string; name: string; category: string; status: string };

export default function Home() {
  const [projects, , projectsLoaded] = useLocalStorage<Project[]>("unrush.projects", []);
  const [assets, , assetsLoaded] = useLocalStorage<string[]>("unrush.assets", []);
  const projectCount = projectsLoaded ? projects.length : 0;
  const assetCount = assetsLoaded ? assets.length : 0;

  return (
    <div className="mx-auto max-w-[1450px] px-5 py-9 sm:px-9 sm:py-12">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <div className="mb-4 flex items-center gap-2">
            <span className="h-px w-6 bg-[#d52b27]" />
            <span className="text-[9px] font-bold tracking-[0.25em] text-[#d52b27]">DEPARTAMENTO CRIATIVO</span>
          </div>
          <h1 className="text-3xl font-black tracking-[-0.06em] text-white sm:text-5xl">
            Faça <span className="text-[#d52b27]">acontecer.</span>
          </h1>
          <p className="mt-3 max-w-lg text-[12px] leading-6 text-[#777]">
            Seu ambiente criativo. Da primeira ideia à arte final. Tudo começa com intenção.
          </p>
        </div>
        <Link href="/projects" className="flex h-11 items-center justify-center gap-3 bg-[#d52b27] px-5 text-[10px] font-bold tracking-[0.12em] text-white transition hover:bg-[#b92220]">
          <Plus size={17} weight="bold" /> NOVO PROJETO
        </Link>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-px border border-white/[0.07] bg-white/[0.07] sm:grid-cols-3">
        <Metric label="PROJETOS" value={projectsLoaded ? String(projectCount).padStart(2, "0") : "—"} detail="Projetos no espaço de trabalho" icon={FolderOpen} />
        <Metric label="ASSETS CADASTRADOS" value={assetsLoaded ? String(assetCount).padStart(2, "0") : "—"} detail="Registros na biblioteca local" icon={Images} />
        <Metric label="IDENTIDADE DA MARCA" value="EM CONFIGURAÇÃO" detail="Central da marca disponível" icon={CheckCircle} />
      </div>

      <div className="mt-12 grid grid-cols-1 gap-10 xl:grid-cols-[1.5fr_1fr]">
        <div>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-[9px] font-bold tracking-[0.2em] text-[#d52b27]">ESPAÇO DE TRABALHO</p>
              <h2 className="mt-2 text-lg font-bold tracking-tight text-white">Projetos recentes</h2>
            </div>
            <Link href="/projects" className="flex items-center gap-2 text-[10px] text-[#888] transition hover:text-white">
              VER TODOS <ArrowUpRight size={14} />
            </Link>
          </div>
          {!projectsLoaded ? (
            <div className="flex min-h-[245px] items-center justify-center border border-white/[0.07] text-[11px] text-[#666]">Carregando projetos…</div>
          ) : projects.length === 0 ? (
            <div className="flex min-h-[245px] flex-col items-center justify-center border border-dashed border-white/[0.12] bg-[#101010] px-6 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center border border-white/10 text-[#777]"><Sparkle size={23} /></div>
              <p className="text-sm font-semibold text-white">A garagem ainda está vazia.</p>
              <p className="mt-2 max-w-xs text-[11px] leading-5 text-[#666]">Toda coleção começa com uma ideia. Crie seu primeiro projeto e dê uma direção a ela.</p>
              <Link href="/projects" className="mt-5 flex items-center gap-2 text-[10px] font-bold tracking-wider text-[#d52b27] hover:text-white">
                COMEÇAR UM PROJETO <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {projects.slice(0, 4).map((project) => (
                <Link key={project.id} href="/projects" className="flex items-center justify-between border border-white/[0.07] bg-[#111] p-4 transition hover:bg-white/[0.03]">
                  <div className="flex items-center gap-3">
                    <FolderOpen size={19} className="text-[#d52b27]" />
                    <div><p className="text-[12px] font-semibold text-white">{project.name}</p><p className="mt-1 text-[9px] text-[#666]">{project.category}</p></div>
                  </div>
                  <span className="text-[9px] text-[#888]">{project.status}</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="mb-5 text-[9px] font-bold tracking-[0.2em] text-[#d52b27]">INTELIGÊNCIA DA MARCA</p>
          <div className="border border-white/[0.07] bg-[#111]">
            <div className="border-b border-white/[0.07] p-5">
              <h2 className="text-lg font-bold text-white">Central da marca</h2>
              <h3 className="mt-5 text-2xl font-black tracking-[-0.05em] text-white">UNRUSH<span className="text-[#d52b27]">®</span></h3>
              <p className="mt-2 text-[9px] tracking-[0.25em] text-[#666]">SLOW OBSESSION™</p>
            </div>
            {[
              ["01", "DNA da marca", "dna"], ["02", "Logotipos e símbolos", "logos"],
              ["03", "Tipografia", "typography"], ["04", "Sistema de cores", "colors"],
              ["05", "Referências visuais", "references"], ["06", "Diretrizes criativas", "guidelines"],
            ].map(([number, label, section]) => (
              <Link key={number} href={`/brand-center?section=${section}`} className="flex items-center justify-between border-b border-white/[0.05] px-5 py-4 transition hover:bg-white/[0.03]">
                <div className="flex items-center gap-4"><span className="font-mono text-[9px] text-[#d52b27]">{number}</span><span className="text-[11px] text-[#aaa]">{label}</span></div>
                <ArrowUpRight size={14} className="text-[#555]" />
              </Link>
            ))}
            <Link href="/brand-center" className="flex w-full items-center justify-between p-5 text-[10px] font-bold tracking-wider text-white transition hover:text-[#d52b27]">
              ABRIR CENTRAL DA MARCA <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
      <footer className="mt-16 flex flex-col justify-between gap-3 border-t border-white/[0.07] pt-5 text-[9px] tracking-[0.12em] text-[#505050] sm:flex-row">
        <span>UNRUSH CREATIVE STUDIO © 2026</span>
        <span>FEITO COM OBSESSÃO. CONSTRUÍDO COM INTENÇÃO.</span>
      </footer>
    </div>
  );
}

function Metric({ label, value, detail, icon: Icon }: { label: string; value: string; detail: string; icon: typeof FolderOpen }) {
  return (
    <div className="bg-[#111] p-5 sm:p-6">
      <div className="flex items-center justify-between"><span className="text-[9px] font-bold tracking-[0.16em] text-[#777]">{label}</span><Icon size={17} className="text-[#777]" /></div>
      <p className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">{value}</p>
      <p className="mt-1 text-[10px] text-[#666]">{detail}</p>
    </div>
  );
}
