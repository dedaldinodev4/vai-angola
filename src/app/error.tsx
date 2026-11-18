"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Container } from "@/components/layout/container";
import { primaryButtonClass, textLinkClass } from "@/components/ui/styles";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    // Sem serviço de monitorização: regista só na consola (não mostramos detalhes ao utilizador).
    console.error(error);
  }, [error]);

  return (
    <Container className="py-20 md:py-32">
      <h1 className="max-w-3xl">Algo correu mal</h1>
      <p className="mt-6 max-w-xl text-lg text-ink/80">
        Não conseguimos carregar esta página. Podes tentar outra vez ou voltar ao início.
      </p>
      <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
        <button type="button" onClick={() => retry()} className={primaryButtonClass}>
          Tentar outra vez
        </button>
        <Link href="/" className={textLinkClass}>
          Voltar ao início
        </Link>
      </div>
    </Container>
  );
}
