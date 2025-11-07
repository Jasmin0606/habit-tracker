import { useNavigate } from "react-router-dom";

export default function HabitCard({ habit, onToggle, onDelete }) {
  const navigate = useNavigate();

  const formatFrequency = (frequency) => {
    if (!frequency) return '';
    const { type, count } = frequency;
    const c = Number(count) || 1;
    switch (type) {
      case 'per_day':
        return c === 1 ? 'Daily' : `${c}× / day`;
      case 'per_week':
        return c === 1 ? 'Weekly' : `${c}× / week`;
      case 'per_month':
        return c === 1 ? 'Monthly' : `${c}× / month`;
      case 'per_quarter':
        return c === 1 ? 'Quarterly' : `${c}× / quarter`;
      case 'per_half_year':
        return c === 1 ? 'Half-yearly' : `${c}× / half-year`;
      case 'per_year':
        return c === 1 ? 'Yearly' : `${c}× / year`;
      default:
        return `${c}× / ${type}`;
    }
  };

  const isoKey = (d) => d.toISOString().split('T')[0];

  const getPeriodProgress = (habit) => {
    const freq = habit.frequency || { type: 'per_day', count: 1 };
    const needed = Number(freq.count) || 1;
    const today = new Date();

    const dayCount = (d) => Number(habit.history?.[isoKey(d)] || 0);

    if (freq.type === 'per_day') {
      return { label: 'Today', total: dayCount(today), needed };
    }

    if (freq.type === 'per_week') {
      const d = new Date(today);
      const day = d.getDay();
      const monday = new Date(d);
      const diffToMonday = (day + 6) % 7;
      monday.setDate(d.getDate() - diffToMonday);
      let total = 0;
      for (let i = 0; i < 7; i++) {
        const dt = new Date(monday);
        dt.setDate(monday.getDate() + i);
        total += dayCount(dt);
      }
      return { label: 'This week', total, needed };
    }

    if (freq.type === 'per_month') {
      const year = today.getFullYear();
      const month = today.getMonth();
      let total = 0;
      const start = new Date(year, month, 1);
      const end = new Date(year, month + 1, 0);
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        total += dayCount(d);
      }
      return { label: 'This month', total, needed };
    }

    if (freq.type === 'per_quarter') {
      const month = today.getMonth();
      const quarterStartMonth = Math.floor(month / 3) * 3;
      const year = today.getFullYear();
      const start = new Date(year, quarterStartMonth, 1);
      const end = new Date(year, quarterStartMonth + 3, 0);
      let total = 0;
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        total += dayCount(d);
      }
      return { label: 'This quarter', total, needed };
    }

    if (freq.type === 'per_half_year') {
      const month = today.getMonth();
      const halfStartMonth = month < 6 ? 0 : 6;
      const year = today.getFullYear();
      const start = new Date(year, halfStartMonth, 1);
      const end = new Date(year, halfStartMonth + 6, 0);
      let total = 0;
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        total += dayCount(d);
      }
      return { label: 'This half-year', total, needed };
    }

    if (freq.type === 'per_year') {
      const year = today.getFullYear();
      const start = new Date(year, 0, 1);
      const end = new Date(year, 11, 31);
      let total = 0;
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        total += dayCount(d);
      }
      return { label: 'This year', total, needed };
    }

    return { label: 'Period', total: 0, needed };
  };

  const handleCardClick = (e) => {
    // Prevent navigation if clicking checkbox or delete button
    if (e.target.closest('button')) {
      return;
    }
    navigate(`/habit/${habit.id}`);
  };

  const progress = getPeriodProgress(habit);

  return (
    <div 
      className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow flex justify-between items-center cursor-pointer hover:shadow-lg transition-shadow"
      onClick={handleCardClick}
    >
      <div>
        <h3 className="text-lg font-medium">{habit.name}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Streak: {habit.streak} days
        </p>
        {habit.frequency && (
          <p className="text-xs text-gray-400 mt-1">
            {formatFrequency(habit.frequency)}
          </p>
        )}
        {progress && (
          <p className="text-xs text-gray-400 mt-1">{progress.label}: {progress.total}/{progress.needed}</p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1 bg-gray-50 dark:bg-gray-700 px-2 py-1 rounded">
          <button
            onClick={(e) => { e.stopPropagation(); onToggle(habit.id, -1); }}
            className="text-sm px-2 py-1 bg-gray-200 dark:bg-gray-600 rounded disabled:opacity-50"
            aria-label="decrease"
            disabled={(habit.history ? (habit.history[new Date().toISOString().split('T')[0]] || 0) : 0) <= 0}
          >
            −
          </button>
          <span className="text-sm w-6 text-center">{habit.history ? (habit.history[new Date().toISOString().split('T')[0]] || 0) : 0}</span>
          <button
            onClick={(e) => { e.stopPropagation(); onToggle(habit.id, 1); }}
            className="text-sm px-2 py-1 bg-blue-200 dark:bg-blue-600 rounded disabled:opacity-50"
            aria-label="increase"
            disabled={progress.total >= progress.needed}
          >
            +
          </button>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(habit.id); }}
          className="text-red-500 hover:text-red-700"
        >
          🗑
        </button>
      </div>
    </div>
  );
}
