import "../styles/ChatWithAi.css";
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  MessageSquare, Plus, Menu, Sun, Moon, Send,
  User, Zap, Settings, PanelLeftClose, BookOpen,
  PenTool, Code, Briefcase, Heart, Copy, ThumbsUp, ThumbsDown, Check, LogOut, LogIn,
  Brain, Sparkles, X, MoreHorizontal, Share2, Trash2, Pencil
} from "lucide-react";
import { getAuth } from "firebase/auth";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { sendMessage, getChats } from "../services/api";

const initialModes = [
  { name: "General", icon: <Sparkles size={20} /> },
  { name: "Study", icon: <BookOpen size={20} /> },
  { name: "Content", icon: <PenTool size={20} /> },
  { name: "Code", icon: <Code size={20} /> },
  { name: "Career", icon: <Briefcase size={20} /> },
  { name: "Emotion", icon: <Heart size={20} /> },
  { name: "Overthinking", icon: <Brain size={20} /> },
];

const modeMap = {
  General: "general",
  Study: "study",
  Content: "general",
  Code: "code",
  Career: "career",
  Emotion: "emotional",
  Overthinking: "overthinking",
};

const modeWelcomeText = {
  General: "How can I help you today?",
  Study: "What would you like to learn today?",
  Content: "Let's create something amazing together!",
  Code: "Ready to write some code? Let's go!",
  Career: "Let's boost your career journey!",
  Emotion: "I'm here to listen. How are you feeling?",
  Overthinking: "Let's untangle your thoughts together.",
};

export default function App() {
  const navigate = useNavigate();
  const [theme, setTheme] = useState("dark");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedMode, setSelectedMode] = useState("General");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [limitModal, setLimitModal] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isTemporaryChat, setIsTemporaryChat] = useState(false);
  const [activeMenuIdx, setActiveMenuIdx] = useState(null);

  const [chatHistory, setChatHistory] = useState([]);

const [user, setUser] = useState(null);
const [userName, setUserName] = useState("User");

useEffect(() => {
  const auth = getAuth();

  const unsubscribe = auth.onAuthStateChanged((firebaseUser) => {
    if (firebaseUser) {
      setUser(firebaseUser);
      setUserName(firebaseUser.displayName || firebaseUser.email || "User");
    } else {
      setUser(null);
      setUserName("User");
    }
  });

  return () => unsubscribe();
}, []);

useEffect(() => {
  if (!user?.uid) return;

  const loadChats = async () => {
    try {
      const res = await getChats(user.uid);

      if (res.success) {
        setChatHistory(res.data); // ✅ store raw backend data
      }
    } catch (err) {
      console.error("Error loading chats:", err);
    }
  };

  loadChats();
}, [user]);

  const handleLogout = async () => {
  const auth = getAuth();
  await auth.signOut();

  setUser(null);
  setUserName("User");
  setMessages([]);
  navigate("/login");
};

  const handleHistoryAction = (e, action, id) => {
    e.stopPropagation();
    console.log(`Action: ${action} on chat ${id}`);
    setActiveMenuIdx(null);
    // Placeholder for actual logic
  };


  const handleCopy = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleFeedback = (idx, type) => {
    setMessages(prev => prev.map((msg, i) =>
      i === idx ? { ...msg, feedback: msg.feedback === type ? null : type } : msg
    ));
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

const handleSend = async () => {
  if (!input.trim()) return;

  try {
    const auth = getAuth();
    const currentUser = auth.currentUser;

    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }

    const userMessage = input;

    // ✅ Add user + loading together
    setMessages(prev => [
      ...prev,
      { role: "user", text: userMessage },
      { role: "bot", text: "..." }
    ]);

    setInput("");
    setTimeout(() => inputRef.current?.focus(), 50);

    // 🔥 API CALL
    const res = await sendMessage({
      message: userMessage,
      user_id: currentUser.uid,
      mode: modeMap[selectedMode],
      disappearing: isTemporaryChat
    });

    if (res.success) {
      const botReply = res.data.response;

      // ✅ Replace last "..." message
      setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: "bot",
          text: botReply
        };
        return updated;
      });
    } else {
      throw new Error("Failed response");
    }

  } catch (err) {
    console.error(err);

    setMessages(prev => {
      const updated = [...prev];
      updated[updated.length - 1] = {
        role: "bot",
        text: "Error getting response."
      };
      return updated;
    });
  }
};

const handleChatClick = (chat) => {
  setMessages([
    { role: "user", text: chat.message },
    { role: "bot", text: chat.response }
  ]);
};

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const renderInputArea = (variantClass) => (
    <div className={`input-area ${variantClass}`}>
      <div className="input-wrapper">
        <input
          ref={inputRef}
          type="text"
          placeholder="Message Sentra..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
        />
        <button
          className={`send-btn ${input.trim() ? "active" : ""}`}
          onClick={handleSend}
        >
          <Send size={18} />
        </button>
      </div>
      <p className="input-disclaimer">
        Sentra can make mistakes. Consider verifying important information.
      </p>
    </div>
  );

  return (
    <div className={`chat-app ${theme}`}>
      {/* FLOATING MENU BUTTON */}
      {!sidebarOpen && (
        <button className="icon-btn open-sidebar-btn" onClick={() => setSidebarOpen(true)}>
          <Menu size={24} />
        </button>
      )}

      {/* SIDEBAR */}
      <aside className={`chat-sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-logo"><Zap size={22} fill="currentColor" /></div>
            <h2>Sentra</h2>
          </div>
          <button className="icon-btn collapse-btn" onClick={() => setSidebarOpen(false)}>
            <PanelLeftClose size={20} />
          </button>
        </div>

        <button className="new-chat-btn" onClick={() => setMessages([])}>
          <Plus size={18} /> New Chat
        </button>

        <div className="chat-history-list">
          <p className="history-label">Recent Chats</p>
          {chatHistory.map((chat, idx) => (
            <div key={idx} className="history-item-wrapper">

              <div
                className="history-item"
                onClick={() => handleChatClick(chat)}
              >
                <MessageSquare size={16} />

                <span>
                  {chat.message?.slice(0, 30) || "New Chat"}
                </span>

                 <button 
                  className="history-menu-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveMenuIdx(activeMenuIdx === idx ? null : idx);
                  }}
                >
                  <MoreHorizontal size={16} />
                </button>
              </div>

              {activeMenuIdx === idx && (
                <div className="history-action-menu">
                  <button onClick={(e) => handleHistoryAction(e, 'Share', idx)}>
                    <Share2 size={14} /> Share
                  </button>

                  <button onClick={(e) => handleHistoryAction(e, 'Rename', idx)}>
                    <Pencil size={14} /> Rename
                  </button>

                  <div className="menu-divider" />

                  <button 
                    className="delete-action" 
                    onClick={(e) => handleHistoryAction(e, 'Delete', idx)}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              )}

            </div>
          ))}
        </div>


        <div className="sidebar-footer">
          <button className="footer-btn" onClick={toggleTheme}>
            {theme === "dark" ? (
              <><Sun size={18} /> Light Mode</>
            ) : (
              <><Moon size={18} /> Dark Mode</>
            )}
          </button>
          <button className="footer-btn">
            <Settings size={18} /> Settings
          </button>

          {user ? (
            <div className="user-profile-section">
              <div className="user-profile-info">
                <div className="user-avatar-circle">{userName.charAt(0).toUpperCase()}</div>
                <span className="user-name">{userName}</span>
              </div>
              <button className="icon-btn logout-btn" onClick={handleLogout} title="Logout">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <button className="footer-btn login-nav-btn" onClick={() => navigate("/login")}>
              <LogIn size={18} /> Log In
            </button>
          )}
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="chat-main">
        {/* MODES BAR (TOP) */}
        <div className="modes-bar">
          {initialModes.map((m) => (
            <div
              key={m.name}
              className={`mode-tab ${selectedMode === m.name ? "active" : ""}`}
              onClick={() => {
                setSelectedMode(m.name);
                if (m.name !== "Emotion") setIsTemporaryChat(false);
              }}
            >
              <span className="mode-tab-icon">{m.icon}</span>
              <span>{m.name}</span>
            </div>
          ))}
        </div>

        {/* TOP RIGHT ACTIONS */}
        <div className="chat-top-actions">
          {selectedMode === "Emotion" && (
            <button 
              className={`temp-chat-toggle ${isTemporaryChat ? 'active' : ''}`}
              onClick={() => setIsTemporaryChat(!isTemporaryChat)}
              data-tooltip={isTemporaryChat ? "Temporary mode (Not saved)" : "Storage enabled (Saved)"}
            >
              <div className="layered-icon-container">
                <MessageSquare size={22} />
                {isTemporaryChat && <div className="icon-tick-overlay"><Check size={12} strokeWidth={3} /></div>}
              </div>
            </button>

          )}
        </div>


        {/* LAYOUT LOGIC */}
        {messages.length === 0 ? (
          <div className="empty-chat-container">
            <div className="welcome-logo">
              <Zap size={48} fill="currentColor" />
            </div>
            <h1>{modeWelcomeText[selectedMode]}</h1>

            {/* Input centered directly below title */}
            {renderInputArea("centered-input")}
          </div>
        ) : (
          <div className="active-chat-container">
            <div className="messages-scroll-area">
              <div className="messages-container">
                {messages.map((msg, idx) => (
                  <div key={idx} className={`message-wrapper ${msg.role}`}>
                    <div className="message-avatar">
                      {msg.role === "user" ? <User size={20} /> : <Zap size={20} fill="currentColor" />}
                    </div>
                    <div className="message-content">
                      <div className="message-text">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {msg.text}
                        </ReactMarkdown>
                      </div>
                      <div className="message-actions">
                        <button
                          className="action-btn"
                          title="Copy"
                          onClick={() => handleCopy(msg.text, idx)}
                        >
                          {copiedIndex === idx ? <Check size={16} color="#10b981" /> : <Copy size={16} />}
                        </button>
                        {msg.role === "bot" && (
                          <>
                            <button
                              className={`action-btn ${msg.feedback === 'up' ? 'active-feedback' : ''}`}
                              title="Good Response"
                              onClick={() => handleFeedback(idx, 'up')}
                            >
                              <ThumbsUp size={16} fill={msg.feedback === 'up' ? 'currentColor' : 'none'} />
                            </button>
                            <button
                              className={`action-btn ${msg.feedback === 'down' ? 'active-feedback' : ''}`}
                              title="Bad Response"
                              onClick={() => handleFeedback(idx, 'down')}
                            >
                              <ThumbsDown size={16} fill={msg.feedback === 'down' ? 'currentColor' : 'none'} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} className="messages-end" />
              </div>
            </div>

            {/* Input anchored at the bottom */}
            {renderInputArea("bottom-input")}
          </div>
        )}
      </main>

      {/* AUTH MODAL */}
      {showAuthModal && (
        <div className="auth-modal-overlay" onClick={() => setShowAuthModal(false)}>
          <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
            <button className="auth-modal-close" onClick={() => setShowAuthModal(false)}>
              <X size={20} />
            </button>
            <div className="auth-modal-icon">
              <Zap size={32} fill="currentColor" />
            </div>
            <h3>Join Sentra to continue</h3>
            <p>Sign in to unlock the full power of Sentra — save chats, personalize responses, and more.</p>
            <div className="auth-modal-buttons">
              <button className="auth-modal-btn login" onClick={() => navigate("/login")}>
                Log In
              </button>
              <button className="auth-modal-btn signup" onClick={() => navigate("/signup")}>
                Sign Up
              </button>
            </div>
          </div>
        </div>
      )}
      {limitModal && (
  <div
    className="limit-modal-overlay"
    onClick={() => setLimitModal(false)}
  >
    <div
      className="limit-modal"
      onClick={(e) => e.stopPropagation()}
    >
      {/* ❌ CLOSE BUTTON */}
      <button
        className="limit-close"
        onClick={() => setLimitModal(false)}
      >
        ✖
      </button>

      <h3>Limit Reached</h3>
      <p>You have reached your daily limit.Try again tomorrow</p>
      <button
        className="premium-btn"
        onClick={() => navigate("/premium")}
      >
        Try Premium
      </button>
    </div>
  </div>
)}
    </div>
  );
}
