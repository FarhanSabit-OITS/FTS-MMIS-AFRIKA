import React, { useEffect, useState } from 'react';
import { CheckCircle2, Lock, Mail, Store } from 'lucide-react';
import { ApiService } from '../../services/api';
import { UserProfile } from '../../types';
import { ButtonLegacy } from '../ui/ButtonLegacy';
import { CardLegacy } from '../ui/CardLegacy';
import { InputLegacy } from '../ui/InputLegacy';

interface KabaleAccountClaimProps {
  user: UserProfile;
  verificationToken?: string | null;
  onComplete: (updatedUser: UserProfile) => void;
  onLogout: () => void;
}

type Step = 'EMAIL' | 'CHECK_EMAIL' | 'PASSWORD';

export const KabaleAccountClaim: React.FC<KabaleAccountClaimProps> = ({
  user,
  verificationToken,
  onComplete,
  onLogout,
}) => {
  const [step, setStep] = useState<Step>(verificationToken ? 'PASSWORD' : 'EMAIL');
  const [newEmail, setNewEmail] = useState('');
  const [verifiedEmail, setVerifiedEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const verifyToken = async () => {
      if (!verificationToken) return;

      setLoading(true);
      setError('');
      try {
        const response = await ApiService.auth.verifyKabaleClaimEmail(verificationToken);
        const email = response.data.data?.email || '';
        setVerifiedEmail(email);
        setMessage('Email verified. Create your new password to finish claiming your account.');
        setStep('PASSWORD');
        window.history.replaceState({}, document.title, '/');
      } catch (err: any) {
        setError(err.response?.data?.message || 'This verification link is invalid or expired.');
        sessionStorage.removeItem('kabale_claim_token');
        setStep('EMAIL');
        window.history.replaceState({}, document.title, '/');
      } finally {
        setLoading(false);
      }
    };

    verifyToken();
  }, [verificationToken]);

  const requestEmail = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await ApiService.auth.requestKabaleClaimEmail(newEmail);
      setVerifiedEmail(response.data.data?.email || newEmail);
      setMessage('Verification email sent. Open the link in that email to continue.');
      setStep('CHECK_EMAIL');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Unable to send verification email.');
    } finally {
      setLoading(false);
    }
  };

  const setNewPassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      await ApiService.auth.setKabaleClaimPassword(password, confirmPassword);
      onComplete({
        ...user,
        email: verifiedEmail || user.email,
        requiresAccountClaim: false,
        isVerified: true,
      });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Unable to update password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-indigo-50 p-4">
      <CardLegacy className="w-full max-w-xl shadow-2xl p-10">
        <div className="flex gap-5 mb-8">
          <div className="w-16 h-16 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
            <Store className="text-white w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Claim Your Vendor Account</h2>
            <p className="text-slate-500 mt-1">
              Replace your temporary Kabale Market login with your own email and password.
            </p>
          </div>
        </div>

        <div className="mb-6 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          Temporary account: <span className="font-semibold text-slate-900">{user.email}</span>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-100 bg-red-50 p-4 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-lg border border-emerald-100 bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
            {message}
          </div>
        )}

        {step === 'EMAIL' && (
          <form onSubmit={requestEmail} className="space-y-5">
            <InputLegacy
              label="Real Email Address"
              icon={Mail}
              type="email"
              value={newEmail}
              onChange={(event) => setNewEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
            <ButtonLegacy type="submit" loading={loading} className="w-full py-3">
              Send Verification Email
            </ButtonLegacy>
          </form>
        )}

        {step === 'CHECK_EMAIL' && (
          <div className="space-y-5">
            <div className="flex items-start gap-3 rounded-lg border border-blue-100 bg-blue-50 p-4">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
              <p className="text-sm text-blue-900">
                We sent a verification link to <span className="font-bold">{verifiedEmail}</span>.
                Open that link to continue.
              </p>
            </div>
            <ButtonLegacy variant="secondary" onClick={() => setStep('EMAIL')} className="w-full py-3">
              Use A Different Email
            </ButtonLegacy>
          </div>
        )}

        {step === 'PASSWORD' && (
          <form onSubmit={setNewPassword} className="space-y-5">
            <InputLegacy
              label="New Password"
              icon={Lock}
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
              required
            />
            <InputLegacy
              label="Confirm Password"
              icon={Lock}
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
            />
            <ButtonLegacy type="submit" loading={loading} className="w-full py-3">
              Save Password
            </ButtonLegacy>
          </form>
        )}

        <button
          type="button"
          onClick={onLogout}
          className="mt-8 w-full text-center text-sm font-semibold text-slate-500 hover:text-slate-900"
        >
          Sign out
        </button>
      </CardLegacy>
    </div>
  );
};
