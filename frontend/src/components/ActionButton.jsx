function ActionButton({text, onClick}) {
  return (
    <button
      onClick={onClick}
      type="button"
      className="flex items-center justify-center gap-2 rounded-sm bg-emerald-600 py-3 px-8 text-lg font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-95"
    >
      {text}
    </button>
  );
}
export default ActionButton;
