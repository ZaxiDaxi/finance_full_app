function SummaryCard({ title, value, detail, icon, tone = "emerald" }) {
  const toneClass = {
    emerald:
      "bg-[#ec7195]/15 text-[var(--mw-pink-text)] border border-[#ec7195]/20",
    sky: "bg-[#858df4]/15 text-[var(--mw-blue-text)] border border-[#858df4]/20",
    indigo:
      "bg-[#a88beb]/15 text-[var(--mw-purple-text)] border border-[#a88beb]/20",
    slate:
      "bg-[#52b788]/15 text-[var(--mw-positive)] border border-[#52b788]/20",
  };

  return (
    <article className="mw-card flex flex-col justify-between p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--mw-text-muted)]">
          {title}
        </p>

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${
            toneClass[tone] || toneClass.emerald
          }`}
        >
          <span className="material-symbols-outlined text-lg">{icon}</span>
        </div>
      </div>

      <div>
        <h3 className="text-3xl font-extrabold tracking-tight text-[var(--mw-text)]">
          {value}
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-[var(--mw-text-subtle)]">
          {detail}
        </p>
      </div>
    </article>
  );
}

export default SummaryCard;
