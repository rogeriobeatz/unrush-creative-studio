import { NextResponse } from "next/server";

const KIE_URL = "https://api.kie.ai/api/v1/jobs/createTask";

const MODELS = {
  "gpt-image-2-text-to-image": "gpt-image-2-text-to-image",
  "flux-2/pro-text-to-image": "flux-2/pro-text-to-image",
  "qwen3/text-to-image": "qwen3/text-to-image",
} as const;

type ModelId = keyof typeof MODELS;

type GenerateBody = {
  prompt?: string;
  model?: ModelId;
  aspectRatio?: string;
  resolution?: string;
};

function authorized(request: Request) {
  const expected = process.env.KIE_STUDIO_ACCESS_CODE;
  const received = request.headers.get("x-studio-access-code");
  return Boolean(expected && received && received === expected);
}

export async function POST(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json(
      { error: "Código de acesso inválido ou não configurado." },
      { status: 401 },
    );
  }

  const apiKey = process.env.KIE_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "A integração ainda não foi configurada. Defina KIE_API_KEY na Vercel." },
      { status: 503 },
    );
  }

  let body: GenerateBody;
  try {
    body = (await request.json()) as GenerateBody;
  } catch {
    return NextResponse.json({ error: "Corpo da solicitação inválido." }, { status: 400 });
  }

  const prompt = body.prompt?.trim();
  const model = body.model;

  if (!prompt || prompt.length < 3 || prompt.length > 4000) {
    return NextResponse.json(
      { error: "Descreva a imagem com pelo menos 3 e no máximo 4.000 caracteres." },
      { status: 400 },
    );
  }

  if (!model || !Object.prototype.hasOwnProperty.call(MODELS, model)) {
    return NextResponse.json({ error: "Modelo não suportado." }, { status: 400 });
  }

  const aspectRatio = body.aspectRatio || "1:1";
  const resolution = body.resolution || "1K";

  if (
    model === "gpt-image-2-text-to-image" &&
    !["auto", "1:1", "9:16", "16:9", "4:3", "3:4"].includes(aspectRatio)
  ) {
    return NextResponse.json(
      { error: "Proporção não suportada pelo GPT Image 2. Escolha 1:1, 9:16, 16:9, 4:3 ou 3:4." },
      { status: 400 },
    );
  }

  let input: Record<string, string | boolean>;
  if (model === "qwen3/text-to-image") {
    input = {
      prompt,
      image_size: aspectRatio,
      resolution,
      output_format: "png",
      prompt_extend: true,
      nsfw_checker: true,
    };
  } else if (model === "flux-2/pro-text-to-image") {
    input = {
      prompt,
      aspect_ratio: aspectRatio,
      resolution,
      nsfw_checker: true,
    };
  } else {
    input = {
      prompt,
      aspect_ratio: aspectRatio,
    };
  }

  try {
    const response = await fetch(KIE_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ model: MODELS[model], input }),
      cache: "no-store",
    });

    const responseText = await response.text();
    let payload: {
      code?: number;
      msg?: string;
      data?: { taskId?: string };
    } | null = null;

    try {
      payload = JSON.parse(responseText) as typeof payload;
    } catch {
      payload = null;
    }

    if (!response.ok || payload?.code !== 200 || !payload.data?.taskId) {
      const upstreamCode = payload?.code;
      const message =
        payload?.msg ||
        (responseText.trim().startsWith("<")
          ? "A KIE retornou uma resposta inesperada. Verifique a chave e a disponibilidade da API."
          : responseText.slice(0, 500).trim()) ||
        "A KIE não aceitou a solicitação.";

      console.error("[KIE createTask]", {
        httpStatus: response.status,
        upstreamCode: upstreamCode ?? null,
        model,
        message,
      });

      const status =
        upstreamCode === 402 || response.status === 402
          ? 402
          : upstreamCode === 429 || response.status === 429
            ? 429
            : upstreamCode === 400 || response.status === 400
              ? 400
              : 502;

      return NextResponse.json(
        {
          error: message,
          upstreamStatus: response.status,
          upstreamCode: upstreamCode ?? null,
        },
        { status },
      );
    }

    return NextResponse.json({ taskId: payload.data.taskId, model });
  } catch (error) {
    console.error("[KIE createTask] Network or response error:", error);
    return NextResponse.json(
      { error: "Não foi possível conectar à KIE. Verifique a conexão e tente novamente." },
      { status: 502 },
    );
  }
}
