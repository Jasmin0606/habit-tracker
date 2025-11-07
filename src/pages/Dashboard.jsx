import { useState } from "react";
import HabitCard from "../components/HabitCard";
import AddHabitModal from "../components/AddHabitModal";
import useLocalStorage from "../hooks/useLocalStorage";
import { create } from "framer-motion/m";

export default function Dashboard() {
  const [habits, setHabits] = useLocalStorage("habits", []);
  const [showModal, setShowModal] = useState(false);

  // delta: +1 to add a completion, -1 to remove one
  const toggleHabit = (id, delta = 1) => {
    const Today = new Date();
    const todayKey = Today.toISOString().split('T')[0];
    setHabits(
      habits.map((habit) => {
        if (habit.id !== id) return habit;
        const prev = habit.history || {};
        const prevCount = Number(prev[todayKey] || 0);
        let newCount = prevCount + delta;
        // enforce per-day cap if configured
        const freq = habit.frequency || { type: 'per_day', count: 1 };
        if (freq.type === 'per_day') {
          const maxPerDay = Number(freq.count) || 1;
          if (newCount > maxPerDay) newCount = maxPerDay;
        }
        if (newCount < 0) newCount = 0;
        const newHistory = { ...prev };
        if (newCount === 0) {
          delete newHistory[todayKey];
        } else {
          newHistory[todayKey] = newCount;
        }
        const newStreak = calculateStreak(newHistory, habit.frequency);
        return {
          ...habit,
          completed: newCount > 0,
          history: newHistory,
          streak: newStreak,
        };
      })
    );
  };

  // Determine if a given period ending at `endDate` satisfies the frequency requirement
  const isPeriodMet = (history, endDate, frequency) => {
    const freq = frequency || { type: 'per_day', count: 1 };
    const countNeeded = Number(freq.count) || 1;
    const isoKey = (d) => d.toISOString().split('T')[0];

    const dayCount = (d) => Number(history[isoKey(d)] || 0);

    const type = freq.type || 'per_day';
    if (type === 'per_day') {
      return dayCount(endDate) >= countNeeded;
    }

    if (type === 'per_week') {
      const d = new Date(endDate);
      const day = d.getDay(); // 0(Sun)-6
      const monday = new Date(d);
      const diffToMonday = (day + 6) % 7;
      monday.setDate(d.getDate() - diffToMonday);
      let total = 0;
      for (let i = 0; i < 7; i++) {
        const dt = new Date(monday);
        dt.setDate(monday.getDate() + i);
        total += dayCount(dt);
      }
      return total >= countNeeded;
    }

    if (type === 'per_month') {
      const year = endDate.getFullYear();
      const month = endDate.getMonth();
      let total = 0;
      const start = new Date(year, month, 1);
      const end = new Date(year, month + 1, 0);
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        total += dayCount(d);
      }
      return total >= countNeeded;
    }

    if (type === 'per_quarter') {
      const month = endDate.getMonth();
      const quarterStartMonth = Math.floor(month / 3) * 3;
      const year = endDate.getFullYear();
      const start = new Date(year, quarterStartMonth, 1);
      const end = new Date(year, quarterStartMonth + 3, 0);
      let total = 0;
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        total += dayCount(d);
      }
      return total >= countNeeded;
    }

    if (type === 'per_half_year') {
      const month = endDate.getMonth();
      const halfStartMonth = month < 6 ? 0 : 6;
      const year = endDate.getFullYear();
      const start = new Date(year, halfStartMonth, 1);
      const end = new Date(year, halfStartMonth + 6, 0);
      let total = 0;
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        total += dayCount(d);
      }
      return total >= countNeeded;
    }

    if (type === 'per_year') {
      const year = endDate.getFullYear();
      const start = new Date(year, 0, 1);
      const end = new Date(year, 11, 31);
      let total = 0;
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        total += dayCount(d);
      }
      return total >= countNeeded;
    }

    return false;
  };

  // Calculate consecutive periods (based on frequency) met up to today
  const calculateStreak = (history, frequency) => {
    const freq = frequency || { type: 'per_day', count: 1 };
    let streak = 0;
    let cursor = new Date();
    // We'll check up to 365 periods to avoid infinite loops
    for (let i = 0; i < 365; i++) {
      if (isPeriodMet(history, cursor, freq)) {
        streak++;
      } else {
        break;
      }

      // move cursor back one period
      const type = freq.type;
      if (type === 'per_day') {
        cursor.setDate(cursor.getDate() - 1);
      } else if (type === 'per_week') {
        cursor.setDate(cursor.getDate() - 7);
      } else if (type === 'per_month') {
        cursor.setMonth(cursor.getMonth() - 1);
      } else if (type === 'per_quarter') {
        cursor.setMonth(cursor.getMonth() - 3);
      } else if (type === 'per_half_year') {
        cursor.setMonth(cursor.getMonth() - 6);
      } else if (type === 'per_year') {
        cursor.setFullYear(cursor.getFullYear() - 1);
      } else {
        // unknown type, stop
        break;
      }
    }
    return streak;
  };

  const addHabit = (habitName, frequency) => {
    const newHabit = {
      id: Date.now(),
      name: habitName,
      completed: false,
      streak: 0,
      history: {},
      color:'#4b4adb',
      frequency: frequency || { type: 'per_day', count: 1 },
      createdAt: new Date().toISOString(),
    };
    setHabits([...habits, newHabit]);
  };

  const deleteHabit = (id) => {
    setHabits(habits.filter((habit) => habit.id !== id));
  };

  return (
    <main className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Today's Habits</h2>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-500 text-white px-3 py-1 rounded-lg hover:bg-blue-600"
        >
          +
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {habits.map((habit) => (
          <HabitCard
            key={habit.id}
            habit={habit}
            onToggle={toggleHabit}
            onDelete={deleteHabit}
          />
        ))}
      </div>

      {showModal && (
        <AddHabitModal onAdd={addHabit} onClose={() => setShowModal(false)} />
      )}
    </main>
  );
}
