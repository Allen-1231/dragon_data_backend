import { useEffect, useRef, useState } from 'react';
import { Button, Drawer, FloatButton, Input, theme as antdTheme } from 'antd';
import { RobotOutlined, SendOutlined } from '@ant-design/icons';
import { API_BASE } from '../api';

const EXAMPLES = ['最熱門的技能是什麼？', '哪個縣市職缺最多？', '平均月薪大約多少？'];
const COOLDOWN_MS = 5000;

const ChatWidget = () => {
  const {
    token: { colorPrimary, colorFillSecondary, colorText, colorTextSecondary, colorError },
  } = antdTheme.useToken();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { role: 'bot', text: '你好，我是職缺分析助理。可以問我熱門技能、薪資、縣市分布等整體問題。' },
  ]);
  const [loading, setLoading] = useState(false);
  const [cooling, setCooling] = useState(false);
  const bottomRef = useRef(null);

  // 有新訊息就捲到最底
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  const send = async (text) => {
    const question = text.trim();
    if (!question || loading || cooling) return;

    setMessages((m) => [...m, { role: 'user', text: question }]);
    setInput('');
    setLoading(true);
    setCooling(true);

    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.detail || `HTTP ${res.status}`);
      }
      setMessages((m) => [...m, { role: 'bot', text: body.answer }]);
    } catch (err) {
      setMessages((m) => [...m, { role: 'bot', text: err.message, error: true }]);
    } finally {
      setLoading(false);
      setTimeout(() => setCooling(false), COOLDOWN_MS);
    }
  };

  const bubble = (msg) => ({
    alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
    maxWidth: '85%',
    padding: '8px 12px',
    borderRadius: 12,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    background: msg.role === 'user' ? colorPrimary : colorFillSecondary,
    color: msg.role === 'user' ? '#fff' : msg.error ? colorError : colorText,
  });

  return (
    <>
      <FloatButton
        icon={<RobotOutlined />}
        type="primary"
        tooltip="AI 助理"
        onClick={() => setOpen(true)}
        style={{ insetInlineEnd: 24, insetBlockEnd: 24 }}
      />
      <Drawer
        title="AI 助理"
        open={open}
        onClose={() => setOpen(false)}
        size={400}
        styles={{ body: { display: 'flex', flexDirection: 'column', padding: 16 } }}
      >
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {messages.map((msg, i) => (
            <div key={i} style={bubble(msg)}>
              {msg.text}
            </div>
          ))}
          {loading && <div style={bubble({ role: 'bot' })}>思考中…</div>}
          <div ref={bottomRef} />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '12px 0 8px' }}>
          {EXAMPLES.map((q) => (
            <Button key={q} size="small" disabled={loading || cooling} onClick={() => send(q)}>
              {q}
            </Button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <Input.TextArea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onPressEnter={(e) => {
              if (!e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            maxLength={300}
            autoSize={{ minRows: 1, maxRows: 4 }}
            placeholder="輸入問題，Enter 送出"
          />
          <Button
            type="primary"
            icon={<SendOutlined />}
            loading={loading}
            disabled={cooling || !input.trim()}
            onClick={() => send(input)}
          />
        </div>
      </Drawer>
    </>
  );
};

export default ChatWidget;