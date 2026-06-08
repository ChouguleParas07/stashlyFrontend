import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Send, User, MessageSquare } from 'lucide-react';

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  conversation_id: string | null;
  content: string;
  created_at: string;
}

interface Conversation {
  other_user_id: string;
  conversation_id: string;
  last_message?: string;
  updated_at?: string;
}

export const Chat: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const otherUserIdParam = searchParams.get('other_user_id');

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  
  const [text, setText] = useState('');
  const [wsConnected, setWsConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const socketRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const loadConversations = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.chat.getConversations();
      // Parse conversations list
      const rawMessages: Message[] = data.messages || [];
      
      // Group unique conversations by calculating other party
      const convMap: Record<string, Conversation> = {};
      
      rawMessages.forEach((msg) => {
        const isSender = msg.sender_id === user.id;
        const otherId = isSender ? msg.receiver_id : msg.sender_id;
        const cid = msg.conversation_id || [user.id, otherId].sort().join('_');
        
        if (!convMap[cid] || new Date(msg.created_at) > new Date(convMap[cid].updated_at || 0)) {
          convMap[cid] = {
            other_user_id: otherId,
            conversation_id: cid,
            last_message: msg.content,
            updated_at: msg.created_at,
          };
        }
      });

      const list = Object.values(convMap).sort((a, b) => 
        new Date(b.updated_at || 0).getTime() - new Date(a.updated_at || 0).getTime()
      );

      setConversations(list);

      // If we have an other_user_id query param, look for or initialize it
      if (otherUserIdParam && otherUserIdParam !== user.id) {
        const existCid = [user.id, otherUserIdParam].sort().join('_');
        const found = list.find((c) => c.conversation_id === existCid);
        if (found) {
          setActiveConv(found);
        } else {
          // Create a new mock conversation
          const newConv: Conversation = {
            other_user_id: otherUserIdParam,
            conversation_id: existCid,
            last_message: 'Start of a new conversation...',
            updated_at: new Date().toISOString(),
          };
          setConversations([newConv, ...list]);
          setActiveConv(newConv);
        }
      } else if (list.length > 0 && !activeConv) {
        setActiveConv(list[0]);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load conversations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    loadConversations();
  }, [user, otherUserIdParam]);

  // Load messages and establish Websocket for active conversation
  useEffect(() => {
    const connectConversation = async () => {
      if (!activeConv || !user) return;
      
      // 1. Fetch historical messages
      try {
        const data = await api.chat.getConversations({ conversation_id: activeConv.conversation_id });
        const history: Message[] = data.messages || [];
        setMessages(history.reverse()); // Ascending order for chat logs
      } catch (err) {
        console.error('Failed to load messages history:', err);
      }

      // 2. Establish Websocket connection
      if (socketRef.current) {
        socketRef.current.close();
      }

      const wsUrl = api.chat.getWebSocketUrl(activeConv.conversation_id);
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('Chat WebSocket connected!');
        setWsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const newMsg = JSON.parse(event.data);
          // If message is error string or not message shape
          if (newMsg.error) {
            console.error('WS error payload:', newMsg.error);
            return;
          }
          
          setMessages((prev) => {
            // Avoid duplicate message key issues in lists
            if (prev.some((m) => m.id === newMsg.id)) return prev;
            
            // Check if there is a matching optimistic message (same sender and content)
            const optIndex = prev.findIndex(
              (m) => m.id.startsWith('opt_') && m.sender_id === newMsg.sender_id && m.content === newMsg.content
            );
            if (optIndex !== -1) {
              const updated = [...prev];
              updated[optIndex] = newMsg;
              return updated;
            }
            
            return [...prev, newMsg];
          });
        } catch (err) {
          console.error('Failed to parse incoming WS message:', err);
        }
      };

      ws.onclose = () => {
        console.log('Chat WebSocket closed.');
        setWsConnected(false);
      };

      ws.onerror = (err) => {
        console.error('Chat WebSocket encountered error:', err);
        setWsConnected(false);
      };

      socketRef.current = ws;
    };

    connectConversation();

    return () => {
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [activeConv]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !activeConv || !user) return;

    const payload = {
      content: text,
      receiver_id: activeConv.other_user_id,
    };

    // Attempt to send via Websocket first
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(payload));
      // Construct a mock optimistic message to show immediately
      const optimisticMsg: Message = {
        id: `opt_${Date.now()}`,
        sender_id: user.id,
        receiver_id: activeConv.other_user_id,
        conversation_id: activeConv.conversation_id,
        content: text,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, optimisticMsg]);
      setText('');
    } else {
      // Fallback to HTTP POST
      try {
        const data = await api.chat.send({
          ...payload,
          conversation_id: activeConv.conversation_id,
        });
        setMessages((prev) => [...prev, data]);
        setText('');
      } catch (err: any) {
        setError(err.message || 'Failed to send message.');
      }
    }
  };

  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      height: 'calc(100vh - 120px)',
      display: 'flex',
      gap: '20px',
      padding: '0 20px 40px 20px'
    }} className="animate-fade-in">
      {/* Sidebar - Conversations list */}
      <div className="glass" style={{
        width: '320px',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        <div style={{ padding: '24px', borderBottom: '1px solid var(--border-color)' }}>
          <h2 style={{ fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MessageSquare size={20} style={{ color: 'var(--primary-color)' }} /> Conversations
          </h2>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
          {error && (
            <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '10px', borderRadius: '8px', color: 'var(--danger-color)', fontSize: '12px', marginBottom: '12px', textAlign: 'center' }}>
              {error}
            </div>
          )}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>Loading chats...</div>
          ) : conversations.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 10px', color: 'var(--text-muted)', fontSize: '13px' }}>
              No chats active yet. Rent an item or contact an owner to start a conversation!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {conversations.map((conv) => {
                const isActive = activeConv?.conversation_id === conv.conversation_id;
                return (
                  <button 
                    key={conv.conversation_id}
                    onClick={() => setActiveConv(conv)}
                    className="glass glass-hover"
                    style={{
                      width: '100%',
                      padding: '16px',
                      borderRadius: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      textAlign: 'left',
                      background: isActive ? 'rgba(99,102,241,0.08)' : 'rgba(255,255,255,0.01)',
                      border: isActive ? '1px solid var(--primary-color)' : '1px solid var(--border-color)'
                    }}
                  >
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--secondary-color)'
                    }}>
                      <User size={18} />
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: 'white', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        User ID: {conv.other_user_id.slice(0, 8)}...
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: '4px' }}>
                        {conv.last_message || 'Start chatting...'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Main Chat log window */}
      <div className="glass" style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        {activeConv ? (
          <>
            {/* Active chat header */}
            <div style={{
              padding: '20px 24px',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.05)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--primary-color)'
              }}>
                <User size={16} />
              </div>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: '700' }}>Active Chat: User {activeConv.other_user_id.slice(0, 8)}...</h3>
                {wsConnected ? (
                  <span style={{ fontSize: '10px', color: 'var(--success-color)' }}>● WebSocket Connected</span>
                ) : (
                  <span style={{ fontSize: '10px', color: 'var(--danger-color)' }}>● Chat Offline (Reconnecting...)</span>
                )}
              </div>
            </div>

            {/* Chat Messages Logs */}
            <div style={{
              flex: 1,
              overflowY: 'auto',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}>
              {messages.map((msg) => {
                const isMe = msg.sender_id === user?.id;
                return (
                  <div 
                    key={msg.id} 
                    style={{
                      display: 'flex',
                      justifyContent: isMe ? 'flex-end' : 'flex-start'
                    }}
                  >
                    <div style={{
                      maxWidth: '70%',
                      background: isMe ? 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-hover) 100%)' : 'rgba(255,255,255,0.05)',
                      color: 'white',
                      padding: '12px 18px',
                      borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                      border: isMe ? 'none' : '1px solid var(--border-color)',
                      boxShadow: isMe ? '0 4px 12px var(--primary-glow)' : 'none',
                      fontSize: '14px',
                      lineHeight: '1.5',
                      position: 'relative'
                    }}>
                      <div>{msg.content}</div>
                      <div style={{
                        fontSize: '9px',
                        color: 'rgba(255,255,255,0.4)',
                        textAlign: 'right',
                        marginTop: '6px'
                      }}>
                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Message input footer */}
            <form onSubmit={handleSendMessage} style={{
              padding: '20px 24px',
              borderTop: '1px solid var(--border-color)',
              display: 'flex',
              gap: '12px'
            }}>
              <input 
                type="text" 
                placeholder="Type a message..." 
                value={text}
                onChange={(e) => setText(e.target.value)}
                style={{ flex: 1, borderRadius: '12px' }}
                required
              />
              <button type="submit" className="btn-primary" style={{
                borderRadius: '12px',
                padding: '12px',
                width: '46px',
                height: '46px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 'none'
              }}>
                <Send size={18} />
              </button>
            </form>
          </>
        ) : (
          <div style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-muted)',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <MessageSquare size={40} style={{ opacity: 0.3 }} />
            <span>Select a conversation to start messaging</span>
          </div>
        )}
      </div>
    </div>
  );
};
