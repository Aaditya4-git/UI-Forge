import React from "react"
import { HiSun, HiMoon } from "react-icons/hi2"

const Navbar = ({ darkMode, setDarkMode }) => {
  return (
    <nav
      className={`flex items-center justify-between px-6 md:px-16 h-[65px] border-b transition-colors duration-300 ${
        darkMode
          ? "bg-[#0e0e10] border-gray-800"
          : "bg-white border-gray-200"
      }`}
    >
      {/* logo */}
      <h1 className="text-[20px] font-bold text-blue-400 tracking-tight">
        UI-Forge
      </h1>

      {/* right side icons */}
      <div className="flex items-center gap-3">
        {/* dark / light toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          className={`w-[36px] h-[36px] rounded-xl border flex items-center justify-center transition-all ${
            darkMode
              ? "border-gray-700 text-gray-300 hover:bg-gray-800"
              : "border-gray-300 text-gray-600 hover:bg-gray-100"
          }`}
        >
          {darkMode ? <HiSun size={17} /> : <HiMoon size={17} />}
        </button>
      </div>
    </nav>
  )
}

export default Navbar
