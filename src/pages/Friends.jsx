import { useEffect, useState } from 'react';
import { Check, MessageCircle, Search, UserPlus, UserRound, UserX, UsersRound, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import api, { getApiError } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';

function Avatar({ user, size = 'size-11' }) {
    return user.avatar_url
        ? <img src={user.avatar_url} alt="" referrerPolicy="no-referrer" className={size + ' rounded-2xl object-cover'} />
        : <div className={size + ' grid place-items-center rounded-2xl bg-[#e9e4d4] text-[#777650]'}><UserRound size={19} /></div>;
}

function userHandle(user) {
    return user.github_username ? '@' + user.github_username : 'Google member';
}

export default function FriendsPage() {
    const toast = useToast();
    const [friends, setFriends] = useState([]);
    const [incoming, setIncoming] = useState([]);
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [loading, setLoading] = useState(true);

    async function load() {
        setLoading(true);
        try {
            const [friendResponse, requestResponse] = await Promise.all([
                api.get('/friends'),
                api.get('/friends/requests', { params: { direction: 'incoming' } }),
            ]);
            setFriends(friendResponse.data.data || []);
            setIncoming(requestResponse.data.data || []);
        } catch (error) {
            toast(getApiError(error, 'Could not load your friends.'), 'error');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => { load(); }, []);

    async function search(event) {
        event.preventDefault();
        if (query.trim().length < 2) {
            toast('Type at least two characters to search.', 'info');
            return;
        }
        setSearching(true);
        try {
            const response = await api.get('/friends/search', { params: { q: query.trim() } });
            setResults(response.data.data || []);
        } catch (error) {
            toast(getApiError(error), 'error');
        } finally {
            setSearching(false);
        }
    }

    async function sendRequest(person) {
        try {
            await api.post('/friends/requests', { recipient_id: person.id });
            toast('Friend request sent.');
            setResults(current => current.map(item => item.id === person.id ? { ...item, relationship: 'outgoing' } : item));
        } catch (error) {
            toast(getApiError(error), 'error');
        }
    }

    async function respond(request, action) {
        try {
            await api.post('/friends/requests/' + request.id + '/' + action);
            toast(action === 'accept' ? 'You are friends now.' : 'Request declined.', 'info');
            await load();
        } catch (error) {
            toast(getApiError(error), 'error');
        }
    }

    async function removeFriend(friend) {
        if (!window.confirm('Remove ' + friend.name + ' from your friends? Their chat history will be deleted.')) return;
        try {
            await api.delete('/friends/' + friend.id);
            toast('Friend removed.');
            await load();
        } catch (error) {
            toast(getApiError(error), 'error');
        }
    }

    return <div className="space-y-6">
        <section data-motion-item className="rounded-[26px] border border-white/80 bg-[#e3dac5] p-5 float-shadow sm:p-6">
            <div className="flex items-center gap-3"><div className="grid size-10 place-items-center rounded-2xl bg-white/60 text-[#77704f]"><UsersRound size={18} /></div><div><h2 className="font-display text-xl font-extrabold text-[#403d30]">Find your people.</h2><p className="text-[11px] text-[#77715f]">Search by display name or GitHub username.</p></div></div>
            <form onSubmit={search} className="mt-5 flex gap-2"><div className="relative flex-1"><Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search Rencala users…" className="w-full rounded-full border border-white/80 bg-[#fbf8f0] py-3 pl-11 pr-4 text-xs outline-none focus:border-[#aaa27e]" /></div><button disabled={searching} className="rounded-full bg-[#5f6043] px-5 text-[10px] font-extrabold text-white disabled:opacity-50">{searching ? 'Searching…' : 'Search'}</button></form>
            {results.length > 0 && <div className="mt-4 space-y-2">{results.map(person => <div key={person.id} className="flex items-center gap-3 rounded-2xl border border-white/70 bg-[#fbf8f0]/75 p-3"><Avatar user={person} /><div className="min-w-0 flex-1"><p className="truncate text-xs font-extrabold text-ink">{person.name}</p><p className="text-[10px] text-muted">{userHandle(person)}</p></div>{person.relationship === 'none' ? <button onClick={() => sendRequest(person)} className="inline-flex items-center gap-1.5 rounded-full bg-[#5f6043] px-3 py-2 text-[9px] font-extrabold text-white"><UserPlus size={12} />Add</button> : <span className="rounded-full bg-[#e9e4d4] px-3 py-2 text-[9px] font-bold text-[#77704f]">{person.relationship === 'friends' ? 'Friends' : person.relationship === 'incoming' ? 'Sent you a request' : 'Request sent'}</span>}</div>)}</div>}
            {query.length >= 2 && results.length === 0 && !searching && <p className="mt-4 text-[11px] text-muted">Search for a user to see matching accounts.</p>}
        </section>

        <div className="grid gap-5 xl:grid-cols-2">
            <section data-motion-item className="rounded-[26px] border border-white/80 bg-[#fbf8f0] p-5 float-shadow sm:p-6">
                <div className="mb-4 flex items-center justify-between"><div><p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-[#777650]">WAITING FOR YOU</p><h3 className="mt-1 font-display text-lg font-extrabold text-ink">Friend requests</h3></div><span className="rounded-full bg-[#eee8d9] px-3 py-1 text-[10px] font-bold text-[#77704f]">{incoming.length}</span></div>
                {loading ? <p className="py-6 text-xs text-muted">Loading requests…</p> : incoming.length === 0 ? <div className="rounded-2xl bg-[#f3efe5] px-4 py-8 text-center"><UsersRound size={21} className="mx-auto text-muted" /><p className="mt-2 text-xs font-bold text-ink">No requests waiting.</p><p className="mt-1 text-[10px] text-muted">New connections will show up here.</p></div> : <div className="space-y-2">{incoming.map(request => <div key={request.id} className="flex items-center gap-3 rounded-2xl bg-[#f4f0e6] p-3"><Avatar user={request} /><div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-ink">{request.name}</p><p className="text-[10px] text-muted">{userHandle(request)}</p></div><button onClick={() => respond(request, 'accept')} className="grid size-8 place-items-center rounded-full bg-[#68694a] text-white" title="Accept"><Check size={14} /></button><button onClick={() => respond(request, 'reject')} className="grid size-8 place-items-center rounded-full bg-white text-muted" title="Decline"><X size={14} /></button></div>)}</div>}
            </section>
            <section data-motion-item className="rounded-[26px] border border-white/80 bg-[#fbf8f0] p-5 float-shadow sm:p-6">
                <div className="mb-4 flex items-center justify-between"><div><p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-[#777650]">YOUR CIRCLE</p><h3 className="mt-1 font-display text-lg font-extrabold text-ink">Friends</h3></div><span className="rounded-full bg-[#eee8d9] px-3 py-1 text-[10px] font-bold text-[#77704f]">{friends.length}</span></div>
                {loading ? <p className="py-6 text-xs text-muted">Loading friends…</p> : friends.length === 0 ? <div className="rounded-2xl bg-[#f3efe5] px-4 py-8 text-center"><UserPlus size={21} className="mx-auto text-muted" /><p className="mt-2 text-xs font-bold text-ink">Your circle starts here.</p><p className="mt-1 text-[10px] text-muted">Search someone above and send a request.</p></div> : <div className="space-y-2">{friends.map(friend => <div key={friend.id} className="flex items-center gap-3 rounded-2xl bg-[#f4f0e6] p-3"><Avatar user={friend} /><div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-ink">{friend.name}</p><p className="text-[10px] text-muted">{userHandle(friend)}</p></div><Link to="/app/messages" state={{ friend }} className="grid size-8 place-items-center rounded-full bg-[#68694a] text-white" title="Message"><MessageCircle size={14} /></Link><button onClick={() => removeFriend(friend)} className="grid size-8 place-items-center rounded-full bg-white text-muted hover:text-rose-600" title="Remove friend"><UserX size={14} /></button></div>)}</div>}
            </section>
        </div>
    </div>;
}
