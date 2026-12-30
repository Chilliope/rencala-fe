import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, MessageCircle, Send, UsersRound } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import api, { getApiError } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';

function Avatar({ user }) {
    return user?.avatar_url
        ? <img src={user.avatar_url} alt="" referrerPolicy="no-referrer" className="size-10 rounded-2xl object-cover" />
        : <div className="grid size-10 place-items-center rounded-2xl bg-[#e9e4d4] text-[#777650]"><UsersRound size={17} /></div>;
}

export default function ChatPage() {
    const toast = useToast();
    const location = useLocation();
    const [conversations, setConversations] = useState([]);
    const [friends, setFriends] = useState([]);
    const [activeFriend, setActiveFriend] = useState(location.state?.friend || null);
    const [messages, setMessages] = useState([]);
    const [draft, setDraft] = useState('');
    const [conversationLoading, setConversationLoading] = useState(false);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const lastId = useRef(0);
    const messagesContainerRef = useRef(null);

    async function loadInbox() {
        try {
            const [inbox, friendResponse] = await Promise.all([api.get('/chat'), api.get('/friends')]);
            setConversations(inbox.data.data || []);
            setFriends(friendResponse.data.data || []);
        } catch (error) {
            toast(getApiError(error, 'Could not load messages.'), 'error');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => { loadInbox(); }, []);

    async function fetchMessages(friend, initial = false) {
        if (!friend) return;
        if (initial) setConversationLoading(true);
        try {
            // Poll the latest 100 messages so read_at updates for existing
            // messages are merged along with messages that arrived recently.
            const params = { limit: 100 };
            const response = await api.get('/chat/' + friend.id + '/messages', { params });
            const fresh = response.data.data || [];
            if (initial) {
                setMessages(fresh);
                lastId.current = fresh.reduce((max, message) => Math.max(max, Number(message.id) || 0), 0);
            } else {
                setMessages(current => {
                    const byId = new Map(current.map(message => [Number(message.id), message]));
                    fresh.forEach(message => {
                        const id = Number(message.id);
                        byId.set(id, { ...byId.get(id), ...message });
                    });
                    return [...byId.values()].sort((a, b) => Number(a.id) - Number(b.id));
                });
                if (fresh.length) {
                    lastId.current = fresh.reduce((max, message) => Math.max(max, Number(message.id) || 0), lastId.current);
                }
            }
        } catch (error) {
            if (initial) toast(getApiError(error, 'Could not load this conversation.'), 'error');
        } finally {
            if (initial) setConversationLoading(false);
        }
    }

    useEffect(() => {
        if (!activeFriend) return undefined;
        lastId.current = 0;
        setMessages([]);
        fetchMessages(activeFriend, true);
        const timer = window.setInterval(() => fetchMessages(activeFriend, false), 3500);
        return () => window.clearInterval(timer);
    }, [activeFriend?.id]);

    useEffect(() => {
        const container = messagesContainerRef.current;
        if (container) container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
    }, [messages]);

    async function sendMessage(event) {
        event.preventDefault();
        const body = draft.trim();
        if (!body || !activeFriend || sending) return;
        setSending(true);
        try {
            const response = await api.post('/chat/' + activeFriend.id + '/messages', { body });
            setMessages(current => [...current, response.data.data]);
            lastId.current = Math.max(lastId.current, Number(response.data.data.id) || 0);
            setDraft('');
            loadInbox();
        } catch (error) {
            toast(getApiError(error, 'Message could not be sent.'), 'error');
        } finally {
            setSending(false);
        }
    }

    return <div data-motion-item className="grid h-full min-h-0 flex-1 grid-rows-[minmax(0,1fr)] overflow-hidden rounded-[28px] border border-white/80 bg-[#fbf8f0] float-shadow lg:grid-cols-[300px_1fr]">
        <aside className={(activeFriend ? 'hidden lg:flex' : 'flex') + ' flex-col border-b border-[#eae4d7] lg:border-b-0 lg:border-r'}>
            <div className="border-b border-[#eae4d7] p-5"><p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-[#777650]">YOUR CONNECTIONS</p><h2 className="mt-1 font-display text-lg font-extrabold text-ink">Messages</h2><p className="mt-1 text-[10px] text-muted">Only accepted friends can chat.</p></div>
            <div className="soft-scrollbar flex-1 space-y-1 overflow-y-auto p-3">
                {loading ? <p className="p-4 text-xs text-muted">Loading inbox…</p> : conversations.map(conversation => <button key={conversation.conversation_id} onClick={() => setActiveFriend({ id: conversation.friend_id, name: conversation.name, avatar_url: conversation.avatar_url, github_username: conversation.github_username })} className={'flex w-full items-center gap-3 rounded-2xl p-3 text-left transition ' + (activeFriend?.id === conversation.friend_id ? 'bg-[#e9e4d4]' : 'hover:bg-[#f2eee3]')}><Avatar user={conversation} /><div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-2"><p className="truncate text-xs font-extrabold text-ink">{conversation.name}</p>{Number(conversation.unread_count) > 0 && <span className="grid size-5 place-items-center rounded-full bg-[#68694a] text-[9px] font-bold text-white">{conversation.unread_count}</span>}</div><p className="mt-1 truncate text-[10px] text-muted">{conversation.last_message || 'Say hello to your friend'}</p></div></button>)}
                {conversations.length === 0 && !loading && <div className="px-4 py-7 text-center"><MessageCircle size={22} className="mx-auto text-[#b6ad96]" /><p className="mt-3 text-xs font-bold text-ink">No conversations yet.</p><p className="mt-1 text-[10px] leading-5 text-muted">Accept a friend request or visit your friends list to start a conversation.</p></div>}
            </div>
            {friends.length > 0 && <div className="border-t border-[#eae4d7] p-4"><p className="mb-2 text-[9px] font-extrabold uppercase tracking-[.15em] text-muted">START A CONVERSATION</p><div className="flex flex-wrap gap-2">{friends.filter(friend => !conversations.some(conversation => conversation.friend_id === friend.id)).slice(0, 5).map(friend => <button key={friend.id} onClick={() => setActiveFriend(friend)} className="rounded-full border border-[#e5dece] bg-white px-3 py-2 text-[9px] font-bold text-[#77704f]">{friend.name}</button>)}</div></div>}
        </aside>

        <section className={(activeFriend ? 'flex' : 'hidden lg:flex') + ' min-h-0 flex-col'}>
            {activeFriend ? <>
                <header className="flex shrink-0 items-center gap-3 border-b border-[#eae4d7] px-4 py-4 sm:px-6"><button onClick={() => setActiveFriend(null)} className="rounded-xl p-2 text-muted hover:bg-[#f0ecdf] lg:hidden"><ArrowLeft size={17} /></button><Avatar user={activeFriend} /><div className="min-w-0"><p className="truncate text-sm font-extrabold text-ink">{activeFriend.name}</p><p className="text-[10px] text-muted">@{activeFriend.github_username || 'Rencala friend'}</p></div><span className="ml-auto rounded-full bg-[#e9e4d4] px-3 py-1.5 text-[9px] font-bold text-[#77704f]">Friends</span></header>
                <div ref={messagesContainerRef} className="soft-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain bg-[#f6f2e8] px-4 py-5 sm:px-6">
                    {conversationLoading && <p className="py-3 text-center text-[10px] text-muted">Loading messages…</p>}
                    {!conversationLoading && messages.length === 0 && <div className="grid min-h-[300px] place-items-center text-center"><div><MessageCircle size={26} className="mx-auto text-[#b7ad95]" /><p className="mt-3 text-xs font-bold text-ink">A new conversation.</p><p className="mt-1 text-[10px] text-muted">Say hello to {activeFriend.name.split(' ')[0]}.</p></div></div>}
                    {messages.map(message => {
                        const own = Number(message.sender_id) !== Number(activeFriend.id);
                        return <div key={message.id} className={'flex ' + (own ? 'justify-end' : 'justify-start')}><div className={'max-w-[82%] rounded-[20px] px-4 py-3 shadow-sm sm:max-w-[70%] ' + (own ? 'rounded-br-md bg-[#68694a] text-white' : 'rounded-bl-md border border-[#e8e1d2] bg-[#fffdf7] text-ink')}><p className="whitespace-pre-wrap break-words text-[12px] leading-5">{message.body}</p><p className={'mt-1.5 text-right text-[8px] ' + (own ? 'text-white/55' : 'text-muted')}>{message.created_at ? new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(new Date(message.created_at.replace(' ', 'T') + (message.created_at.endsWith('Z') ? '' : 'Z'))) : ''}{own && message.read_at ? ' · read' : ''}</p></div></div>;
                    })}
                </div>
                <form onSubmit={sendMessage} className="flex shrink-0 items-center gap-2 border-t border-[#eae4d7] bg-[#fbf8f0] p-4 sm:p-5"><input maxLength={4000} value={draft} onChange={event => setDraft(event.target.value)} placeholder="Write a message…" className="min-w-0 flex-1 rounded-full border border-[#e7e0d0] bg-[#f5f1e7] px-5 py-3 text-xs outline-none focus:border-[#aaa27e] focus:bg-white" /><button disabled={!draft.trim() || sending} className="grid size-11 shrink-0 place-items-center rounded-full bg-[#5f6043] text-white shadow-md transition hover:-translate-y-0.5 disabled:opacity-40"><Send size={16} /></button></form>
            </> : <div className="grid flex-1 place-items-center p-8 text-center"><div><div className="mx-auto grid size-16 place-items-center rounded-[24px] bg-[#e9e4d4] text-[#777650]"><MessageCircle size={27} /></div><h3 className="mt-4 font-display text-xl font-extrabold text-ink">A little hello goes a long way.</h3><p className="mt-2 max-w-xs text-xs leading-5 text-muted">Choose a friend to start chatting. Rencala only opens conversations between accepted friends.</p></div></div>}
        </section>
    </div>;
}
