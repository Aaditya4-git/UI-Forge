import React, { useState, useEffect } from "react"
import Navbar from "../components/Navbar"
import Select from "react-select"
import { BsStars } from "react-icons/bs"
import { HiOutlineCode } from "react-icons/hi"
import Editor from "@monaco-editor/react"
import { IoCopyOutline, IoCheckmarkOutline } from "react-icons/io5"
import { FaFileExport } from "react-icons/fa6"
import { ImNewTab } from "react-icons/im"
import { FiRefreshCw } from "react-icons/fi"
import { MdClose, MdHistory, MdDeleteOutline } from "react-icons/md"
import { GoogleGenAI } from "@google/genai"
import { RingLoader } from "react-spinners"
import { toast, ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"

// ─── framework options ────────────────────────────────────────────────────────
const frameworkOptions = [
  { value: "html-css", label: "HTML + CSS" },
  { value: "html-tailwind", label: "HTML + Tailwind CSS" },
  { value: "html-bootstrap", label: "HTML + Bootstrap" },
  { value: "html-css-js", label: "HTML + CSS + JS" },
]

// ─── quick template chips ─────────────────────────────────────────────────────
const quickTemplates = [
  "Navbar with logo and links",
  "Login form with email and password",
  "Pricing card with 3 tiers",
  "Hero section with CTA button",
  "Footer with social links",
  "Testimonial card",
  "Dashboard sidebar",
  "Contact form",
]

// ─── helper: pull code out of markdown code block ────────────────────────────
function extractCode(text) {
  const match = text.match(/```(?:\w+)?\n?([\s\S]*?)```/)
  return match ? match[1].trim() : text.trim()
}

// ─── main component ───────────────────────────────────────────────────────────
const Home = ({ darkMode, setDarkMode }) => {
  const [tab, setTab] = useState(1)                   // 1 = code, 2 = preview
  const [prompt, setPrompt] = useState("")
  const [framework, setFramework] = useState(frameworkOptions[0])
  const [code, setCode] = useState("")
  const [loading, setLoading] = useState(false)
  const [outputReady, setOutputReady] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [showFullscreen, setShowFullscreen] = useState(false)

  // load history from localStorage on first render
  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem("ui-forge-history")
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  // save history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("ui-forge-history", JSON.stringify(history))
  }, [history])

  // ── call the Gemini API ──────────────────────────────────────────────────
  async function callGemini(promptText, frameworkValue) {
    if (!promptText.trim()) {
      toast.error("Please describe your component first")
      return
    }

    setLoading(true)

    try {
      const ai = new GoogleGenAI({
        apiKey: import.meta.env.VITE_GEMINI_API_KEY,
      })

      const result = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `You are an experienced web developer who creates modern, responsive UI components.

Generate a UI component for: ${promptText}
Framework: ${frameworkValue}

Rules:
- Write clean and readable code
- Make it responsive and modern looking
- Add nice hover effects and animations
- Return ONLY the code inside a markdown code block
- Put everything in one single HTML file
- No explanations, no comments, just the code`,
      })

      const generatedCode = extractCode(result.text)
      setCode(generatedCode)
      setOutputReady(true)
      setTab(1)

      // save to history (keep max 10)
      const newEntry = {
        id: Date.now(),
        prompt: promptText,
        framework: frameworkValue,
        code: generatedCode,
        time: new Date().toLocaleString(),
      }
      setHistory((prev) => [newEntry, ...prev].slice(0, 10))

      toast.success("Component generated!")
    } catch (err) {
      console.error(err)
      toast.error("Something went wrong. Check your API key and try again.")
    } finally {
      setLoading(false)
    }
  }

  function handleGenerate() {
    callGemini(prompt, framework.value)
  }

  function handleRegenerate() {
    if (!prompt.trim()) {
      toast.error("No prompt to regenerate from")
      return
    }
    callGemini(prompt, framework.value)
  }

  // load a past history item back into the editor
  function loadHistoryItem(item) {
    setPrompt(item.prompt)
    setCode(item.code)
    const found = frameworkOptions.find((o) => o.value === item.framework)
    setFramework(found || frameworkOptions[0])
    setOutputReady(true)
    setTab(1)
    setShowHistory(false)
    toast.success("Loaded from history")
  }

  function deleteHistoryItem(e, id) {
    e.stopPropagation()
    setHistory((prev) => prev.filter((item) => item.id !== id))
  }

  function clearAllHistory() {
    setHistory([])
    localStorage.removeItem("ui-forge-history")
    toast.success("History cleared")
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      toast.success("Code copied!")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Failed to copy")
    }
  }

  function handleDownload() {
    const blob = new Blob([code], { type: "text/html" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "ui-forge-component.html"
    link.click()
    URL.revokeObjectURL(url)
    toast.success("File downloaded!")
  }

  // ── style helpers (so we don't repeat dark/light class strings everywhere) ─
  const dm = darkMode  // shorthand

  const pageBg    = dm ? "bg-[#0e0e10]"   : "bg-gray-100"
  const panelBg   = dm ? "bg-[#141319]"   : "bg-white"
  const topBarBg  = dm ? "bg-[#17171c]"   : "bg-gray-50"
  const border    = dm ? "border-gray-800" : "border-gray-200"
  const textMain  = dm ? "text-white"      : "text-gray-900"
  const textSub   = dm ? "text-gray-400"   : "text-gray-500"
  const inputBg   = dm ? "bg-[#09090b] border-gray-700 text-white" : "bg-gray-100 border-gray-300 text-gray-900"
  const iconBtn   = `w-[36px] h-[36px] rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
    dm
      ? "border-gray-700 text-gray-300 hover:bg-gray-800"
      : "border-gray-300 text-gray-600 hover:bg-gray-200"
  }`

  // react-select styles change with dark mode
  const selectStyles = {
    control: (base, state) => ({
      ...base,
      backgroundColor: dm ? "#1e1d24" : "#f9fafb",
      borderColor: state.isFocused ? "#3b82f6" : dm ? "#2d2d35" : "#d1d5db",
      boxShadow: "none",
      "&:hover": { borderColor: "#3b82f6" },
      borderRadius: "10px",
      minHeight: "44px",
    }),
    menu: (base) => ({
      ...base,
      backgroundColor: dm ? "#1e1d24" : "#ffffff",
      borderRadius: "10px",
      zIndex: 99,
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected
        ? "#2563eb"
        : state.isFocused
          ? dm ? "#2d2d35" : "#f3f4f6"
          : dm ? "#1e1d24" : "#ffffff",
      color: state.isSelected ? "#fff" : dm ? "#fff" : "#111",
      cursor: "pointer",
    }),
    singleValue: (base) => ({ ...base, color: dm ? "#fff" : "#111" }),
    input:       (base) => ({ ...base, color: dm ? "#fff" : "#111" }),
    placeholder: (base) => ({ ...base, color: "#9ca3af" }),
    dropdownIndicator: (base) => ({ ...base, color: "#9ca3af" }),
    indicatorSeparator: () => ({ display: "none" }),
  }

  // ── render ──────────────────────────────────────────────────────────────────
  return (
    <div className={`min-h-screen transition-colors duration-300 ${pageBg}`}>
      <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />

      {/* toast notifications */}
      <ToastContainer
        position="top-right"
        autoClose={2000}
        theme={dm ? "dark" : "light"}
      />

      {/* main two-column layout */}
      <div className="flex flex-col lg:flex-row gap-4 px-4 md:px-10 lg:px-16 py-5 min-h-[calc(100vh-65px)]">

        {/* ── LEFT PANEL ── */}
        <div className={`w-full lg:w-[45%] rounded-2xl p-5 flex flex-col gap-5 ${panelBg}`}>

          {/* heading */}
          <div>
            <h2 className="text-[20px] font-bold text-blue-400">
              AI Component Generator
            </h2>
            <p className={`text-sm mt-1 ${textSub}`}>
              Describe your component and let AI build it
            </p>
          </div>

          {/* framework dropdown */}
          <div>
            <p className={`text-sm font-semibold mb-2 ${textMain}`}>Framework</p>
            <Select
              options={frameworkOptions}
              value={framework}
              onChange={(val) => setFramework(val)}
              styles={selectStyles}
            />
          </div>

          {/* quick template chips */}
          <div>
            <p className={`text-sm font-semibold mb-2 ${textMain}`}>
              Quick Templates
            </p>
            <div className="flex flex-wrap gap-2">
              {quickTemplates.map((t) => (
                <button
                  key={t}
                  onClick={() => setPrompt(t)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                    dm
                      ? "border-gray-700 text-gray-300 hover:border-blue-500 hover:text-blue-400"
                      : "border-gray-300 text-gray-600 hover:border-blue-500 hover:text-blue-600"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* textarea */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <p className={`text-sm font-semibold ${textMain}`}>
                Describe your component
              </p>
              <span className={`text-xs ${textSub}`}>
                {prompt.length} chars
              </span>
            </div>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. A modern pricing card with 3 tiers, hover effects, and a highlighted popular plan"
              className={`w-full min-h-[180px] rounded-xl p-3 text-sm resize-y outline-none border transition-all focus:border-blue-500 ${inputBg}`}
            />
          </div>

          {/* action buttons */}
          <div className="flex flex-wrap items-center gap-3">
            {/* generate */}
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-blue-700 text-white text-sm font-semibold hover:opacity-80 transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <RingLoader size={15} color="#fff" />
              ) : (
                <BsStars size={15} />
              )}
              {loading ? "Generating..." : "Generate"}
            </button>

            {/* regenerate — only shows after first generation */}
            {outputReady && (
              <button
                onClick={handleRegenerate}
                disabled={loading}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all disabled:opacity-50 cursor-pointer ${
                  dm
                    ? "border-gray-700 text-gray-300 hover:bg-gray-800"
                    : "border-gray-300 text-gray-600 hover:bg-gray-100"
                }`}
              >
                <FiRefreshCw size={14} />
                Regenerate
              </button>
            )}

            {/* history button — only shows if there is history */}
            {history.length > 0 && (
              <button
                onClick={() => setShowHistory(true)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                  dm
                    ? "border-gray-700 text-gray-300 hover:bg-gray-800"
                    : "border-gray-300 text-gray-600 hover:bg-gray-100"
                }`}
              >
                <MdHistory size={16} />
                History ({history.length})
              </button>
            )}
          </div>
        </div>

        {/* ── RIGHT PANEL ── */}
        <div
          className={`w-full lg:w-[55%] rounded-2xl overflow-hidden flex flex-col ${panelBg}`}
          style={{ minHeight: "75vh" }}
        >
          {!outputReady ? (
            // empty state
            <div className="flex-1 flex flex-col items-center justify-center gap-3 p-10">
              <div className="w-[68px] h-[68px] flex items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-blue-700 animate-pulse">
                <HiOutlineCode size={28} color="white" />
              </div>
              <p className={`text-sm text-center max-w-[240px] ${textSub}`}>
                Your generated component will appear here
              </p>
            </div>
          ) : (
            <>
              {/* tab switcher */}
              <div className={`flex items-center gap-3 px-4 py-3 border-b ${topBarBg} ${border}`}>
                <button
                  onClick={() => setTab(1)}
                  className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    tab === 1
                      ? "bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white"
                      : textSub
                  }`}
                >
                  Code
                </button>
                <button
                  onClick={() => setTab(2)}
                  className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    tab === 2
                      ? "bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white"
                      : textSub
                  }`}
                >
                  Preview
                </button>
              </div>

              {/* toolbar row */}
              <div className={`flex items-center justify-between px-4 py-2 border-b ${topBarBg} ${border}`}>
                <p className={`text-sm font-bold ${textMain}`}>
                  {tab === 1 ? "Code Editor" : "Live Preview"}
                </p>
                <div className="flex items-center gap-2">
                  {tab === 1 ? (
                    <>
                      <button className={iconBtn} onClick={handleCopy} title="Copy code">
                        {copied
                          ? <IoCheckmarkOutline size={16} color="#22c55e" />
                          : <IoCopyOutline size={16} />
                        }
                      </button>
                      <button className={iconBtn} onClick={handleDownload} title="Download .html">
                        <FaFileExport size={14} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className={iconBtn}
                        onClick={() => setShowFullscreen(true)}
                        title="Fullscreen preview"
                      >
                        <ImNewTab size={14} />
                      </button>
                      <button
                        className={iconBtn}
                        onClick={handleRegenerate}
                        disabled={loading}
                        title="Regenerate"
                      >
                        <FiRefreshCw size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* editor or preview */}
              <div className="flex-1" style={{ minHeight: "500px" }}>
                {tab === 1 ? (
                  <Editor
                    value={code}
                    height="100%"
                    theme={dm ? "vs-dark" : "light"}
                    language="html"
                    options={{
                      fontSize: 13,
                      minimap: { enabled: false },
                      wordWrap: "on",
                      scrollBeyondLastLine: false,
                    }}
                  />
                ) : (
                  <iframe
                    srcDoc={code}
                    className="w-full h-full bg-white"
                    title="component preview"
                    sandbox="allow-scripts"
                  />
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── HISTORY DRAWER ── */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex">
          {/* backdrop — click to close */}
          <div
            className="flex-1 bg-black bg-opacity-60"
            onClick={() => setShowHistory(false)}
          />

          {/* drawer panel */}
          <div
            className={`history-drawer w-[320px] h-full overflow-y-auto flex flex-col ${
              dm ? "bg-[#141319]" : "bg-white"
            }`}
          >
            {/* drawer header */}
            <div className={`flex items-center justify-between p-4 border-b sticky top-0 ${
              dm ? "bg-[#141319] border-gray-800" : "bg-white border-gray-200"
            }`}>
              <p className={`font-bold text-base ${textMain}`}>
                Prompt History
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={clearAllHistory}
                  className="text-xs text-red-400 hover:text-red-300 transition-all"
                >
                  Clear all
                </button>
                <button
                  className={iconBtn}
                  onClick={() => setShowHistory(false)}
                >
                  <MdClose size={16} />
                </button>
              </div>
            </div>

            {/* history list */}
            <div className="flex flex-col gap-2 p-4">
              {history.length === 0 ? (
                <p className={`text-sm ${textSub}`}>No history yet</p>
              ) : (
                history.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => loadHistoryItem(item)}
                    className={`group relative p-3 rounded-xl border cursor-pointer transition-all ${
                      dm
                        ? "border-gray-700 hover:border-blue-500 hover:bg-gray-800"
                        : "border-gray-200 hover:border-blue-400 hover:bg-gray-50"
                    }`}
                  >
                    <p className={`text-sm font-semibold line-clamp-2 ${textMain}`}>
                      {item.prompt}
                    </p>
                    <p className={`text-xs mt-1 ${textSub}`}>
                      {item.framework} · {item.time}
                    </p>
                    {/* delete single item */}
                    <button
                      onClick={(e) => deleteHistoryItem(e, item.id)}
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-all text-red-400 hover:text-red-300"
                      title="Remove this item"
                    >
                      <MdDeleteOutline size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── FULLSCREEN PREVIEW ── */}
      {showFullscreen && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col">
          <div className="flex items-center justify-between px-5 h-[55px] bg-gray-100 border-b border-gray-200 flex-shrink-0">
            <p className="font-bold text-gray-800 text-sm">Fullscreen Preview</p>
            <button
              onClick={() => setShowFullscreen(false)}
              className="w-[34px] h-[34px] rounded-xl border border-gray-300 flex items-center justify-center hover:bg-gray-200 transition-all cursor-pointer"
            >
              <MdClose size={16} />
            </button>
          </div>
          <iframe
            srcDoc={code}
            className="flex-1 w-full"
            title="fullscreen preview"
            sandbox="allow-scripts"
          />
        </div>
      )}
    </div>
  )
}

export default Home
