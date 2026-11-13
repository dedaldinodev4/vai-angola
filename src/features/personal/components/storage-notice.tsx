import type { StorageIssue } from "../types";

const MESSAGES: Record<StorageIssue, string> = {
  corrupt:
    "Alguns dados guardados neste navegador estavam danificados e foram ignorados. Tentámos guardar uma cópia dos dados originais.",
  "unsupported-version":
    "Os dados guardados vêm de uma versão mais recente da aplicação e não foram carregados. Tentámos guardar uma cópia.",
  unavailable:
    "Este navegador não permite guardar dados. Favoritos e roteiros só duram até recarregares a página.",
  "write-failed":
    "Não foi possível guardar a última alteração (armazenamento cheio ou bloqueado). Os dados só ficam nesta sessão.",
};

export function StorageNotice({ issue }: { issue: StorageIssue | null }) {
  if (!issue) return null;
  return (
    <p role="status" className="mb-8 max-w-2xl border-l-4 border-terracotta-deep bg-white px-4 py-3 text-ink/90">
      {MESSAGES[issue]}
    </p>
  );
}
