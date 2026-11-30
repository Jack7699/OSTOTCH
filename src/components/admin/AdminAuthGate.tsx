import React, { useEffect, useState } from 'react';
import { ArrowLeft, Database, KeyRound, ShieldAlert, ShieldCheck } from 'lucide-react';
import { PORTAL_IMAGES } from '../../assets/portalImages';
import { PortalImage } from '../PortalImage';
import { usePortal } from '../../context/PortalContext';
import type { AdminRole, AuthStatusResponse } from '../../types/portal';

export const AdminAuthGate: React.FC = () => {
  const { setAdminSession, navigate } = usePortal();
  const [status, setStatus] = useState<AuthStatusResponse | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);

  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/auth-status')
      .then((r) => r.json())
      .then((data: AuthStatusResponse) => {
        if (active) setStatus(data);
      })
      .catch(() => {
        if (active) setError('Unable to reach administration authentication service.');
      })
      .finally(() => {
        if (active) setLoadingStatus(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError('Administrator password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, displayName, password }),
      });
      const data = (await res.json()) as {
        token?: string;
        user?: { id: string; username: string; displayName: string; role: AdminRole };
        error?: string;
      };
      if (!res.ok || !data.token || !data.user) {
        setError(data.error || 'Failed to register primary administrator.');
      } else {
        setAdminSession(data.token, data.user);
      }
    } catch {
      setError('Network error during administrator setup.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as {
        token?: string;
        user?: { id: string; username: string; displayName: string; role: AdminRole };
        error?: string;
      };
      if (!res.ok || !data.token || !data.user) {
        setError(data.error || 'Authentication failed.');
      } else {
        setAdminSession(data.token, data.user);
      }
    } catch {
      setError('Network error during sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F5F2] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl w-full mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#0D4A2E] hover:text-[#991B1B] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Public Portal
          </button>
          <span className="text-xs font-mono-tabular text-[#525B54]">
            RESTRICTED PORTAL ACCESS
          </span>
        </div>

        <div className="bg-white border border-[#C9D0C8] shadow-sm p-6 sm:p-8">
          <div className="flex items-center gap-4 pb-6 border-b border-[#E5E8E4]">
            <div className="w-12 h-12 border border-[#D9DDD8] p-1 bg-white shrink-0">
              <PortalImage
                src={PORTAL_IMAGES.crestSeal}
                alt="Ostotch Government Seal"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#141A16]">
                Ostotch Government — Administration Portal
              </h1>
              <p className="text-xs text-[#525B54] mt-0.5">
                Authorized Officials Only · Role-Based Access Control
              </p>
            </div>
          </div>

          {/* Transparent Environment & Database Connection Notice */}
          {!loadingStatus && status && (
            <div className="mt-6 bg-[#FAFBF9] border border-[#D9DDD8] p-4 space-y-2 text-xs text-[#2B332D]">
              <div className="flex items-center gap-2 font-semibold text-[#141A16]">
                <Database className="w-4 h-4 text-[#0D4A2E]" />
                <span>Environment & Persistence Status</span>
              </div>
              <div className="flex items-start gap-2">
                {status.supabaseConfigured ? (
                  <ShieldCheck className="w-4 h-4 text-[#0D4A2E] mt-0.5 shrink-0" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-[#B48A3E] mt-0.5 shrink-0" />
                )}
                <p>
                  <strong>Database:</strong>{' '}
                  {status.supabaseConfigured
                    ? 'External Supabase credentials detected.'
                    : 'SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are not configured. Changes currently persist to the server-side store (data/portal-store.json). Connect Supabase secrets for external managed PostgreSQL/Auth.'}
                </p>
              </div>
              <div className="flex items-start gap-2">
                <KeyRound className="w-4 h-4 text-[#0D4A2E] mt-0.5 shrink-0" />
                <p>
                  <strong>Authentication:</strong>{' '}
                  {status.envPassphraseActive
                    ? 'Server-side ADMIN_PASSWORD environment secret is active.'
                    : status.needsBootstrap
                      ? 'ADMIN_PASSWORD is not configured in environment variables and no administrator account has been claimed yet. Complete the one-time setup below to create the primary Super Administrator (or set ADMIN_PASSWORD in environment secrets).'
                      : 'Claimed server-hashed administrator accounts are active (scrypt + HMAC-SHA256 Bearer session).'}
                </p>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-5 p-3.5 bg-[#FEF2F2] border border-[#991B1B] text-[#991B1B] text-sm font-medium"
            >
              {error}
            </div>
          )}

          {loadingStatus ? (
            <p className="py-8 text-sm text-[#525B54]">Checking security configuration...</p>
          ) : status?.needsBootstrap ? (
            <form onSubmit={handleBootstrap} className="mt-6 space-y-4">
              <div className="pb-2">
                <h2 className="font-display text-lg font-bold text-[#0D4A2E]">
                  First-Run Super Administrator Setup
                </h2>
                <p className="text-xs text-[#525B54] mt-1">
                  This one-time setup locks immediately once the primary administrator account is created.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#2B332D] mb-1">
                  Administrator Email or Username *
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin@ostotch.gov"
                  className="w-full px-3.5 py-2.5 border border-[#CFD5CE] text-sm focus:outline-none focus:border-[#0D4A2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#2B332D] mb-1">
                  Display Name *
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Portal Chief Administrator"
                  className="w-full px-3.5 py-2.5 border border-[#CFD5CE] text-sm focus:outline-none focus:border-[#0D4A2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#2B332D] mb-1">
                  Password (min. 8 characters) *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#CFD5CE] text-sm focus:outline-none focus:border-[#0D4A2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#2B332D] mb-1">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#CFD5CE] text-sm focus:outline-none focus:border-[#0D4A2E]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-[#0D4A2E] hover:bg-[#093621] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {submitting ? 'Claiming Administrator Access...' : 'Create Super Administrator & Sign In'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#2B332D] mb-1">
                  Administrator Username / Email
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#CFD5CE] text-sm focus:outline-none focus:border-[#0D4A2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#2B332D] mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#CFD5CE] text-sm focus:outline-none focus:border-[#0D4A2E]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-[#0D4A2E] hover:bg-[#093621] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {submitting ? 'Verifying...' : 'Sign In to Administration Dashboard'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
