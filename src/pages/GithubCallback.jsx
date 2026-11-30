import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Github, ShieldAlert } from 'lucide-react';
import Brand from '../components/Brand.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const errors = {
    github_access_denied: 'GitHub authorization was cancelled.',
    invalid_oauth_state: 'The sign-in request could not be verified. Please try again.',
    expired_oauth_state: 'The sign-in request expired. Please try again.',
    verified_github_email_required: 'Your GitHub account needs at least one verified email address.',
    github_signin_failed: 'GitHub sign-in did not complete. Please try again.',
};

export default function GithubCallbackPage() {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const { completeGithubSignIn } = useAuth();
    const started = useRef(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (started.current) return;
        started.current = true;

        const providerError = params.get('error');
        const ticket = params.get('ticket');

        if (providerError) {
            setError(errors[providerError] || 'GitHub sign-in could not be completed.');
            return;
        }

        if (!ticket) {
            setError('The one-time sign-in ticket is missing.');
            return;
        }

        completeGithubSignIn(ticket)
            .then(() => navigate('/app', { replace: true }))
            .catch(() => setError('The sign-in ticket is invalid or expired. Please start again.'));
    }, [completeGithubSignIn, navigate, params]);

    return <div className="grid min-h-screen place-items-center bg-canvas px-6">
        <div className="w-full max-w-md rounded-[30px] border border-white/80 bg-[#fbf8f0] p-8 text-center shadow-[0_24px_70px_rgba(77,69,49,.1)]">
            <div className="mx-auto mb-5 grid size-14 place-items-center rounded-2xl bg-[#e9e4d4] text-[#666747]"><Github size={25} /></div>
            <div className="mb-5 flex justify-center"><Brand /></div>
            {error ? <><ShieldAlert size={24} className="mx-auto mt-5 text-rose-500" /><h1 className="mt-3 font-display text-xl font-extrabold text-ink">Sign-in paused</h1><p className="mt-2 text-sm leading-6 text-muted">{error}</p><Link to="/login" className="mt-6 inline-flex rounded-full bg-[#5f6043] px-5 py-3 text-xs font-bold text-white">Try again</Link></> : <><div className="mx-auto mt-7 size-7 animate-spin rounded-full border-2 border-[#d9d1bd] border-t-[#777650]" /><h1 className="mt-4 font-display text-xl font-extrabold text-ink">Connecting your GitHub</h1><p className="mt-2 text-sm text-muted">Finishing your secure sign-in…</p></>}
        </div>
    </div>;
}
