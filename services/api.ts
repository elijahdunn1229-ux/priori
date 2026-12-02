const API_BASE_URL = "http://127.0.0.1:8000";

export type BackendHealth = {
  status: "healthy";
  service: string;
  environment: string;
  version: string;
};

export async function getBackendHealth(): Promise<BackendHealth> {
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 5000);

  try {
    const response = await fetch(
      `${API_BASE_URL}/health`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        signal: controller.signal,
      }
    );

    if (!response.ok) {
      throw new Error(`Backend returned ${response.status}`);
    }

    const data = await response.json();

    if (
      data.status !== "healthy" ||
      data.service !== "priori-api" ||
      typeof data.environment !== "string" ||
      typeof data.version !== "string"
    ) {
      throw new Error("Invalid backend response");
    }

    return data as BackendHealth;
  } finally {
    clearTimeout(timeout);
  }
}
