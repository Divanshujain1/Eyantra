import React, { useState, useRef, useEffect } from 'react';
import { getGeminiResponse, initializeGemini, ChatMessage } from '../../services/gemini';
import { X, Send, Image as ImageIcon, Volume2, Loader2, Leaf, Mic, VolumeX, Sparkles } from 'lucide-react';

const FreshGuardAI: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [isAutoSpeak, setIsAutoSpeak] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [showWelcome, setShowWelcome] = useState(true);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const recognitionRef = useRef<any>(null);

    useEffect(() => {
        initializeGemini();
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.interimResults = false;
            recognitionRef.current.lang = 'en-US';
            recognitionRef.current.onresult = (event: any) => {
                setInput(prev => (prev ? prev + ' ' : '') + event.results[0][0].transcript);
                setIsListening(false);
            };
            recognitionRef.current.onerror = () => setIsListening(false);
            recognitionRef.current.onend = () => setIsListening(false);
        }
    }, []);

    useEffect(() => { scrollToBottom(); }, [messages]);

    useEffect(() => {
        if (isAutoSpeak && messages.length > 0) {
            const lastMsg = messages[messages.length - 1];
            if (lastMsg.role === 'model') speakText(lastMsg.text);
        }
    }, [messages, isAutoSpeak]);

    const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setSelectedImage(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const speakText = (text: string) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(text);
            u.rate = 0.95;
            window.speechSynthesis.speak(u);
        }
    };

    const toggleListening = () => {
        if (!recognitionRef.current) { alert("Speech recognition not supported."); return; }
        if (isListening) { recognitionRef.current.stop(); setIsListening(false); }
        else { recognitionRef.current.start(); setIsListening(true); }
    };

    const handleQuickAction = (text: string) => { setInput(text); setShowWelcome(false); };

    const handleSend = async () => {
        if ((!input.trim() && !selectedImage) || isLoading) return;
        setShowWelcome(false);
        const newUserMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input, image: selectedImage || undefined, timestamp: Date.now() };
        setMessages(prev => [...prev, newUserMsg]);
        setInput(''); setSelectedImage(null); setIsLoading(true);
        try {
            const responseText = await getGeminiResponse(messages, newUserMsg.text, newUserMsg.image);
            setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'model', text: responseText, timestamp: Date.now() }]);
        } catch { setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'model', text: "Sorry, something went wrong. Please try again!", timestamp: Date.now() }]); }
        finally { setIsLoading(false); }
    };

    const quickActions = [
        { emoji: "🌱", label: "Prevent spoilage" },
        { emoji: "🍅", label: "Storage tips" },
        { emoji: "🦠", label: "Detect diseases" },
        { emoji: "💧", label: "Humidity advice" },
    ];

    const formatTime = (ts: number) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    return (
        <>
            <style>{`
                @keyframes fg-pop { 0%{opacity:0;transform:translateY(20px) scale(.95)} 100%{opacity:1;transform:translateY(0) scale(1)} }
                @keyframes fg-msg { 0%{opacity:0;transform:translateY(6px)} 100%{opacity:1;transform:translateY(0)} }
                @keyframes fg-bob { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
                @keyframes fg-dot { 0%,80%,100%{transform:scale(0)} 40%{transform:scale(1)} }
                @keyframes fg-pulse { 0%{box-shadow:0 0 0 0 rgba(74,222,128,.55)} 70%{box-shadow:0 0 0 10px rgba(74,222,128,0)} 100%{box-shadow:0 0 0 0 rgba(74,222,128,0)} }
                .fg-pop{animation:fg-pop .35s cubic-bezier(.16,1,.3,1) forwards}
                .fg-msg{animation:fg-msg .25s ease-out forwards}
                .fg-bob{animation:fg-bob 2.5s ease-in-out infinite}
                .fg-d1{animation:fg-dot 1.2s ease-in-out infinite}
                .fg-d2{animation:fg-dot 1.2s ease-in-out .15s infinite}
                .fg-d3{animation:fg-dot 1.2s ease-in-out .3s infinite}
                .fg-pulse{animation:fg-pulse 2s ease-in-out infinite}
                .fg-sb::-webkit-scrollbar{width:4px}
                .fg-sb::-webkit-scrollbar-track{background:transparent}
                .fg-sb::-webkit-scrollbar-thumb{background:#e5e7eb;border-radius:9px}
            `}</style>

            <div className="fixed bottom-5 right-5 z-50" style={{ fontFamily: "Inter, 'Segoe UI', system-ui, sans-serif" }}>

                {/* ========== CHAT WINDOW ========== */}
                {isOpen && (
                    <div className="mb-3 fg-pop" style={{ width: 370, height: 580, maxHeight: 'calc(100vh - 100px)' }}>
                        <div className="w-full h-full bg-white rounded-[24px] flex flex-col overflow-hidden"
                            style={{ boxShadow: '0 12px 48px -8px rgba(0,0,0,.12), 0 0 0 1px rgba(0,0,0,.04)' }}>

                            {/* HEADER — clean white/green */}
                            <div className="px-5 py-4 flex items-center justify-between bg-white border-b border-gray-100">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
                                        style={{ background: 'linear-gradient(135deg, #dcfce7, #bbf7d0)' }}>
                                        <Leaf className="w-5 h-5" style={{ color: '#16a34a' }} />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-[15px] text-gray-800 leading-tight">Fresh Guard AI</h3>
                                        <div className="flex items-center gap-1">
                                            <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                                            <span className="text-[11px] text-gray-400 font-medium">Online</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={() => setIsAutoSpeak(!isAutoSpeak)}
                                        className={`p-2 rounded-xl transition-colors ${isAutoSpeak ? 'bg-green-50 text-green-600' : 'text-gray-300 hover:text-gray-500 hover:bg-gray-50'}`}
                                    >
                                        {isAutoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                                    </button>
                                    <button onClick={() => setIsOpen(false)} className="p-2 rounded-xl text-gray-300 hover:text-gray-500 hover:bg-gray-50 transition-colors">
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            {/* MESSAGES */}
                            <div className="flex-1 overflow-y-auto fg-sb px-4 py-4 space-y-4 bg-[#fafbfc]">

                                {/* Welcome */}
                                {messages.length === 0 && showWelcome && (
                                    <div className="fg-msg pt-4">
                                        <div className="text-center mb-5">
                                            <div className="inline-flex items-center justify-center w-14 h-14 rounded-[18px] mb-3 fg-bob"
                                                style={{ background: 'linear-gradient(135deg, #dcfce7, #bbf7d0)' }}>
                                                <Leaf className="w-7 h-7" style={{ color: '#16a34a' }} />
                                            </div>
                                            <h4 className="text-base font-semibold text-gray-800 mb-1">Hi! I'm Fresh Guard 🌿</h4>
                                            <p className="text-[13px] text-gray-400 max-w-[250px] mx-auto leading-relaxed">
                                                Your AI agriculture expert. Ask me anything about crops, soil, or plant health.
                                            </p>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            {quickActions.map((qa, i) => (
                                                <button key={i} onClick={() => handleQuickAction(qa.label)}
                                                    className="text-left p-3 bg-white rounded-2xl border border-gray-100 hover:border-green-200 hover:shadow-sm transition-all duration-200 group">
                                                    <span className="text-base block mb-0.5">{qa.emoji}</span>
                                                    <span className="text-[12px] text-gray-500 group-hover:text-green-600 transition-colors leading-snug">{qa.label}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Messages */}
                                {messages.map((msg) => (
                                    <div key={msg.id} className={`flex fg-msg ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        <div className="max-w-[80%]">
                                            <div className={`rounded-[18px] px-4 py-2.5 ${msg.role === 'user'
                                                ? 'text-white rounded-br-md'
                                                : 'bg-white border border-gray-100 text-gray-700 rounded-bl-md shadow-sm'}`}
                                                style={msg.role === 'user' ? { background: 'linear-gradient(135deg, #22c55e, #16a34a)' } : {}}>

                                                {msg.image && (
                                                    <img src={msg.image} alt="Upload" className="w-full h-32 object-cover rounded-xl mb-2" />
                                                )}
                                                <p className="text-[13px] leading-[1.55] whitespace-pre-wrap">{msg.text}</p>

                                                {msg.role === 'model' && (
                                                    <button onClick={() => speakText(msg.text)}
                                                        className="mt-2 flex items-center gap-1 text-[11px] text-green-500 hover:text-green-600 px-1.5 py-0.5 rounded-lg hover:bg-green-50 transition-colors">
                                                        <Volume2 className="w-3 h-3" /> Listen
                                                    </button>
                                                )}
                                            </div>
                                            <div className={`text-[10px] text-gray-300 mt-1 px-1 ${msg.role === 'user' ? 'text-right' : ''}`}>
                                                {formatTime(msg.timestamp)}
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {/* Typing dots */}
                                {isLoading && (
                                    <div className="flex justify-start fg-msg">
                                        <div className="bg-white border border-gray-100 rounded-[18px] rounded-bl-md px-5 py-3.5 shadow-sm flex items-center gap-1.5">
                                            <span className="w-2 h-2 rounded-full bg-green-400 fg-d1" />
                                            <span className="w-2 h-2 rounded-full bg-green-300 fg-d2" />
                                            <span className="w-2 h-2 rounded-full bg-green-200 fg-d3" />
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* INPUT */}
                            <div className="px-4 py-3 bg-white border-t border-gray-100">
                                {selectedImage && (
                                    <div className="flex items-center gap-2 mb-2.5 p-2 bg-green-50 rounded-xl fg-msg">
                                        <img src={selectedImage} alt="Preview" className="w-9 h-9 object-cover rounded-lg" />
                                        <span className="text-[12px] text-green-600 font-medium flex-1">Image attached</span>
                                        <button onClick={() => setSelectedImage(null)} className="text-gray-300 hover:text-red-400 transition-colors p-1">
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                )}

                                <div className="flex items-end gap-2">
                                    <button onClick={() => fileInputRef.current?.click()}
                                        className="flex-shrink-0 p-2 text-gray-300 hover:text-green-500 hover:bg-green-50 rounded-xl transition-colors">
                                        <ImageIcon className="w-5 h-5" />
                                    </button>
                                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageSelect} />

                                    <div className="flex-1 flex items-end rounded-2xl border border-gray-200 focus-within:border-green-300 transition-colors bg-gray-50 px-3 py-1">
                                        <textarea
                                            value={input}
                                            onChange={(e) => setInput(e.target.value)}
                                            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                                            placeholder={isListening ? "🎤 Listening..." : "Type a message..."}
                                            className="w-full bg-transparent border-none focus:ring-0 focus:outline-none text-[13px] text-gray-700 placeholder-gray-300 py-2 resize-none max-h-20"
                                            rows={1}
                                        />
                                        <button onClick={toggleListening}
                                            className={`flex-shrink-0 p-1.5 rounded-lg mb-0.5 transition-all ${isListening
                                                ? 'bg-red-500 text-white animate-pulse' : 'text-gray-300 hover:text-green-500'}`}>
                                            <Mic className="w-4 h-4" />
                                        </button>
                                    </div>

                                    <button onClick={handleSend}
                                        disabled={(!input.trim() && !selectedImage) || isLoading}
                                        className={`flex-shrink-0 p-2.5 rounded-xl transition-all duration-200 ${(input.trim() || selectedImage) && !isLoading
                                            ? 'text-white shadow-md hover:shadow-lg hover:scale-105 active:scale-95'
                                            : 'bg-gray-100 text-gray-300 cursor-not-allowed'}`}
                                        style={(input.trim() || selectedImage) && !isLoading ? { background: 'linear-gradient(135deg, #22c55e, #16a34a)' } : {}}>
                                        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                                    </button>
                                </div>

                                <div className="text-center mt-2">
                                    <span className="text-[10px] text-gray-200">Powered by Gemini AI</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* ========== FAB BUTTON ========== */}
                {!isOpen && (
                    <button onClick={() => setIsOpen(true)}
                        className="group flex items-center gap-2 text-white p-4 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 fg-pulse"
                        style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)' }}>
                        <Leaf className="w-6 h-6 group-hover:rotate-12 transition-transform duration-300" />
                        <span className="max-w-0 overflow-hidden group-hover:max-w-[130px] transition-all duration-500 ease-in-out whitespace-nowrap font-semibold text-sm pr-0 group-hover:pr-1">
                            Ask Fresh Guard
                        </span>
                    </button>
                )}
            </div>
        </>
    );
};

export default FreshGuardAI;
