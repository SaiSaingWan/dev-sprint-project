export default function FillCodeQuestion({ question, value, onChange }) {
  const inputVal = value?.text || '';

  const handleChange = (e) => {
    const val = e.target.value;
    const expected = (question.correctAnswer || '').trim().toLowerCase();
    const isCorrect = val.trim().toLowerCase() === expected;

    onChange({
      text: val,
      points: isCorrect ? 10 : 2,
    });
  };

  return (
    <div className="space-y-4">
      <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs md:text-sm font-mono text-emerald-300 overflow-x-auto leading-relaxed">
        <code>{question.codeTemplate}</code>
      </pre>

      <div className="space-y-1.5">
        <label className="text-[11px] uppercase tracking-wider font-bold text-slate-400 block">
          Fill in the missing keyword / command:
        </label>
        <input
          type="text"
          value={inputVal}
          onChange={handleChange}
          placeholder="Type your answer here..."
          className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm font-mono focus:outline-none focus:border-amber-400"
        />
      </div>
    </div>
  );
}