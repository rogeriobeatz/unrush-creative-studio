"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle,
  FolderOpen,
  Images,
  Plus,
  Sparkle,
} from "@phosphor-icons/react";
export default function Home() {
  return (
    <div className="mx-auto max-w-[1450px] px-5 py-9 sm:px-9 sm:py-12">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <div className="mb-4 flex items-center gap-2">
              <span className="h-px w-6 bg-[#d52b27]" />
              <span className="text-[9px] font-bold tracking-[0.25em] text-[#d52b27]">CREATIVE DEPARTMENT</span>
            </div>
            <h2 className="text-3xl font-black tracking-[-0.06em] text-white sm:text-5xl">
              Make it <span className="text-[#d52b27]">matter.</span>
            </h2>
            <p className="mt-3 max-w-lg text-[12px] leading-6 text-[#777]">
              Your creative environment. From the first idea to the final artwork.
            </p>
          </div>
          <Link href="/projects" className="flex h-11 items-center justify-center gap-3 bg-[#d52b27] px-5 text-[10px] font-bold tracking-[0.12em] text-white transition hover:bg-[#b92220]">
            <Plus size={17} weight="bold" /> NEW PROJECT
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-px border border-white/[0.07] bg-white/[0.07] sm:grid-cols-3">
          {[
            { label: "ACTIVE PROJECTS", value: "00", detail: "Projects in your workspace", icon: FolderOpen },
            { label: "BRAND ASSETS", value: "—", detail: "Awaiting asset library setup", icon: Images },
            { label: "BRAND STATUS", value: "INITIALIZING", detail: "Brand intelligence setup pending", icon: CheckCircle },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="bg-[#111] p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold tracking-[0.16em] text-[#777]">{item.label}</span>
                  <Icon size={17} className={item.label === "BRAND STATUS" ? "text-[#d52b27]" : "text-[#777]"} />
                </div>
                <p className="mt-4 text-3xl font-bold tracking-tight text-white">{item.value}</p>
                <p className="mt-1 text-[10px] text-[#666]">{item.detail}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 xl:grid-cols-[1.5fr_1fr]">
          <div>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-[9px] font-bold tracking-[0.2em] text-[#d52b27]">WORKSPACE</p>
                <h3 className="mt-2 text-lg font-bold tracking-tight text-white">Recent projects</h3>
              </div>
              <Link href="/projects" className="flex items-center gap-2 text-[10px] text-[#888] transition hover:text-white">
                VIEW ALL <ArrowUpRight size={14} />
              </Link>
            </div>
            <div className="flex min-h-[245px] flex-col items-center justify-center border border-dashed border-white/[0.12] bg-[#101010] px-6 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center border border-white/10 text-[#777]"><Sparkle size={23} /></div>
              <p className="text-sm font-semibold text-white">Nothing in the garage yet.</p>
              <p className="mt-2 max-w-xs text-[11px] leading-5 text-[#666]">Every great collection starts with an idea. Create your first project and give it a direction.</p>
              <Link href="/projects" className="mt-5 flex items-center gap-2 text-[10px] font-bold tracking-wider text-[#d52b27] hover:text-white">
                START A PROJECT <ArrowRight size={14} />
              </Link>
            </div>
          </div>
          <div>
            <p className="mb-5 text-[9px] font-bold tracking-[0.2em] text-[#d52b27]">BRAND INTELLIGENCE</p>
            <div className="border border-white/[0.07] bg-[#111]">
              <div className="border-b border-white/[0.07] p-5">
                <h3 className="text-lg font-bold text-white">Brand Center</h3>
                <h4 className="mt-5 text-2xl font-black tracking-[-0.05em] text-white">UNRUSH<span className="text-[#d52b27]">®</span></h4>
                <p className="mt-2 text-[9px] tracking-[0.25em] text-[#666]">SLOW OBSESSION™</p>
              </div>
              {[
                ["01", "Brand DNA", "dna"],
                ["02", "Logos & Symbols", "logos"],
                ["03", "Typography", "typography"],
                ["04", "Color System", "colors"],
                ["05", "Visual References", "references"],
                ["06", "Creative Guidelines", "guidelines"],
              ].map(([number, label, section]) => (
                <Link key={number} href={`/brand-center?section=${section}`} className="flex w-full items-center justify-between border-b border-white/[0.05] px-5 py-4 text-left transition hover:bg-white/[0.03]">
                  <div className="flex items-center gap-4"><span className="font-mono text-[9px] text-[#d52b27]">{number}</span><span className="text-[11px] text-[#aaa]">{label}</span></div>
                  <ArrowUpRight size={14} className="text-[#555]" />
                </Link>
              ))}
              <Link href="/brand-center" className="flex w-full items-center justify-between p-5 text-[10px] font-bold tracking-wider text-white transition hover:text-[#d52b27]">
                OPEN BRAND CENTER <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
        <footer className="mt-16 flex flex-col justify-between gap-3 border-t border-white/[0.07] pt-5 text-[9px] tracking-[0.12em] text-[#505050] sm:flex-row">
          <span>UNRUSH CREATIVE STUDIO © 2026</span>
          <span>DESIGNED WITH OBSESSION. BUILT WITH INTENTION.</span>
        </footer>
    </div>
  );
}
