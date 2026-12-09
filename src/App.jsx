import React, { useState, useEffect } from "react"
import { BrowserRouter, Routes, Route } from "react-router-dom"
import Home from "./pages/Home"
import Nopage from "./pages/Nopage"

const App = () => {
  // check localStorage for saved preference, default to dark
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("ui-forge-darkmode")
    return saved !== null ? JSON.parse(saved) : true
  })

  // save preference whenever it changes
  useEffect(() => {
    localStorage.setItem("ui-forge-darkmode", JSON.stringify(darkMode))
  }, [darkMode])

  return (
    <div className={darkMode ? "dark" : ""}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home darkMode={darkMode} setDarkMode={setDarkMode} />} />
          <Route path="*" element={<Nopage />} />
        </Routes>
      </BrowserRouter>
    </div>
  )
}

export default App
