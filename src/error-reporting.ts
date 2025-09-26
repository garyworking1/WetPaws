export function installGlobalErrorReporting(endpoint = "/reportError") {
  window.addEventListener("error", (e) => {
    report(endpoint, {
      message: e.message,
      stack: e.error?.stack,
      source: "window.onerror",
    });
  });

  window.addEventListener("unhandledrejection", (e) => {
    const reason: any = e.reason;
    report(endpoint, {
      message: typeof reason === "string" ? reason : reason?.message ?? String(reason),
      stack: reason?.stack,
      source: "unhandledrejection",
    });
  });
}

async function report(url: string, payload: { message: string; stack?: string; source?: string }) {
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true, // send even during unload
      body: JSON.stringify({
        ...payload,
        userAgent: navigator.userAgent,
        time: new Date().toISOString(),
      }),
    });
  } catch {
    // optional: add local queue/retry
  }
}
