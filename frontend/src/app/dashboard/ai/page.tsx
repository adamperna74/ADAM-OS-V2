'use client'
import { useState, useRef, useEffect } from 'react'
import { Send, Trash2, Zap, Loader2, Activity, Wrench } from 'lucide-react'
import { streamChat, getToken } from '@/lib/api'

type Msg = { id: string; role: 'user' | 'assistant'; content: string }

const QUICK = [
  { label: '📊 System Diagnostic', prompt: 'Run a complete diagnostic of Adam OS. Check all modules, integrations, and report what is working and what needs attention. Format as a status report.' },
  { label: '🔧 Build New Feature', prompt: 'I want to build a new feature for Adam OS. Ask me what I want, then provide complete code and step-by-step instructions to add it.' },
  { label: '💰 Labor Analysis', prompt: 'Give me a detailed labor analysis for both Reading Club and Seneca Trattoria. Include hours, cost, labor percentage vs target, overtime concerns, and specific recommendations.' },
  { label: '📧 Inbox Summary', prompt: 'Summarize my current email priorities. What needs immediate action today?' },
  { label: '📅 Daily Priorities', prompt: 'What should I focus on today across both restaurants? Give me a numbered priority list with specific actions.' },
]

export default function AIPage() {
  const [messages, setMessages] = useState<Msg[]>([{
    id: '0', role: 'assistant',
    content: `Good morning. I'm Adam, your Executive Assistant for Stoic Holdings.\n\nI manage Reading Club and Seneca Trattoria with you — labor, finance, operations, email, and scheduling.\n\nI can also run a **full system diagnostic** of Adam OS, or **build new features** for the platform. Just ask.\n\nHow can I help today?`
  }])
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const send = async (text: string) => {
    if (!text.trim() || streaming) return
    setInput('')
    const userMsg: Msg = { id: Date.now().toString(), role: 'user', content: text }
    const asstId = (Date.now() + 1).toString()
    setMessages(m => [...m, userMsg, { id: asstId, role: 'assistant', content: '' }])
    setStreaming(true)
    try {
      await streamChat(text, (chunk) => {
        setMessages(m => m.map(x => x.id === asstId ? { ...x, content: x.content + chunk } : x))
      })
    } catch (e) {
      setMessages(m => m.map(x => x.id === asstId ? { ...x, content: 'Error connecting. Please try again.' } : x))
    }
    setStreaming(false)
  }

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] -mt-6 -mx-6">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-100 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#0a0f1e] flex items-center justify-center">
            <Zap className="w-4 h-4 text-[#f0c040]" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">Executive Assistant</p>
            <p className="text-xs text-gray-400">Claude Sonnet · {streaming ? <span className="text-emerald-500">thinking...</span> : 'ready'}</p>
          </div>
        </div>
        <button onClick={() => setMessages([{ id: '0', role: 'assistant', content: 'Ready. How can I help?' }])}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-100">
          <Trash2 className="w-3.5 h-3.5" /> Clear
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} gap-3`}>
            {msg.role === 'assistant' && (
              <div className="w-7 h-7 rounded-xl bg-[#0a0f1e] flex items-center justify-center shrink-0 mt-0.5">
                <Zap className="w-3.5 h-3.5 text-[#f0c040]" />
              </div>
            )}
            <div className={`max-w-2xl rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'bg-[#0a0f1e] text-white rounded-tr-sm'
                : 'bg-white border border-gray-100 text-gray-800 rounded-tl-sm shadow-sm'
            }`}>
              {msg.content ? (
                <p className="whitespace-pre-wrap">{msg.content}</p>
              ) : streaming ? (
                <div className="flex gap-1 py-1">
                  {[0, 150, 300].map(d => (
                    <div key={d} className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Quick actions */}
      {messages.length <= 1 && (
        <div className="px-6 pb-3 flex gap-2 flex-wrap">
          {QUICK.map(q => (
            <button key={q.label} onClick={() => send(q.prompt)}
              className="px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-medium text-gray-700 hover:border-gray-400 hover:bg-gray-50 transition-colors">
              {q.label}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="px-6 pb-6 shrink-0">
        <div className="flex items-end gap-3 bg-white border border-gray-200 rounded-2xl px-4 py-3 focus-within:border-gray-400 shadow-sm">
          <textarea value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input) } }}
            placeholder="Ask anything about your businesses..."
            rows={1} className="flex-1 text-sm text-gray-900 placeholder-gray-400 focus:outline-none resize-none" />
          <button onClick={() => send(input)} disabled={!input.trim() || streaming}
            className="w-8 h-8 bg-[#0a0f1e] rounded-xl flex items-center justify-center disabled:opacity-30 hover:bg-slate-800">
            {streaming ? <Loader2 className="w-3.5 h-3.5 text-white animate-spin" /> : <Send className="w-3.5 h-3.5 text-white" />}
          </button>
        </div>
        <p className="text-center text-xs text-gray-400 mt-2">Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  )
}
