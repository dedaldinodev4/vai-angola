export type SiteConfig = {
  url: string;
  allowIndexing: boolean;
};


export function resolveSiteConfig(env: Record<string, string | undefined>): SiteConfig {
  let url = "http://localhost:3000";
  const raw = env.SITE_URL?.trim();
  if (raw) {
    try {
      const parsed = new URL(raw);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        url = parsed.origin + parsed.pathname.replace(/\/+$/, "");
      }
    } catch {
      // URL inválido: mantém o padrão.
    }
  }
  return { url, allowIndexing: env.ALLOW_INDEXING === "true" };
}

export const site = resolveSiteConfig(process.env);
