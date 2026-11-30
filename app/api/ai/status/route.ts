import { NextResponse } from "next/server";

function authorized(request: Request) {
  const expected = process.env.KIE_STUDIO_ACCESS_CODE;
  const received = request.headers.get("x-studio-access-code");
  return Boolean(expected && received && received === expected);
}

function parseResultUrls(value: unknown): string[] {
  if (typeof value !== "string") return [];
  try {
    const parsed = JSON.parse(value) as { resultUrls?: unknown };
    return Array.isArray(parsed.resultUrls)
      ? parsed.resultUrls.filter((url): url is string => typeof url === "string")
      : [];
  } catch {
    return [];
  }
}

export async function GET(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "Código de acesso inválido." }, { status: 401 });
  }

  const apiKey = process.env.KIE_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "KIE_API_KEY não configurada." }, { status: 503 });
  }

  const taskId = new URL(request.url).searchParams.get("taskId");
  if (!taskId || taskId.length > 200) {
    return NextResponse.json({ error: "taskId inválido." }, { status: 400 });
  }

  try {
    const response = await fetch(
      `https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${encodeURIComponent(taskId)}`,
      {
        headers: { Authorization: `Bearer ${apiKey}` },
        cache: "no-store",
      },
    );

    const payload = (await response.json()) as {
      code?: number;
      msg?: string;
      data?: {
        taskId?: string;
        state?: string;
        progress?: number;
        resultJson?: string;
        failMsg?: string;
        failCode?: string;
      };
    };

    if (!response.ok || payload.code !== 200 || !payload.data) {
      return NextResponse.json(
        { error: payload.msg || "Não foi possível consultar a tarefa." },
        { status: 502 },
      );
    }

    return NextResponse.json({
      taskId: payload.data.taskId,
      state: payload.data.state,
      progress: payload.data.progress ?? null,
      resultUrls: parseResultUrls(payload.data.resultJson),
      error: payload.data.failMsg || payload.data.failCode || null,
    });
  } catch {
    return NextResponse.json(
      { error: "Falha ao consultar o processamento na KIE." },
      { status: 502 },
    );
  }
}
