import React from "react"
import { Link } from "react-router-dom"

const Nopage = () => {
  return (
    <div className="min-h-screen bg-[#0e0e10] flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-[80px] font-bold text-blue-400 leading-none">404</h1>
        <p className="text-gray-400 mt-3 text-base">Oops! Page not found.</p>
        <Link
          to="/"
          className="mt-6 inline-block px-6 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:opacity-80 transition-all"
        >
          Go back home
        </Link>
      </div>
    </div>
  )
}

export default Nopage
