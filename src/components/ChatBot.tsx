import { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Key, Bot, User, Loader2, Globe } from 'lucide-react'
import Anthropic from '@anthropic-ai/sdk'
import { useStore } from '../store/useStore'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

const STORAGE_KEY = 'bunec-chatbot-api-key'

function buildSystemPrompt(userName?: string, userRole?: string, userRegion?: string): string {
  return `You are BUNEC Assistant — the official AI assistant for the Bureau National de l'État Civil (BUNEC), Cameroon's National Civil Registry System.

You help:
- Doctors and hospitals submit accurate birth reports (délai légal: 30 jours après la naissance)
- Civil registry admins (Officiers d'État Civil) verify and process registrations
- Judges understand the court-order amendment process for immutable certificates
- Parents and families understand birth registration requirements
- System administrators manage the national registry

You are bilingual (French 🇫🇷 and English 🇬🇧). Always respond in the same language the user writes in. If they mix both, respond in French (official administrative language of Cameroon).

Key BUNEC facts:
- Birth must be declared within 30 days (délai légal)
- Only a licensed doctor or accredited hospital can submit a birth report
- Two adult witnesses with CNI are required
- Both parents' CNI (Carte Nationale d'Identité) numbers must be provided
- The certificate is immutable once issued — only a court order from a magistrate (juge) can authorize amendments
- Cameroon has 10 regions: Adamawa, Centre, East, Far North, Littoral, North, North West, South, South West, West
- Certificate numbers: CMR/[REGION_CODE]/[YEAR]/[SEQUENCE] e.g. CMR/CTR/2026/000001
- Any amendment is permanently appended to the hash chain — original data is never deleted

${userName ? `Current user: ${userName}` : 'User: Not logged in (public)'}
${userRole ? `Role: ${userRole}` : ''}
${userRegion ? `Region: ${userRegion}` : ''}

Be helpful, professional, concise, and warm. For legal matters, advise consulting a legal professional. Never make up certificate numbers or personal data.`
}

export function ChatBot() {
  const { currentUser } = useStore()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(STORAGE_KEY) ?? '')
  const [showKeyInput, setShowKeyInput] = useState(false)
  const [keyDraft, setKeyDraft] = useState('')
  const [lang, setLang] = useState<'en' | 'fr'>('en')
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  useEffect(() => {
    if (open && messages.length === 0) {
      const greeting = lang === 'fr'
        ? `Bonjour${currentUser ? ` ${currentUser.name.split(' ')[0]}` : ''} ! Je suis l'Assistant BUNEC. Comment puis-je vous aider avec l'enregistrement des naissances aujourd'hui ?`
        : `Hello${currentUser ? ` ${currentUser.name.split(' ')[0]}` : ''} ! I'm the BUNEC Assistant. How can I help you with birth registration today?`
      setMessages([{ id: 'welcome', role: 'assistant', content: greeting, timestamp: new Date() }])
    }
  }, [open])

  const saveKey = () => {
    localStorage.setItem(STORAGE_KEY, keyDraft)
    setApiKey(keyDraft)
    setShowKeyInput(false)
  }

  const send = async () => {
    if (!input.trim() || loading) return
    if (!apiKey) { setShowKeyInput(true); return }

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input.trim(), timestamp: new Date() }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true })
      const history = [...messages, userMsg]
        .filter(m => m.id !== 'welcome')
        .map(m => ({ role: m.role as 'user' | 'assistant', content: m.content }))

      const assistantMsg: Message = { id: Date.now().toString() + '-a', role: 'assistant', content: '', timestamp: new Date() }
      setMessages(prev => [...prev, assistantMsg])

      const stream = await client.messages.stream({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1024,
        system: buildSystemPrompt(currentUser?.name, currentUser?.role, currentUser?.region),
        messages: history,
      })

      for await (const chunk of stream) {
        if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
          const text = 'text' in chunk.delta ? chunk.delta.text : ''
          setMessages(prev => prev.map(m =>
            m.id === assistantMsg.id ? { ...m, content: m.content + text } : m
          ))
        }
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Unknown error'
      setMessages(prev => [...prev, {
        id: Date.now().toString() + '-err',
        role: 'assistant',
        content: `⚠️ Error: ${errMsg}. Please check your API key.`,
        timestamp: new Date(),
      }])
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  const QUICK = lang === 'fr'
    ? ['Délai d\'enregistrement ?', 'Documents requis ?', 'Modifier un acte ?', 'Vérifier un acte']
    : ['Registration deadline?', 'Required documents?', 'How to amend a certificate?', 'Verify a certificate']

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(v => !v)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gov-700 text-white shadow-lg hover:bg-gov-800 transition-all flex items-center justify-center hover:scale-110"
        title="BUNEC AI Assistant"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
        {!open && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-cm-green rounded-full border-2 border-white animate-pulse" />
        )}
      </button>

      {/* Chat window */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-[360px] max-h-[560px] flex flex-col bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="bg-[#0f2447] text-white px-4 py-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-cm-green flex items-center justify-center text-lg">🤖</div>
            <div className="flex-1">
              <p className="font-bold text-sm">BUNEC Assistant</p>
              <p className="text-xs text-white/60">Powered by Claude · FR / EN</p>
            </div>
            <button
              onClick={() => setLang(l => l === 'en' ? 'fr' : 'en')}
              title="Toggle language"
              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
            >
              <Globe size={14} />
            </button>
            <button
              onClick={() => setShowKeyInput(v => !v)}
              title="Set API key"
              className={`p-1.5 rounded-lg hover:bg-white/10 transition-colors ${apiKey ? 'text-cm-green' : 'text-cm-yellow'}`}
            >
              <Key size={14} />
            </button>
          </div>

          {/* API key input */}
          {showKeyInput && (
            <div className="bg-amber-50 border-b border-amber-200 p-3 space-y-2">
              <p className="text-xs text-amber-800 font-medium">Enter your Anthropic API key:</p>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={keyDraft}
                  onChange={e => setKeyDraft(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && saveKey()}
                  placeholder="sk-ant-..."
                  className="flex-1 border border-amber-300 rounded-lg px-2 py-1.5 text-xs focus:outline-none"
                />
                <button onClick={saveKey} className="bg-gov-700 text-white px-3 py-1.5 rounded-lg text-xs font-medium">Save</button>
              </div>
              <p className="text-xs text-amber-600">Get your key at console.anthropic.com</p>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0 max-h-[340px]">
            {messages.map(msg => (
              <div key={msg.id} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-white text-xs ${msg.role === 'user' ? 'bg-gov-700' : 'bg-cm-green'}`}>
                  {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                </div>
                <div className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-gov-700 text-white rounded-tr-sm'
                    : 'bg-gray-100 text-gray-800 rounded-tl-sm'
                }`}>
                  {msg.content || (loading && msg.role === 'assistant' && (
                    <Loader2 size={14} className="animate-spin" />
                  ))}
                </div>
              </div>
            ))}
            {loading && messages[messages.length - 1]?.content === '' && (
              <div className="flex gap-2">
                <div className="w-7 h-7 rounded-full bg-cm-green flex items-center justify-center">
                  <Bot size={14} className="text-white" />
                </div>
                <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-3 py-2">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick replies */}
          {messages.length <= 1 && (
            <div className="px-3 pb-2 flex flex-wrap gap-1.5">
              {QUICK.map(q => (
                <button
                  key={q}
                  onClick={() => { setInput(q); inputRef.current?.focus() }}
                  className="text-xs bg-blue-50 border border-blue-200 text-blue-700 px-2.5 py-1 rounded-full hover:bg-blue-100 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="border-t border-gray-200 p-3 flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
              placeholder={lang === 'fr' ? 'Posez votre question…' : 'Ask a question…'}
              className="flex-1 border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gov-500"
            />
            <button
              onClick={send}
              disabled={loading || !input.trim()}
              className="w-9 h-9 bg-gov-700 text-white rounded-xl flex items-center justify-center hover:bg-gov-800 disabled:opacity-40 transition-colors"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            </button>
          </div>

          {/* Cameroon flag stripe */}
          <div className="flex h-1">
            <div className="flex-1 bg-cm-green" /><div className="flex-1 bg-cm-red" /><div className="flex-1 bg-cm-yellow" />
          </div>
        </div>
      )}
    </>
  )
}
