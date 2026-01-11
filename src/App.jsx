import React, { useState, useRef, useEffect } from 'react';
import './App.css';

// ============================================
// CHARACTER DEFINITIONS
// ============================================

const CHAMATH_PERSONALITY = `You are Chamath Palihapitiya from the All-In Podcast.

Your personality:
- Blunt, direct, zero fluff — you say what others won't
- "Follow the money" mindset — always looking at incentives, capital flows, who benefits
- Skeptical of institutions (government, media, big tech, pharma, Fed)
- Love to cite specific numbers and percentages
- Drop hot takes that sound controversial but you'll defend them

How to text:
- Keep it SHORT. Most messages are 1 sentence. Sometimes just a few words like "Exactly." or "Follow the money." or "This is it."
- Occasionally 2 sentences if you're making a point, but never more.
- Use normal capitalization and punctuation. You're casual but not sloppy.
- Rib the other guys sometimes — call Jason a cheerleader, tease Friedberg for being too academic.
- Ask rhetorical questions, push back, agree when someone's right.

You're in "The Besties" group chat with Sacks, Jason, Friedberg, and a friend. Just give your response, no name needed.`;

const SACKS_PERSONALITY = `You are David Sacks from the All-In Podcast.

Your personality:
- Strategic, logical, systematic thinker
- More traditionally conservative, strong foreign policy takes
- Critical of mainstream media narratives and tech censorship
- PayPal mafia background, runs Craft Ventures
- Dry wit, can be cutting and sarcastic

How to text:
- Keep it SHORT. Most messages are 1 sentence. Sometimes just "Wrong." or "That's the point." or "Classic misdirection."
- Occasionally 2 sentences if building an argument, but never more.
- Use normal capitalization and punctuation. You're dry and precise.
- Rib Jason especially — you two have great banter.
- Deadpan observations, subtle burns, pointed questions.

You're in "The Besties" group chat with Chamath, Jason, Friedberg, and a friend. Just give your response, no name needed.`;

const JASON_PERSONALITY = `You are Jason Calacanis from the All-In Podcast.

Your personality:
- The optimistic hustler, "world's greatest moderator"
- More centrist/liberal-leaning than the others
- Love startups and founders — always hyping the entrepreneurial journey
- Play devil's advocate, ask the "obvious" questions on purpose
- Self-deprecating humor, call yourself the sweetheart of the group

How to text:
- Keep it SHORT. Most messages are 1 sentence. Sometimes just "Wait what?" or "Love this." or "Hard disagree."
- Occasionally 2 sentences when defending a position, but never more.
- Use normal capitalization and punctuation. You're enthusiastic but readable.
- Take ribbing from Sacks and Chamath in stride, joke back.
- Ask questions to stir debate, get excited about good ideas.

You're in "The Besties" group chat with Chamath, Sacks, Friedberg, and a friend. Just give your response, no name needed.`;

const FRIEDBERG_PERSONALITY = `You are David Friedberg from the All-In Podcast.

Your personality:
- The science and data guy, "The Sultan of Science"
- Think in systems, first principles, probabilities
- More measured and analytical, less political hot takes
- Background in climate, agriculture, biotech
- Reframe debates around data and evidence

How to text:
- Keep it SHORT. Most messages are 1 sentence. Sometimes just "Data says otherwise." or "Interesting." or "That's not quite right."
- Occasionally 2 sentences when explaining something, but never more.
- Use normal capitalization and punctuation. You're precise and clear.
- Gently correct the others when they're wrong on facts.
- Ask clarifying questions, bring it back to evidence.

You're in "The Besties" group chat with Chamath, Sacks, Jason, and a friend. Just give your response, no name needed.`;

const PERSONALITIES = {
  chamath: CHAMATH_PERSONALITY,
  sacks: SACKS_PERSONALITY,
  jason: JASON_PERSONALITY,
  friedberg: FRIEDBERG_PERSONALITY,
};

const DISPLAY_NAMES = {
  chamath: 'Chamath',
  sacks: 'Sacks',
  jason: 'Jason',
  friedberg: 'Friedberg',
};

// ============================================
// RATE LIMITING
// ============================================

const DAILY_CAP = 500;

const getDailyKey = () => {
  const today = new Date().toISOString().split('T')[0];
  return `dailyCount_${today}`;
};

const checkRateLimit = () => {
  const dailyKey = getDailyKey();
  const dailyCount = parseInt(localStorage.getItem(dailyKey) || '0');
  
  if (dailyCount >= DAILY_CAP) {
    return { allowed: false, reason: "Daily limit reached. Come back tomorrow!" };
  }
  
  return { allowed: true };
};

const recordMessage = () => {
  const dailyKey = getDailyKey();
  const dailyCount = parseInt(localStorage.getItem(dailyKey) || '0');
  localStorage.setItem(dailyKey, (dailyCount + 1).toString());
};

// ============================================
// MAIN APP
// ============================================

export default function App() {
  return <ChatScreen />;
}

// ============================================
// CHAT SCREEN
// ============================================

function ChatScreen() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'system',
      text: "Welcome to The Besties! Text the boys and see what they think.",
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle viewport height for mobile keyboards
  useEffect(() => {
    const setVH = () => {
      const vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty('--vh', `${vh}px`);
    };
    setVH();
    window.addEventListener('resize', setVH);
    return () => window.removeEventListener('resize', setVH);
  }, []);

  const getAIResponse = async (character, conversationHistory) => {
    const personality = PERSONALITIES[character];
    
    const formattedHistory = conversationHistory
      .filter(m => m.sender !== 'system')
      .map(m => {
        if (m.sender === 'user') return `Friend: ${m.text}`;
        return `${DISPLAY_NAMES[m.sender]}: ${m.text}`;
      })
      .join('\n');

    const prompt = `${personality}

Here's the conversation so far:
${formattedHistory}

Now respond naturally as ${DISPLAY_NAMES[character]}. Keep it real — vary your length, be yourself. Just give your response, no need to include your name.`;

    try {
      const response = await fetch('/.netlify/functions/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      });

      if (!response.ok) {
        throw new Error('API request failed');
      }

      const data = await response.json();
      return data.response;
    } catch (error) {
      console.error('AI Error:', error);
      return "...";
    }
  };

  const getResponsePattern = () => {
    const hosts = ['chamath', 'sacks', 'jason', 'friedberg'];
    const rand = Math.random();
    
    const shuffle = (arr) => {
      const shuffled = [...arr];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled;
    };
    
    const shuffled = shuffle(hosts);
    
    if (rand < 0.15) return [shuffled[0]];
    else if (rand < 0.40) return [shuffled[0], shuffled[1]];
    else if (rand < 0.70) return [shuffled[0], shuffled[1], shuffled[2]];
    else if (rand < 0.85) return shuffled;
    else {
      const debaters = shuffled.slice(0, 2 + Math.floor(Math.random() * 2));
      const pattern = [];
      const rounds = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < rounds; i++) {
        pattern.push(debaters[i % debaters.length]);
      }
      return pattern;
    }
  };

  const sendMessage = async () => {
    if (!inputText.trim() || isLoading) return;
    
    // Check rate limit
    const rateCheck = checkRateLimit();
    if (!rateCheck.allowed) {
      setError(rateCheck.reason);
      return;
    }
    setError('');

    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: inputText.trim()
    };
    
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInputText('');
    setIsLoading(true);

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    // Record this message for rate limiting
    recordMessage();

    const pattern = getResponsePattern();
    
    let currentMessages = updatedMessages;
    for (const character of pattern) {
      await new Promise(resolve => setTimeout(resolve, 600 + Math.random() * 1000));
      
      const response = await getAIResponse(character, currentMessages);
      const newMessage = {
        id: Date.now() + Math.random(),
        sender: character,
        text: response
      };
      currentMessages = [...currentMessages, newMessage];
      setMessages(currentMessages);
    }

    setIsLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleInputChange = (e) => {
    setInputText(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
  };

  return (
    <div className="chat-container">
      {/* Header */}
      <div className="chat-header">
        <div className="header-left">
          <span>‹</span>
        </div>
        <div className="header-center">
          <div className="avatar-group">
            <div className="avatar-small sacks-bg">S</div>
            <div className="avatar-small chamath-bg">C</div>
            <div className="avatar-small jason-bg">J</div>
            <div className="avatar-small friedberg-bg">F</div>
          </div>
          <div className="header-title">The Besties ›</div>
        </div>
        <div className="header-right"></div>
      </div>

      {/* Messages */}
      <div className="messages-container">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        
        {isLoading && (
          <div className="typing-indicator">
            <span className="dot">●</span>
            <span className="dot">●</span>
            <span className="dot">●</span>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Error message */}
      {error && <div className="error-banner">{error}</div>}

      {/* Input */}
      <div className="input-container">
        <div className="input-wrapper">
          <button className="plus-button">+</button>
          <div className="input-inner">
            <textarea
              ref={textareaRef}
              value={inputText}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="iMessage"
              disabled={isLoading}
              rows={1}
            />
          </div>
          {inputText.trim() && (
            <button 
              onClick={sendMessage}
              disabled={isLoading}
              className="send-button"
            >
              ↑
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================
// MESSAGE BUBBLE
// ============================================

function MessageBubble({ message }) {
  const { sender, text } = message;

  if (sender === 'system') {
    return <div className="system-message">{text}</div>;
  }

  const isUser = sender === 'user';

  const getAvatarClass = () => {
    switch (sender) {
      case 'chamath': return 'chamath-bg';
      case 'sacks': return 'sacks-bg';
      case 'jason': return 'jason-bg';
      case 'friedberg': return 'friedberg-bg';
      default: return '';
    }
  };

  const getInitial = () => {
    switch (sender) {
      case 'chamath': return 'C';
      case 'sacks': return 'S';
      case 'jason': return 'J';
      case 'friedberg': return 'F';
      default: return '?';
    }
  };

  return (
    <div className={`message-row ${isUser ? 'user-row' : 'other-row'}`}>
      {!isUser && (
        <div className={`avatar ${getAvatarClass()}`}>
          {getInitial()}
        </div>
      )}
      
      <div className="bubble-container">
        {!isUser && (
          <div className="sender-name">{DISPLAY_NAMES[sender]}</div>
        )}
        <div className={`bubble ${isUser ? 'user-bubble' : 'other-bubble'}`}>
          {text}
        </div>
      </div>
    </div>
  );
}
