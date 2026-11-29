function ActionButton({ text, onClick }) {
  return (
    <button
      onClick={onClick}
      type="button"
      className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#ec7195] to-[#858df4] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#ec7195]/20 transition hover:opacity-95 active:scale-95"
    >
      {text}
    </button>
  );
}

export default ActionButton;
