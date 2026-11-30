"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function signOut() {
    setPending(true);
    setError("");

    try {
      const { error: signOutError } = await createClient().auth.signOut();
      if (signOutError) throw signOutError;

      router.replace("/login");
      router.refresh();
    } catch (signOutError) {
      setError(signOutError instanceof Error ? signOutError.message : "Não foi possível encerrar a sessão.");
      setPending(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      {error && <span role="alert" className="max-w-48 text-[10px] text-[#e36b67]">{error}</span>}
      <button
        type="button"
        onClick={signOut}
        disabled={pending}
        className="text-[9px] font-bold tracking-wider text-[#777] hover:text-white disabled:opacity-50"
      >
        {pending ? "SAINDO…" : "SAIR"}
      </button>
    </div>
  );
}
