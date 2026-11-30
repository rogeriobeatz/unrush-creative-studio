"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseEnvironment } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const configured = Boolean(getSupabaseEnvironment());

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);

    try {
      const { error: signInError } = await createClient().auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) throw signInError;

      const requestedPath = new URLSearchParams(window.location.search).get("next");
      const destination = requestedPath?.startsWith("/") && !requestedPath.startsWith("//")
        ? requestedPath
        : "/";
      router.replace(destination);
      router.refresh();
    } catch (signInError) {
      setError(signInError instanceof Error ? signInError.message : "Não foi possível autenticar.");
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0c0c0c] px-5 py-12 text-[#eae9e5]">
      <section className="w-full max-w-md border border-white/[0.09] bg-[#111] p-7 sm:p-9">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center bg-[#d52b27] text-xl font-black text-white">un</div>
          <div><p className="text-sm font-black tracking-[0.12em] text-white">UNRUSH</p><p className="text-[9px] tracking-[0.2em] text-[#777]">CREATIVE STUDIO</p></div>
        </div>
        <p className="mt-10 text-[9px] font-bold tracking-[0.25em] text-[#d52b27]">SLOW OBSESSION™</p>
        <h1 className="mt-3 text-2xl font-black text-white">Acesse seu Studio</h1>
        <p className="mt-2 text-[12px] leading-5 text-[#777]">Entre com a conta proprietária cadastrada no Supabase.</p>

        {!configured ? (
          <div className="mt-7 border border-[#d52b27]/30 bg-[#d52b27]/[0.06] p-4 text-[11px] leading-5 text-[#dca19e]">
            Supabase ainda não configurado. <a href="/setup" className="underline underline-offset-4">Ver instruções</a>.
          </div>
        ) : (
          <form onSubmit={signIn} className="mt-7 space-y-4">
            <label className="block text-[9px] font-bold tracking-[0.16em] text-[#888]">
              E-MAIL
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-2 h-11 w-full border border-white/10 bg-[#0c0c0c] px-3 text-[12px] text-white outline-none focus:border-[#d52b27]"
              />
            </label>
            <label className="block text-[9px] font-bold tracking-[0.16em] text-[#888]">
              SENHA
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-2 h-11 w-full border border-white/10 bg-[#0c0c0c] px-3 text-[12px] text-white outline-none focus:border-[#d52b27]"
              />
            </label>
            {error && <p role="alert" className="border border-[#d52b27]/30 p-3 text-[11px] leading-5 text-[#e36b67]">{error}</p>}
            <button type="submit" disabled={pending} className="h-11 w-full bg-[#d52b27] text-[10px] font-bold tracking-wider text-white hover:bg-[#b92220] disabled:opacity-50">
              {pending ? "ENTRANDO…" : "ENTRAR"}
            </button>
          </form>
        )}
        <p className="mt-7 border-t border-white/[0.07] pt-5 text-[10px] leading-5 text-[#666]">Cadastro público desativado na interface. Crie o usuário proprietário pelo painel de autenticação do Supabase.</p>
      </section>
    </main>
  );
}
