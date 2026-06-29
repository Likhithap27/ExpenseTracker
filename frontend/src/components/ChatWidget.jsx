import { useState, useRef, useEffect } from 'react'
import { sendMessage } from '../api/chatService'

const SUGGESTIONS = [
  'What is my net financial position?',
  'How much did I spend this month?',
  'Do I have any overdue loans?',
  'Show my expenses by category',
]

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [history, setHistory] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [history, open])

  async function handleSend(text) {
    const msg = (text || input).trim()
    if (!msg || loading) return
    setInput('')

    const userMsg = { role: 'user', content: msg }
    const nextHistory = [...history, userMsg]
    setHistory(nextHistory)
    setLoading(true)

    try {
      const reply = await sendMessage(msg, history)
      setHistory([...nextHistory, { role: 'assistant', content: reply }])
    } catch (err) {
      const detail = err?.response?.data?.message || err?.message || 'Unknown error'
      setHistory([...nextHistory, {
        role: 'assistant',
        content: `Error: ${detail}`,
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(o => !o)}
        style={styles.fab}
        title="Ask AI about your finances"
        aria-label="Open finance chat"
      >
        {open ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        )}
      </button>

      {/* Chat panel */}
      {open && (
        <div style={styles.panel}>
          <div style={styles.header}>
            <div>
              <div style={styles.headerTitle}>Finance Assistant</div>
              <div style={styles.headerSub}>Powered by Claude AI</div>
            </div>
            <button onClick={() => setOpen(false)} style={styles.closeBtn} aria-label="Close">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div style={styles.messages}>
            {history.length === 0 && (
              <div style={styles.welcome}>
                <div style={styles.welcomeIcon}>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" /><path d="M12 8v4l3 3" />
                  </svg>
                </div>
                <p style={styles.welcomeText}>Ask me anything about your finances!</p>
                <div style={styles.suggestions}>
                  {SUGGESTIONS.map(s => (
                    <button key={s} style={styles.suggestion} onClick={() => handleSend(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {history.map((msg, i) => (
              <div key={i} style={msg.role === 'user' ? styles.userRow : styles.assistantRow}>
                {msg.role === 'assistant' && <div style={styles.avatar}>AI</div>}
                <div style={msg.role === 'user' ? styles.userBubble : styles.assistantBubble}>
                  <MessageText content={msg.content} />
                </div>
              </div>
            ))}

            {loading && (
              <div style={styles.assistantRow}>
                <div style={styles.avatar}>AI</div>
                <div style={styles.assistantBubble}>
                  <span className="chat-typing" style={styles.typing}>
                    <span /><span /><span />
                  </span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div style={styles.inputArea}>
            <input
              style={styles.input}
              placeholder="Ask about your finances…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
              disabled={loading}
            />
            <button
              style={{ ...styles.sendBtn, opacity: (!input.trim() || loading) ? 0.45 : 1 }}
              onClick={() => handleSend()}
              disabled={!input.trim() || loading}
              aria-label="Send"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes typing {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
        .chat-typing span {
          width: 6px; height: 6px; border-radius: 50%;
          background: var(--text-secondary);
          display: inline-block;
          animation: typing 1.2s infinite ease-in-out;
        }
        .chat-typing span:nth-child(2) { animation-delay: 0.2s; }
        .chat-typing span:nth-child(3) { animation-delay: 0.4s; }
      `}</style>
    </>
  )
}

function MessageText({ content }) {
  return (
    <span style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{content}</span>
  )
}

const styles = {
  fab: {
    position: 'fixed',
    bottom: '28px',
    right: '28px',
    width: '52px',
    height: '52px',
    borderRadius: '50%',
    background: 'var(--accent)',
    color: '#fff',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 16px rgba(124, 58, 237, 0.45)',
    zIndex: 1000,
    transition: 'transform 0.15s, box-shadow 0.15s',
  },
  panel: {
    position: 'fixed',
    bottom: '92px',
    right: '28px',
    width: '380px',
    height: '520px',
    background: '#fff',
    borderRadius: '16px',
    boxShadow: '0 8px 40px rgba(0,0,0,0.18)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    zIndex: 1000,
  },
  header: {
    background: 'var(--accent)',
    color: '#fff',
    padding: '16px 18px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexShrink: 0,
  },
  headerTitle: {
    fontWeight: 700,
    fontSize: '0.95rem',
  },
  headerSub: {
    fontSize: '0.72rem',
    opacity: 0.75,
    marginTop: '2px',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: '#fff',
    cursor: 'pointer',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
    opacity: 0.8,
  },
  messages: {
    flex: 1,
    overflowY: 'auto',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  welcome: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '10px',
    paddingTop: '12px',
    textAlign: 'center',
  },
  welcomeIcon: {
    width: '52px',
    height: '52px',
    borderRadius: '50%',
    background: 'rgba(124,58,237,0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--accent)',
  },
  welcomeText: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    fontWeight: 500,
  },
  suggestions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    width: '100%',
    marginTop: '4px',
  },
  suggestion: {
    background: 'rgba(124,58,237,0.07)',
    border: '1px solid rgba(124,58,237,0.18)',
    borderRadius: '8px',
    padding: '8px 12px',
    fontSize: '0.8rem',
    color: 'var(--accent)',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'background 0.15s',
  },
  userRow: {
    display: 'flex',
    justifyContent: 'flex-end',
  },
  assistantRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '8px',
  },
  avatar: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    background: 'var(--accent)',
    color: '#fff',
    fontSize: '0.65rem',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: '2px',
  },
  userBubble: {
    background: 'var(--accent)',
    color: '#fff',
    borderRadius: '14px 14px 4px 14px',
    padding: '10px 14px',
    fontSize: '0.85rem',
    maxWidth: '80%',
  },
  assistantBubble: {
    background: '#f3f4f8',
    color: 'var(--text-primary)',
    borderRadius: '4px 14px 14px 14px',
    padding: '10px 14px',
    fontSize: '0.85rem',
    maxWidth: '80%',
  },
  typing: {
    display: 'inline-flex',
    gap: '4px',
    alignItems: 'center',
    height: '16px',
  },
  inputArea: {
    padding: '12px',
    borderTop: '1px solid var(--border)',
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    flexShrink: 0,
  },
  input: {
    flex: 1,
    padding: '10px 14px',
    borderRadius: '10px',
    border: '1px solid var(--border)',
    fontSize: '0.85rem',
    outline: 'none',
    background: '#f9fafb',
    color: 'var(--text-primary)',
  },
  sendBtn: {
    width: '38px',
    height: '38px',
    borderRadius: '10px',
    background: 'var(--accent)',
    color: '#fff',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    transition: 'opacity 0.15s',
  },
}
