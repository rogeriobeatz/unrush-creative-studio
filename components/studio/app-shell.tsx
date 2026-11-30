"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  FolderOpen,
  GearSix,
  Images,
  List,
  SquaresFour,
  Swatches,
  X,
} from "@phosphor-icons/react";
import { SignOutButton } from "@/components/studio/sign-out-button";

const navigation = [
  { label: "Visão geral", href: "/", icon: SquaresFour },
  { label: "Projetos", href: "/projects", icon: FolderOpen },
  { label: "Biblioteca de assets", href: "/assets", icon: Images },
  { label: "Central da marca", href: "/brand-center", icon: Swatches },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  if (pathname === "/login" || pathname === "/setup") return children;
  const active =
    navigation.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href),
    )?.label ?? "Configurações";

  const sidebar = (
    <>
      <Link href="/" className="flex items-center gap-3 px-2" onClick={() => setMobileOpen(false)}>
        <div className="flex h-9 w-9 items-center justify-center bg-[#d52b27]">
          <span className="text-xl font-black tracking-tighter text-white">un</span>
        </div>
        <div>
          <span className="block text-[15px] font-black tracking-[0.12em]">UNRUSH</span>
          <span className="block text-[9px] tracking-[0.2em] text-[#777]">CREATIVE STUDIO</span>
        </div>
      </Link>

      <div className="mt-12 px-1">
        <p className="mb-4 px-2 text-[9px] font-bold tracking-[0.2em] text-[#626262]">ESPAÇO DE TRABALHO</p>
        <nav className="space-y-1" aria-label="Navegação principal">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 border-l-2 px-3 py-3 text-[12px] transition-colors ${
                  isActive
                    ? "border-[#d52b27] bg-white/[0.06] text-white"
                    : "border-transparent text-[#858585] hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                <Icon size={19} weight="regular" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-10 px-1">
        <p className="mb-4 px-2 text-[9px] font-bold tracking-[0.2em] text-[#626262]">SISTEMA</p>
        <Link
          href="/settings"
          onClick={() => setMobileOpen(false)}
          aria-current={pathname.startsWith("/settings") ? "page" : undefined}
          className={`flex items-center gap-3 border-l-2 px-3 py-3 text-[12px] transition hover:text-white ${
            pathname.startsWith("/settings")
              ? "border-[#d52b27] bg-white/[0.06] text-white"
              : "border-transparent text-[#858585]"
          }`}
        >
          <GearSix size={19} />
          Configurações
        </Link>
      </div>

      <div className="mt-auto border-t border-white/[0.07] pt-5">
        <div className="flex items-center justify-between px-2">
          <div>
            <p className="text-[10px] font-bold tracking-widest text-white">SLOW OBSESSION™</p>
            <p className="mt-1 text-[9px] text-[#666]">DEPARTAMENTO CRIATIVO INDEPENDENTE</p>
          </div>
          <span className="h-2 w-2 rounded-full bg-[#d52b27]" />
        </div>
        <p className="mt-5 px-2 text-[9px] text-[#494949]">UNRUSH STUDIO / VERSÃO 0.2</p>
      </div>
    </>
  );

  return (
    <main className="flex min-h-screen bg-[#0c0c0c] font-sans text-[#eae9e5]">
      <aside className="hidden w-[250px] shrink-0 flex-col border-r border-white/[0.07] bg-[#101010] px-5 py-6 lg:flex">
        {sidebar}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <aside className="flex w-[280px] flex-col border-r border-white/[0.07] bg-[#101010] px-5 py-6">
            <button aria-label="Fechar navegação" onClick={() => setMobileOpen(false)} className="mb-6 ml-auto text-[#777]">
              <X size={20} />
            </button>
            {sidebar}
          </aside>
          <button aria-label="Fechar menu" className="flex-1 bg-black/70" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      <section className="min-w-0 flex-1">
        <header className="flex h-[68px] items-center justify-between border-b border-white/[0.07] px-5 sm:px-9">
          <div className="flex items-center gap-3">
            <button aria-label="Abrir navegação" onClick={() => setMobileOpen(true)} className="text-[#777] lg:hidden">
              <List size={21} />
            </button>
            <span className="hidden text-[10px] uppercase tracking-[0.15em] text-[#686868] sm:inline">UNRUSH</span>
            <span className="hidden text-[#444] sm:inline">/</span>
            <span className="text-[11px] text-[#d6d4ce]">{active}</span>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-[#aaa]">
            <span className="hidden sm:inline">Área de trabalho</span>
            <span className="flex h-7 w-7 items-center justify-center bg-[#292929] text-[10px] font-bold text-white">UR</span>
            <SignOutButton />
          </div>
        </header>
        {children}
      </section>
    </main>
  );
}
