"use client";

import { apply, usePersonal } from "../store/personal-store";
import { isFavorite, toggleFavorite } from "../utils/state";

type FavoriteButtonProps = {
  destinationId: string;
  destinationName: string;
  variant?: "icon" | "text";
};

function Heart({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <path
        d="M12 20.5s-7.5-4.6-9.2-9.3C1.7 8 3.6 5 6.8 5c1.9 0 3.5 1 4.2 2.4h2C13.7 6 15.3 5 17.2 5c3.2 0 5.1 3 4 6.2-1.7 4.7-9.2 9.3-9.2 9.3Z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FavoriteButton({ destinationId, destinationName, variant = "icon" }: FavoriteButtonProps) {
  const { ready, data } = usePersonal();
  const saved = ready && isFavorite(data, destinationId);
  const onClick = () => {
    apply((state) => toggleFavorite(state, destinationId));
  };

  if (variant === "text") {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={!ready}
        aria-pressed={saved}
        className="inline-flex min-h-12 items-center gap-2 rounded-md border border-ink/40 bg-white px-5 font-semibold transition-colors duration-(--duration-fast) hover:border-ink disabled:cursor-wait disabled:text-ink/60"
      >
        <span className="text-terracotta-deep">
          <Heart filled={saved} />
        </span>
        {saved ? "Guardado nos favoritos" : "Guardar nos favoritos"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!ready}
      aria-pressed={saved}
      aria-label={`Guardar ${destinationName} nos favoritos`}
      className="grid size-11 place-items-center rounded-full bg-white/95 text-terracotta-deep transition-colors duration-(--duration-fast) hover:bg-white disabled:cursor-wait disabled:text-ink/40"
    >
      <Heart filled={saved} />
    </button>
  );
}
