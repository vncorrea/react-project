import React, { useState } from 'react';
import './Main.css';

const Main = () => {
  const [messages, setMessages] = useState([
    { id: 1, text: "Olá! Como posso ajudá-lo hoje?", isAI: true },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: inputValue,
      isAI: false
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simular resposta da IA
    setTimeout(() => {
      const aiResponse = {
        id: Date.now() + 1,
        text: `Entendi sua mensagem: "${inputValue}". Como posso ajudá-lo com isso?`,
        isAI: true
      };
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1500);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <main className="main">
      <div className="container">
        <section className="hero">
          <h2>Bem-vindo ao AI Assistant</h2>
          <p>Uma plataforma inteligente para conversar com IA e explorar suas capacidades</p>
        </section>

        <section className="chat-section">
          <div className="chat-container">
            <div className="chat-messages">
              {messages.map(message => (
                <div key={message.id} className={`message ${message.isAI ? 'ai-message' : 'user-message'}`}>
                  <div className="message-content">
                    {message.text}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="message ai-message">
                  <div className="message-content typing">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              )}
            </div>
            
            <div className="chat-input">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Digite sua mensagem..."
                className="message-input"
              />
              <button onClick={handleSendMessage} className="send-button">
                Enviar
              </button>
            </div>
          </div>
        </section>

        <section className="features">
          <h3>Recursos Principais</h3>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🧠</div>
              <h4>IA Inteligente</h4>
              <p>Conversas naturais com inteligência artificial avançada</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h4>Resposta Rápida</h4>
              <p>Respostas instantâneas para suas perguntas</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h4>Seguro</h4>
              <p>Suas conversas são privadas e seguras</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Main;
