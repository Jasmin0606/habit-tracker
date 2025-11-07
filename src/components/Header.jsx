export default function Header({ onToggleTheme, theme }) {
    return (
        <header className="flex justify-between items-center px-6 py-4 shadow bg-white dark:bg-gray-800">
            <h1 className="text-2xl font-bold">🧘 Habit Tracker</h1>
            <button
                onClick={onToggleTheme}
                className="px-3 py-1 rounded-lg border dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-700"
            >
                {theme === "light" ? "🌙" : "☀️"}
            </button>
        </header>
    );
}