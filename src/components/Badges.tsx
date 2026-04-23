export function BadgeBestseller() {
  return (
    <span className="inline-flex items-center gap-0.5 rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-bold text-yellow-800">
      ⭐ Top
    </span>
  );
}

export function BadgeNovo() {
  return (
    <span className="inline-flex items-center gap-0.5 rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-700">
      🔥 Novo
    </span>
  );
}

export function BadgeDesconto({ percent }: { percent: number }) {
  return (
    <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-bold text-green-800">
      -{percent}%
    </span>
  );
}
