import { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Header from "./components/Header";
import WeeklyProgressChart from "./components/WeeklyProgressChart";
import "./index.css";

function App() {
  const [theme, setTheme] = useState("light");

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
    document.documentElement.classList.toggle("dark");
  };

  return (
    <Router>
      <div className={`min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100`}>
        <Header onToggleTheme={toggleTheme} theme={theme} />      
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/habit/:habitId" element={<WeeklyProgressChart />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App
