import { useEffect, useRef, useState } from 'react';
import { askAsteria } from '../api/chatApi';

export default function AsteriaChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hi! I’m Astra, your Nexrole student assistant. Ask me about courses, assignments, schedules, grades, registration, or exams.' },
  ]);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, open, loading]);

  async function send(text = input) {
    const message = text.trim();
    if (!message || loading) return;
    setInput('');
    setMessages((old) => [...old, { role: 'user', text: message }]);
    setLoading(true);
    try {
      const response = await askAsteria(message);
      setMessages((old) => [...old, { role: 'assistant', text: response.answer, sources: response.sources }]);
    } catch (error) {
      setMessages((old) => [...old, { role: 'assistant', text: error.message || 'I could not answer that right now.' }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button className={`ns-chat-launcher ${open ? 'open' : ''}`} onClick={() => setOpen(!open)} aria-label={open ? 'Close Nexrole assistant' : 'Open Nexrole assistant'}>
        {open ? '×' : <><span className="chat-spark">✦</span><b>Astra</b></>}
      </button>
      {open && (
        <section className="ns-chat-panel" aria-label="Nexrole assistant">
          <header>
            <div className="chat-avatar">A</div>
            <div><strong>Astra</strong><span><i /> RAG assistant</span></div>
            <button onClick={() => setOpen(false)}>×</button>
          </header>
          <div className="chat-messages">
            {messages.map((message, index) => (
              <div className={`chat-message ${message.role}`} key={`${message.role}-${index}`}>
                {message.role === 'assistant' && <div className="chat-avatar small">A</div>}
                <div className="chat-bubble">
                  <p>{message.text}</p>
                  {message.sources?.length > 0 && <small>Sources: {message.sources.join(', ')}</small>}
                </div>
              </div>
            ))}
            {loading && <div className="chat-message assistant"><div className="chat-avatar small">A</div><div className="chat-bubble typing"><i /><i /><i /></div></div>}
            <div ref={endRef} />
          </div>
          {messages.length === 1 && <div className="chat-prompts"><button onClick={() => send('What classes do I have today?')}>Today&apos;s schedule</button><button onClick={() => send('What assignments are due?')}>Assignments due</button><button onClick={() => send('What is my GPA?')}>My GPA</button></div>}
          <form onSubmit={(event) => { event.preventDefault(); send(); }}>
            <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask Astra anything..." aria-label="Message Astra" />
            <button type="button" onClick={() => send()} disabled={loading || !input.trim()} aria-label="Send message">→</button>
          </form>
        </section>
      )}
    </>
  );
}
