function SummaryCard({ title, value, detail, icon, tone = "emerald" }) {
  const toneClass = {
    emerald: "bg-emerald-100 text-emerald-700",
    sky: "bg-sky-100 text-sky-700",
    indigo: "bg-indigo-100 text-indigo-700",
    slate: "bg-slate-900 text-white",
  };

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-start justify-between gap-4">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          {title}
        </p>

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-sm ${
            toneClass[tone] || toneClass.emerald
          }`}
        >
          <span className="material-symbols-outlined text-lg">{icon}</span>
        </div>
      </div>

      <h3 className="text-3xl font-bold text-slate-950">{value}</h3>
      <p className="mt-2 text-sm text-slate-500">{detail}</p>
    </article>
  );
}
export default SummaryCard