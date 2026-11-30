import Link from "next/link";

export default function SetupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0c0c0c] px-5 py-12 text-[#eae9e5]">
      <section className="w-full max-w-2xl border border-white/[0.09] bg-[#111] p-7 sm:p-9">
        <p className="text-[9px] font-bold tracking-[0.25em] text-[#d52b27]">CONFIGURAÇÃO NECESSÁRIA</p>
        <h1 className="mt-3 text-2xl font-black text-white">Conecte o projeto Supabase</h1>
        <p className="mt-3 text-[12px] leading-6 text-[#888]">O Studio protege as rotas privadas e só pode carregar quando as variáveis públicas do seu projeto Supabase estiverem definidas.</p>
        <ol className="mt-7 space-y-4 text-[11px] leading-5 text-[#aaa]">
          <li><span className="mr-2 font-mono text-[#d52b27]">01</span> Crie um projeto no <a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer" className="text-white underline underline-offset-4">Supabase</a>.</li>
          <li><span className="mr-2 font-mono text-[#d52b27]">02</span> Aplique a migration <code className="text-white">supabase/migrations/20261130180000_initial_schema.sql</code> pelo SQL Editor ou Supabase CLI.</li>
          <li><span className="mr-2 font-mono text-[#d52b27]">03</span> Copie URL e publishable key do projeto para <code className="text-white">.env.local</code>, usando o formato do arquivo <code className="text-white">.env.example</code>.</li>
          <li><span className="mr-2 font-mono text-[#d52b27]">04</span> Cadastre a conta proprietária em Authentication → Users e desative novos cadastros públicos.</li>
          <li><span className="mr-2 font-mono text-[#d52b27]">05</span> Configure as mesmas variáveis nos ambientes Production, Preview e Development da Vercel e faça um novo deploy.</li>
        </ol>
        <div className="mt-7 border border-white/[0.07] bg-[#0c0c0c] p-4 font-mono text-[10px] leading-6 text-[#aaa]">
          NEXT_PUBLIC_SUPABASE_URL=https://…supabase.co<br />
          NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_…
        </div>
        <p className="mt-5 text-[10px] leading-5 text-[#666]">Nunca use uma service-role key no navegador ou em variáveis NEXT_PUBLIC. Não compartilhe chaves privadas no chat.</p>
        <Link href="/login" className="mt-7 inline-flex h-10 items-center bg-white px-4 text-[10px] font-bold tracking-wider text-black">IR PARA LOGIN</Link>
      </section>
    </main>
  );
}
