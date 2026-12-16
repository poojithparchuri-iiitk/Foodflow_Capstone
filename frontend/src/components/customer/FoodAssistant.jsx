import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, MessageCircle, Send, Sparkles, X, LoaderCircle, Maximize2, Minimize2 } from 'lucide-react';

const QUICK_PROMPTS = [
  'I want spicy biryani',
  'Suggest vegetarian food',
  'Something under ₹250',
  'I feel like eating pizza',
  'Suggest something light and healthy'
];

export default function FoodAssistant() {
  const [open, setOpen] = useState(false);
  const [large, setLarge] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  async function sendMessage(value = input) {
    const preference = value.trim();
    if (!preference || loading) return;
    setMessages((current) => [...current, { role: 'user', content: preference }]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preference })
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result?.error?.message || 'Could not get recommendations.');
      }
      setMessages((current) => [...current, { role: 'assistant', content: result.data.answer, dishes: result.data.dishes || [] }]);
    } catch (error) {
      setMessages((current) => [...current, {
        role: 'assistant',
        content: error.message || 'Something went wrong. Please try again.'
      }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-6 left-6 z-40 flex items-center gap-2 rounded-full bg-stone-900 px-4 py-3 text-sm font-semibold text-white shadow-xl transition hover:-translate-y-0.5 hover:bg-stone-800"
        aria-label="Open FoodFlow food assistant"
      >
        <MessageCircle size={19} />
        <span>Food Assistant</span>
        <Sparkles size={15} className="text-amber-300" />
      </button>

      {open && (
        <div className={`fixed left-4 z-50 flex flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl ${
          large ? 'bottom-4 h-[calc(100vh-2rem)] w-[min(900px,calc(100vw-2rem))]' : 'bottom-24 h-[min(620px,calc(100vh-8rem))] w-[min(390px,calc(100vw-2rem))]'
        }`}>
          <div className="flex items-center justify-between bg-gradient-to-r from-brand-700 to-amber-600 px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15">
                <Bot size={22} />
              </div>
              <div>
                <h3 className="font-bold">FoodFlow Assistant</h3>
                <p className="text-xs text-white/80">Personal food recommendations</p>
              </div>
            </div>
            <div className="flex gap-1">
              <button type="button" onClick={() => setLarge(!large)} className="rounded-full p-2 hover:bg-white/15" aria-label={large ? 'Shrink assistant' : 'Enlarge assistant'}>
                {large ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
              </button>
              <button type="button" onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-white/15" aria-label="Close assistant">
                <X size={19} />
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-stone-50 p-4">
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="max-w-[92%] rounded-2xl rounded-tl-sm bg-white p-4 text-sm leading-relaxed text-stone-700 shadow-sm">
                  Hi! What are you in the mood for today? Tell me your craving, cuisine, food preference or budget, and I&apos;ll suggest dishes from our restaurants.
                </div>
                <p className="px-1 text-[11px] font-bold uppercase tracking-wide text-stone-400">Try one of these</p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="rounded-full border border-brand-200 bg-white px-3 py-2 text-left text-xs font-medium text-brand-700 transition hover:border-brand-400 hover:bg-brand-50"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message, index) => (
                <div key={`${message.role}-${index}`} className="space-y-2">
                  <div className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      message.role === 'user'
                        ? 'rounded-br-sm bg-brand-600 text-white'
                        : 'rounded-bl-sm bg-white text-stone-700 shadow-sm'
                    }`}>
                      {message.content}
                    </div>
                  </div>
                  {message.dishes?.length > 0 && (
                    <div className={`grid gap-3 ${large ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2'}`}>
                      {message.dishes.map((dish) => (
                        <Link key={dish.item_id} to={`/customer/restaurant/${dish.restaurant_id}`} onClick={() => setOpen(false)}
                          className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:shadow-md">
                          <img src={dish.image_url} alt={dish.item_name} className={`w-full object-cover ${large ? 'h-40' : 'h-24'}`} />
                          <div className="p-2">
                            <p className="text-xs font-bold text-stone-800">{dish.item_name}</p>
                            <p className="text-xs text-stone-500">{dish.restaurant_name}</p>
                            <p className="text-sm font-extrabold text-brand-600">₹{dish.price} {dish.is_veg === 'Y' ? '🟢' : '🔴'}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-stone-500">
                <LoaderCircle size={15} className="animate-spin" />
                Finding tasty matches...
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(event) => { event.preventDefault(); sendMessage(); }}
            className="flex items-center gap-2 border-t border-stone-200 bg-white p-3"
          >
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="What would you like to eat?"
              maxLength={700}
              className="min-w-0 flex-1 rounded-xl border border-stone-200 bg-stone-50 px-3 py-3 text-sm text-stone-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Send message"
            >
              <Send size={17} />
            </button>
          </form>
          <p className="bg-white px-4 pb-2 text-center text-[10px] text-stone-400">AI suggestions are based on the current restaurant menu.</p>
        </div>
      )}
    </>
  );
}
