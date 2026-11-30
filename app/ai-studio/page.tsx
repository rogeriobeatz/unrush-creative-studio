"use client";

import { useState, type FormEvent } from "react";
import { ArrowSquareOut, ImageSquare, LockKey, Sparkle } from "@phosphor-icons/react";

const MODELS = [
  { id: "gpt-image-2-text-to-image", name: "GPT Image 2", note: "Geração visual e composição" },
  { id: "flux-2/pro-text-to-image", name: "FLUX.2 Pro", note: "Fotografia e acabamento realista" },
  { id: "qwen3/text-to-image", name: "Qwen 3", note: "Direção visual e tipografia" },
] as const;

const RATIOS_BY_MODEL: Record<ModelId, string[]> = {
  "gpt-image-2-text-to-image": ["1:1", "9:16", "16:9", "4:3", "3:4"],
  "flux-2/pro-text-to-image": ["1:1", "3:2", "2:3", "4:3", "3:4", "16:9", "9:16"],
  "qwen3/text-to-image": ["1:1", "3:2", "2:3", "4:3", "3:4", "16:9", "9:16"],
};

type ModelId = (typeof MODELS)[number]["id"];
type TaskStatus = "waiting" | "queuing" | "generating" | "success" | "fail";

export default function AIStudioPage() {
  const [accessCode, setAccessCode] = useState("");
  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState<ModelId>("gpt-image-2-text-to-image");
  const [aspectRatio, setAspectRatio] = useState("1:1");
  const [resolution, setResolution] = useState("1K");
  const [taskId, setTaskId] = useState("");
  const [status, setStatus] = useState<TaskStatus | "idle">("idle");
  const [progress, setProgress] = useState<number | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const availableRatios = RATIOS_BY_MODEL[model];


  async function requestStatus(id: string, code: string) {
    const response = await fetch(`/api/ai/status?taskId=${encodeURIComponent(id)}`, {
      headers: { "x-studio-access-code": code },
      cache: "no-store",
    });
    const data = (await response.json()) as {
      state?: TaskStatus;
      progress?: number | null;
      resultUrls?: string[];
      error?: string | null;
    };
    if (!response.ok) throw new Error(data.error || "Falha ao consultar a geração.");
    return data;
  }

  async function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setImages([]);
    setTaskId("");
    setProgress(null);

    if (!accessCode.trim()) {
      setError("Informe o código de acesso do Studio.");
      return;
    }
    if (prompt.trim().length < 3) {
      setError("Escreva uma descrição para começar.");
      return;
    }

    setSubmitting(true);
    setStatus("waiting");

    try {
      const response = await fetch("/api/ai/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-studio-access-code": accessCode,
        },
        body: JSON.stringify({ prompt, model, aspectRatio, resolution }),
      });
      const data = (await response.json()) as { taskId?: string; error?: string };
      if (!response.ok || !data.taskId) {
        throw new Error(data.error || "Não foi possível iniciar a geração.");
      }

      setTaskId(data.taskId);
      const delays = [2000, 3000, 5000, 8000, 10000, 10000, 10000, 10000, 10000, 10000, 10000, 10000];
      for (const delay of delays) {
        await new Promise((resolve) => window.setTimeout(resolve, delay));
        const result = await requestStatus(data.taskId, accessCode);
        const nextStatus = result.state || "generating";
        setStatus(nextStatus);
        setProgress(result.progress ?? null);

        if (nextStatus === "success") {
          if (!result.resultUrls?.length) {
            throw new Error("A KIE concluiu a tarefa, mas não retornou URLs de imagem.");
          }
          setImages(result.resultUrls);
          return;
        }
        if (nextStatus === "fail") {
          throw new Error(result.error || "A KIE não conseguiu concluir esta geração.");
        }
      }
      setError("A geração continua em processamento. Use o ID da tarefa para consultar novamente.");
    } catch (cause) {
      setStatus("fail");
      setError(cause instanceof Error ? cause.message : "Ocorreu um erro inesperado.");
    } finally {
      setSubmitting(false);
    }
  }

  const statusLabel = {
    idle: "PRONTO PARA CRIAR",
    waiting: "NA FILA",
    queuing: "NA FILA",
    generating: "GERANDO",
    success: "CONCLUÍDO",
    fail: "FALHA",
  }[status];

  return (
    <div className="mx-auto max-w-[1450px] px-5 py-9 sm:px-9 sm:py-12">
      <div className="mb-9">
        <div className="mb-4 flex items-center gap-2">
          <span className="h-px w-6 bg-[#d52b27]" />
          <span className="text-[9px] font-bold tracking-[0.25em] text-[#d52b27]">UNRUSH INTELLIGENCE</span>
        </div>
        <h1 className="text-3xl font-black tracking-[-0.06em] text-white sm:text-5xl">
          AI <span className="text-[#d52b27]">Studio.</span>
        </h1>
        <p className="mt-3 max-w-xl text-[12px] leading-6 text-[#777]">
          Transforme direção criativa em imagem. Escolha o modelo, descreva a ideia e comece a criar.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(340px,0.85fr)]">
        <form onSubmit={handleGenerate} className="border border-white/[0.08] bg-[#111] p-5 sm:p-7">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">Nova geração</h2>
            <span className="flex items-center gap-2 text-[9px] tracking-wider text-[#777]"><Sparkle size={14} /> POWERED BY KIE</span>
          </div>

          <label className="mb-2 block text-[9px] font-bold tracking-[0.16em] text-[#888]" htmlFor="kie-access">CÓDIGO DE ACESSO</label>
          <div className="mb-6 flex items-center gap-3 border border-white/10 bg-[#0b0b0b] px-3">
            <LockKey size={16} className="text-[#666]" />
            <input id="kie-access" type="password" autoComplete="current-password" value={accessCode} onChange={(event) => setAccessCode(event.target.value)} placeholder="Código privado do Studio" className="h-11 min-w-0 flex-1 bg-transparent text-[12px] text-white outline-none placeholder:text-[#555]" />
          </div>

          <label className="mb-2 block text-[9px] font-bold tracking-[0.16em] text-[#888]" htmlFor="kie-model">MODELO DE IMAGEM</label>
          <select id="kie-model" value={model} onChange={(event) => { setModel(event.target.value as ModelId); setAspectRatio("1:1"); }} className="mb-6 h-12 w-full border border-white/10 bg-[#0b0b0b] px-3 text-[12px] text-white outline-none focus:border-[#d52b27]">
            {MODELS.map((item) => <option key={item.id} value={item.id}>{item.name} — {item.note}</option>)}
          </select>

          <label className="mb-2 block text-[9px] font-bold tracking-[0.16em] text-[#888]" htmlFor="kie-prompt">DIREÇÃO CRIATIVA / PROMPT</label>
          <textarea id="kie-prompt" value={prompt} onChange={(event) => setPrompt(event.target.value)} maxLength={4000} rows={7} placeholder="Descreva a imagem com clareza. Inclua composição, enquadramento, materiais, iluminação, atmosfera e o que deve ser evitado..." className="mb-2 w-full resize-y border border-white/10 bg-[#0b0b0b] p-4 text-[12px] leading-6 text-white outline-none placeholder:text-[#555] focus:border-[#d52b27]" />
          <div className="mb-6 text-right text-[9px] text-[#555]">{prompt.length}/4000</div>

          <div className="mb-7 grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-[9px] font-bold tracking-[0.16em] text-[#888]" htmlFor="kie-ratio">PROPORÇÃO</label>
              <select id="kie-ratio" value={aspectRatio} onChange={(event) => setAspectRatio(event.target.value)} className="h-11 w-full border border-white/10 bg-[#0b0b0b] px-3 text-[12px] text-white outline-none focus:border-[#d52b27]">
                {availableRatios.map((ratio) => <option key={ratio} value={ratio}>{ratio}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-[9px] font-bold tracking-[0.16em] text-[#888]" htmlFor="kie-resolution">RESOLUÇÃO</label>
              <select id="kie-resolution" value={resolution} onChange={(event) => setResolution(event.target.value)} className="h-11 w-full border border-white/10 bg-[#0b0b0b] px-3 text-[12px] text-white outline-none focus:border-[#d52b27]" disabled={model === "gpt-image-2-text-to-image"}>
                <option value="1K">1K</option>
                <option value="2K">2K</option>
              </select>
              {model === "gpt-image-2-text-to-image" && <p className="mt-1 text-[9px] text-[#555]">Resolução gerenciada pelo modelo</p>}
            </div>
          </div>

          {error && <p role="alert" className="mb-4 border border-[#d52b27]/30 bg-[#d52b27]/[0.08] p-3 text-[11px] leading-5 text-[#f18b85]">{error}</p>}

          <button type="submit" disabled={submitting} className="flex h-12 w-full items-center justify-center gap-3 bg-[#d52b27] text-[10px] font-bold tracking-[0.16em] text-white transition hover:bg-[#b92220] disabled:cursor-wait disabled:opacity-60">
            <Sparkle size={17} /> {submitting ? "CRIANDO IMAGEM..." : "GERAR IMAGEM"}
          </button>
          <p className="mt-3 text-center text-[9px] leading-5 text-[#555]">Cada geração consome créditos da sua conta KIE. Confira os custos no painel da KIE antes de gerar em escala.</p>
        </form>

        <section className="border border-white/[0.08] bg-[#111] p-5 sm:p-7">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">Resultado</h2>
            <span className="text-[9px] font-bold tracking-[0.14em] text-[#d52b27]">{statusLabel}</span>
          </div>

          {images.length > 0 ? (
            <div className="space-y-4">
              {images.map((url) => (
                <div key={url} className="overflow-hidden border border-white/10 bg-[#080808]">
                  <div className="aspect-square w-full bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url("${url}")` }} />
                  <a href={url} target="_blank" rel="noreferrer" className="flex h-11 items-center justify-center gap-2 border-t border-white/10 text-[10px] font-bold tracking-wider text-white hover:text-[#d52b27]">
                    ABRIR IMAGEM ORIGINAL <ArrowSquareOut size={14} />
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex min-h-[360px] flex-col items-center justify-center border border-dashed border-white/[0.12] bg-[#0b0b0b] px-6 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center border border-white/10 text-[#777]"><ImageSquare size={26} /></div>
              <p className="text-[12px] font-semibold text-white">{submitting ? "A imagem está sendo processada." : "Seu próximo conceito começa aqui."}</p>
              <p className="mt-2 max-w-xs text-[10px] leading-5 text-[#666]">O resultado aparecerá neste espaço assim que a KIE concluir a geração.</p>
              {taskId && <p className="mt-5 break-all font-mono text-[9px] text-[#555]">TASK: {taskId}</p>}
              {progress !== null && <p className="mt-2 text-[9px] text-[#777]">Progresso informado pela KIE: {progress}%</p>}
            </div>
          )}
          <div className="mt-5 border-t border-white/[0.07] pt-4 text-[9px] leading-5 text-[#555]">
            <p>PROCESSAMENTO ASSÍNCRONO / KIE MARKET API</p>
            <p>Os arquivos gerados pela KIE têm retenção temporária. Salve os resultados importantes localmente; a biblioteca permanente será conectada ao banco de dados em uma próxima etapa.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
