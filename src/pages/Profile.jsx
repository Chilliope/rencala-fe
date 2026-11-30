import { useEffect, useState } from 'react';
import { Bell, CheckCircle2, GitBranch, Link2, Mail, Save, ShieldCheck, Unlink, UserRound } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import api, { getApiError } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Field, inputClass } from '../components/Field.jsx';

export default function ProfilePage() {
    const { refreshUser } = useAuth();
    const toast = useToast();
    const [params, setParams] = useSearchParams();
    const [profile, setProfile] = useState(null);
    const [name, setName] = useState('');
    const [notificationEmail, setNotificationEmail] = useState('');
    const [notificationsEnabled, setNotificationsEnabled] = useState(false);
    const [saving, setSaving] = useState(false);
    const [linkingGithub, setLinkingGithub] = useState(false);
    const [disconnectingGithub, setDisconnectingGithub] = useState(false);
    const [verificationLink, setVerificationLink] = useState('');

    async function load() {
        try {
            const response = await api.get('/profile');
            const data = response.data.data;
            setProfile(data);
            setName(data.name || '');
            setNotificationEmail(data.notification_email || '');
            setNotificationsEnabled(Boolean(data.email_notifications_enabled));
        } catch (error) {
            toast(getApiError(error, 'Could not load your profile.'), 'error');
        }
    }

    useEffect(() => { load(); }, []);

    useEffect(() => {
        const emailResult = params.get('email_verification');
        const githubResult = params.get('github_connection');

        if (emailResult === 'success') toast('Notification email verified. You can enable email notifications now.');
        if (emailResult === 'expired') toast('That verification link expired. Add your email again to request a new one.', 'error');
        if (emailResult === 'invalid') toast('That verification link is invalid.', 'error');

        if (githubResult === 'success') toast('GitHub account connected to your Google profile.');
        if (githubResult === 'cancelled') toast('GitHub connection was cancelled.', 'info');
        if (githubResult === 'already_linked') toast('That GitHub account is already connected to another Rencala account.', 'error');
        if (githubResult === 'expired' || githubResult === 'invalid_state') toast('The GitHub connection request expired or could not be verified. Try again.', 'error');
        if (githubResult === 'failed') toast('GitHub could not be connected. Please try again.', 'error');

        if (emailResult || githubResult) {
            const next = new URLSearchParams(params);
            next.delete('email_verification');
            next.delete('github_connection');
            setParams(next, { replace: true });
            load();
            refreshUser();
        }
    }, [params, setParams]);

    async function saveIdentity(event) {
        event.preventDefault();
        setSaving(true);
        try {
            await api.patch('/profile', { name: name.trim() });
            await refreshUser();
            await load();
            toast('Profile updated.');
        } catch (error) {
            toast(getApiError(error), 'error');
        } finally {
            setSaving(false);
        }
    }

    async function saveNotificationEmail(event) {
        event.preventDefault();
        setSaving(true);
        setVerificationLink('');
        try {
            const response = await api.patch('/profile', { notification_email: notificationEmail.trim() || null });
            if (response.data.development_verification_url) setVerificationLink(response.data.development_verification_url);
            await refreshUser();
            await load();
            toast(response.data.message || 'Notification email settings saved.', 'info');
        } catch (error) {
            toast(getApiError(error), 'error');
        } finally {
            setSaving(false);
        }
    }

    async function toggleNotifications(checked) {
        try {
            const response = await api.patch('/profile', { email_notifications_enabled: checked });
            setProfile(response.data.data);
            setNotificationsEnabled(checked);
            toast(checked ? 'Email notifications enabled.' : 'Email notifications paused.');
        } catch (error) {
            toast(getApiError(error), 'error');
        }
    }

    async function connectGithub() {
        setLinkingGithub(true);
        try {
            const response = await api.post('/auth/github/connect');
            const authorizationUrl = response.data.data.authorization_url;
            if (!authorizationUrl) throw new Error('GitHub authorization URL was not returned.');
            window.location.assign(authorizationUrl);
        } catch (error) {
            toast(getApiError(error, 'Could not start GitHub connection.'), 'error');
            setLinkingGithub(false);
        }
    }

    async function disconnectGithub() {
        if (!window.confirm('Disconnect GitHub from your Rencala profile? You will still sign in with Google.')) return;
        setDisconnectingGithub(true);
        try {
            await api.delete('/auth/github/connect');
            await refreshUser();
            await load();
            toast('GitHub account disconnected.');
        } catch (error) {
            toast(getApiError(error, 'Could not disconnect GitHub.'), 'error');
        } finally {
            setDisconnectingGithub(false);
        }
    }

    if (!profile) return <div className="rounded-[26px] border border-white/80 bg-[#fbf8f0] p-8 text-sm text-muted float-shadow">Loading your profile…</div>;

    return <div className="space-y-6">
        <section data-motion-item className="rounded-[28px] border border-white/80 bg-[#e3dac5] p-6 float-shadow sm:p-8">
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                {profile.avatar_url ? <img src={profile.avatar_url} alt="" referrerPolicy="no-referrer" className="size-20 rounded-[25px] border-4 border-white/70 object-cover shadow-lg" /> : <div className="grid size-20 place-items-center rounded-[25px] bg-[#c8bd9f] text-[#5f6043]"><UserRound size={30} /></div>}
                <div className="min-w-0 flex-1">
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/40 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[.16em] text-[#77704f]"><span className="font-display text-sm font-extrabold text-[#4285F4]">G</span>Signed in with Google</div>
                    <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#403d30]">{profile.name}</h2>
                    <p className="mt-1 text-xs text-[#77715f]">{profile.email}</p>
                </div>
                <div className="rounded-2xl border border-white/70 bg-[#f8f5ec]/70 px-4 py-3 text-[10px] font-bold text-[#77704f]"><ShieldCheck size={15} className="mr-1 inline" />Google identity</div>
            </div>
        </section>

        <section data-motion-item className="rounded-[26px] border border-white/80 bg-[#fbf8f0] p-5 float-shadow sm:p-7">
            <div className="mb-5 flex items-center gap-3"><div className="grid size-10 place-items-center rounded-2xl bg-[#e9e4d4] text-[#666747]"><UserRound size={18} /></div><div><h3 className="font-display text-lg font-extrabold text-ink">Profile details</h3><p className="text-[11px] text-muted">Your name is shown to friends around Rencala.</p></div></div>
            <form onSubmit={saveIdentity} className="space-y-4"><Field label="Display name"><input value={name} maxLength={100} onChange={event => setName(event.target.value)} required className={inputClass} /></Field><div className="flex justify-end"><button disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-[#5f6043] px-5 py-3 text-[11px] font-extrabold text-white disabled:opacity-50"><Save size={14} />Save profile</button></div></form>
        </section>

        <section data-motion-item className="rounded-[26px] border border-white/80 bg-[#fbf8f0] p-5 float-shadow sm:p-7">
            <div className="mb-4 flex items-center gap-3"><div className="grid size-10 place-items-center rounded-2xl bg-[#e9e4d4] text-[#666747]"><GitBranch size={18} /></div><div><h3 className="font-display text-lg font-extrabold text-ink">GitHub connection</h3><p className="text-[11px] text-muted">Optional. Connect GitHub to show your developer profile.</p></div></div>
            {profile.github_connected ? <div className="flex flex-col gap-4 rounded-[20px] border border-[#e8e1d2] bg-[#f5f1e7] p-4 sm:flex-row sm:items-center">
                {profile.github_avatar_url ? <img src={profile.github_avatar_url} alt="" referrerPolicy="no-referrer" className="size-12 rounded-2xl object-cover" /> : <div className="grid size-12 place-items-center rounded-2xl bg-[#e7e1d1] text-[#777650]"><GitBranch size={20} /></div>}
                <div className="min-w-0 flex-1"><p className="text-xs font-extrabold text-ink">GitHub connected</p><p className="mt-1 text-[11px] text-muted">@{profile.github_username}</p></div>
                <button onClick={disconnectGithub} disabled={disconnectingGithub} className="inline-flex items-center justify-center gap-2 rounded-full border border-[#e2d9c6] bg-white px-4 py-2.5 text-[10px] font-extrabold text-[#8b6559] transition hover:bg-[#fbf3ef] disabled:opacity-50"><Unlink size={13} />{disconnectingGithub ? 'Disconnecting…' : 'Disconnect'}</button>
            </div> : <div className="flex flex-col gap-4 rounded-[20px] border border-dashed border-[#d9d0bc] bg-[#f8f5ec] p-4 sm:flex-row sm:items-center">
                <div className="grid size-12 place-items-center rounded-2xl bg-[#e7e1d1] text-[#777650]"><GitBranch size={20} /></div>
                <div className="min-w-0 flex-1"><p className="text-xs font-extrabold text-ink">No GitHub account connected</p><p className="mt-1 text-[10px] leading-5 text-muted">You can keep using Rencala with Google. Connecting GitHub is optional and does not change your sign-in method.</p></div>
                <button onClick={connectGithub} disabled={linkingGithub} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#5f6043] px-4 py-3 text-[10px] font-extrabold text-white shadow-sm transition hover:-translate-y-0.5 disabled:opacity-50"><Link2 size={13} />{linkingGithub ? 'Opening GitHub…' : 'Connect GitHub'}</button>
            </div>}
        </section>

        <section data-motion-item className="rounded-[26px] border border-white/80 bg-[#fbf8f0] p-5 float-shadow sm:p-7">
            <div className="mb-5 flex items-center gap-3"><div className="grid size-10 place-items-center rounded-2xl bg-[#eee7d7] text-[#77704f]"><Mail size={18} /></div><div><h3 className="font-display text-lg font-extrabold text-ink">Notification email</h3><p className="text-[11px] text-muted">Separate from your Google sign-in email.</p></div></div>
            <form onSubmit={saveNotificationEmail} className="space-y-4">
                <Field label="Email address" hint="optional"><input type="email" value={notificationEmail} onChange={event => setNotificationEmail(event.target.value)} placeholder="you@example.com" className={inputClass} /></Field>
                <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2 text-[10px] font-semibold">{profile.notification_email_verified ? <span className="inline-flex items-center gap-1 rounded-full bg-[#e7ebdc] px-3 py-1.5 text-[#657047]"><CheckCircle2 size={13} />Verified</span> : <span className="rounded-full bg-[#f0eadb] px-3 py-1.5 text-[#8a7954]">Not verified</span>}</div><button disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-[#5f6043] px-5 py-3 text-[11px] font-extrabold text-white disabled:opacity-50"><Save size={14} />Save email</button></div>
            </form>
            {verificationLink && <div className="mt-4 rounded-2xl border border-[#ded6c3] bg-[#f4f0e6] p-4"><p className="text-xs font-bold text-[#666747]">Development verification link</p><p className="mt-1 text-[10px] leading-5 text-muted">SMTP is not configured, so use this one-time link locally to verify the email address.</p><a href={verificationLink} target="_blank" rel="noreferrer" className="mt-2 inline-block break-all text-[11px] font-bold text-[#777650] underline">Open verification link</a></div>}
            <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#eae4d7] pt-5">
                <div className="flex items-start gap-3"><div className="mt-0.5 grid size-9 place-items-center rounded-xl bg-[#eee8d9] text-[#77704f]"><Bell size={16} /></div><div><p className="text-[12px] font-bold text-ink">Email notifications</p><p className="mt-1 max-w-sm text-[10px] leading-5 text-muted">Receive a notification when someone sends you a friend request or a new chat message.</p></div></div>
                <button onClick={() => toggleNotifications(!notificationsEnabled)} disabled={!profile.notification_email_verified} aria-pressed={notificationsEnabled} className={'relative h-7 w-12 shrink-0 rounded-full transition ' + (notificationsEnabled ? 'bg-[#777650]' : 'bg-[#d8d0bf]') + (!profile.notification_email_verified ? ' cursor-not-allowed opacity-40' : '')}><span className={'absolute top-1 size-5 rounded-full bg-white shadow transition ' + (notificationsEnabled ? 'left-6' : 'left-1')} /></button>
            </div>
            {!profile.notification_email_verified && <p className="mt-3 text-[10px] text-muted">Verify the notification email before turning notifications on.</p>}
        </section>
    </div>;
}
