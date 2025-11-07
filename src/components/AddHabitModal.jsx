import { useState } from "react";

export default function AddHabitModal({ onAdd, onClose }) {
  const [habitName, setHabitName] = useState("");
  const [freqType, setFreqType] = useState("per_day");
  const [freqCount, setFreqCount] = useState(1);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!habitName.trim()) return;
    const frequency = { type: freqType, count: Number(freqCount) || 1 };
    onAdd(habitName.trim(), frequency);
    setHabitName("");
    setFreqType("per_day");
    setFreqCount(1);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex justify-center items-center">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg w-80">
        <h2 className="text-xl font-semibold mb-4">Add New Habit</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Enter habit name"
            value={habitName}
            onChange={(e) => setHabitName(e.target.value)}
            className="w-full p-2 border rounded mb-3 dark:bg-gray-700 dark:border-gray-600"
          />
          <div className="mb-3">
            <label className="block text-sm mb-1">Frequency</label>
            <div className="flex gap-2">
              <select
                value={freqType}
                onChange={(e) => setFreqType(e.target.value)}
                className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
              >
                <option value="per_day">Per day</option>
                <option value="per_week">Per week</option>
                <option value="per_month">Per month</option>
                <option value="per_quarter">Per quarter</option>
                <option value="per_half_year">Per half-year</option>
                <option value="per_year">Per year</option>
              </select>
              <input
                type="number"
                min={1}
                value={freqCount}
                onChange={(e) => setFreqCount(e.target.value)}
                className="w-20 p-2 border rounded text-center dark:bg-gray-700 dark:border-gray-600"
                aria-label="frequency count"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">Use the count for "x per ..." (e.g. 3 per week).</p>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1 border rounded dark:border-gray-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Add
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
