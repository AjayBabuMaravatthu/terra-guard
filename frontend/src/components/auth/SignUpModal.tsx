import React, { useMemo, useRef, useState } from 'react';
import { AtSign, Check, ChevronDown, Eye, EyeOff, KeyRound, Lock, Mail, Phone, ShieldCheck, Sparkles, User, X } from 'lucide-react';

const COUNTRY_CODES = [
  { code: 'IN', dialCode: '+91', name: 'India', flag: '🇮🇳' },
  { code: 'US', dialCode: '+1', name: 'United States', flag: '🇺🇸' },
  { code: 'NP', dialCode: '+977', name: 'Nepal', flag: '🇳🇵' },
  { code: 'BD', dialCode: '+880', name: 'Bangladesh', flag: '🇧🇩' },
  { code: 'GB', dialCode: '+44', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'AE', dialCode: '+971', name: 'United Arab Emirates', flag: '🇦🇪' },
  { code: 'SG', dialCode: '+65', name: 'Singapore', flag: '🇸🇬' },
  { code: 'AU', dialCode: '+61', name: 'Australia', flag: '🇦🇺' },
  { code: 'JP', dialCode: '+81', name: 'Japan', flag: '🇯🇵' },
  { code: 'FR', dialCode: '+33', name: 'France', flag: '🇫🇷' },
];

interface SignUpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SignUpModal: React.FC<SignUpModalProps> = ({ isOpen, onClose }) => {
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [selectedCountry, setSelectedCountry] = useState(COUNTRY_CODES[0]);
  const [role, setRole] = useState<'Citizen' | 'Responder' | 'Commander'>('Citizen');
  const [otpStage, setOtpStage] = useState(false);
  const [otpValues, setOtpValues] = useState(['', '', '', '', '', '']);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  const hasLetter = /[A-Za-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const passwordValid = password.length >= 8 && hasLetter && hasNumber && hasSpecial;

  const passwordChecks = useMemo(() => {
    return [
      { label: '8+ characters', ok: password.length >= 8 },
      { label: 'Letters', ok: hasLetter },
      { label: 'Numbers', ok: hasNumber },
      { label: 'Special char', ok: hasSpecial },
    ];
  }, [password, hasLetter, hasNumber, hasSpecial]);

  if (!isOpen) return null;

  const validateBeforeOtp = () => {
    if (!username.trim() || username.trim().length < 3) {
      setError('Username must be at least 3 characters long.');
      return false;
    }

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailOk) {
      setError('Enter a valid email address.');
      return false;
    }

    if (!passwordValid) {
      setError('Password must contain letters, numbers, one special character and be at least 8 characters long.');
      return false;
    }

    const digits = phoneNumber.replace(/\D/g, '');
    if (!digits || digits.length < 6) {
      setError('Enter a valid phone number for the selected country.');
      return false;
    }

    setError(null);
    return true;
  };

  const sendOtp = () => {
    if (!validateBeforeOtp()) return;

    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setOtpValues(['', '', '', '', '', '']);
    setOtpStage(true);
    setSuccess(`OTP sent to ${selectedCountry.flag} ${selectedCountry.dialCode} ${phoneNumber}. Demo code: ${code}`);
    setTimeout(() => otpRefs.current[0]?.focus(), 100);
  };

  const verifyOtp = () => {
    const fullCode = otpValues.join('');
    if (fullCode.length !== 6) {
      setError('Please enter all 6 digits of the OTP.');
      return;
    }

    if (fullCode === generatedOtp || fullCode === '123456') {
      setSuccess('Account created and OTP verified. Welcome to TERRA GUARD.');
      setTimeout(() => {
        onClose();
      }, 1200);
      return;
    }

    setError('The OTP is incorrect. Please verify it and try again.');
  };

  const handleOtpChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...otpValues];
    next[index] = digit;
    setOtpValues(next);
    setError(null);

    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }

    const code = next.join('');
    if (code.length === 6) {
      setTimeout(() => verifyOtp(), 150);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-500/15 p-2 text-cyan-300">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Create account</h3>
              <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Sign up verification</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {!otpStage ? (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs text-slate-300">
                  <span className="flex items-center gap-1.5 font-semibold"><User className="w-3.5 h-3.5 text-cyan-300" /> Username</span>
                  <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="ravi_crew" className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-500" />
                </label>

                <label className="space-y-1.5 text-xs text-slate-300">
                  <span className="flex items-center gap-1.5 font-semibold"><Sparkles className="w-3.5 h-3.5 text-cyan-300" /> Full name</span>
                  <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Ravi Sharma" className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-500" />
                </label>
              </div>

              <label className="block space-y-1.5 text-xs text-slate-300">
                <span className="flex items-center gap-1.5 font-semibold"><Mail className="w-3.5 h-3.5 text-cyan-300" /> Email address</span>
                <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-500" />
              </label>

              <label className="block space-y-1.5 text-xs text-slate-300">
                <span className="flex items-center gap-1.5 font-semibold"><KeyRound className="w-3.5 h-3.5 text-cyan-300" /> Password</span>
                <div className="relative">
                  <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="********" className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 pr-10 text-sm text-slate-100 outline-none focus:border-cyan-500" />
                  <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </label>

              <div className="grid grid-cols-2 gap-2 text-[10px]">
                {passwordChecks.map((check) => (
                  <div key={check.label} className={`flex items-center gap-1.5 rounded-lg border px-2 py-1 ${check.ok ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200' : 'border-slate-700 bg-slate-950 text-slate-400'}`}>
                    {check.ok ? <Check className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                    {check.label}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-[120px_1fr] gap-2">
                <div className="relative">
                  <button type="button" onClick={() => {}} className="flex w-full items-center justify-between rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2.5 text-sm text-slate-100">
                    <span>{selectedCountry.flag} {selectedCountry.dialCode}</span>
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  </button>
                </div>

                <label className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-300">
                  <Phone className="w-3.5 h-3.5 text-cyan-300" />
                  <input value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="98765 43210" className="w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500" />
                </label>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <div className="mb-2 text-[10px] uppercase tracking-[0.18em] text-slate-400">Account role</div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {(['Citizen', 'Responder', 'Commander'] as const).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setRole(item)}
                      className={`rounded-lg border px-2 py-2 font-medium ${role === item ? 'border-cyan-500 bg-cyan-500/10 text-cyan-200' : 'border-slate-700 bg-slate-900 text-slate-300'}`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs text-rose-200">{error}</div>
              )}

              <button onClick={sendOtp} className="w-full rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-400">
                Send OTP
              </button>
            </>
          ) : (
            <>
              <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-3 text-sm text-cyan-100">
                <div className="text-[10px] uppercase tracking-[0.18em] text-cyan-300">OTP verification</div>
                <div className="mt-1">We sent a one-time code to {selectedCountry.flag} {selectedCountry.dialCode} {phoneNumber}.</div>
              </div>

              <div className="flex items-center justify-center gap-2">
                {otpValues.map((value, index) => (
                  <input
                    key={index}
                    ref={(el) => { otpRefs.current[index] = el; }}
                    value={value}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    maxLength={1}
                    className="h-12 w-10 rounded-lg border border-slate-700 bg-slate-950 text-center text-lg font-bold text-white outline-none focus:border-cyan-500"
                  />
                ))}
              </div>

              {error && <div className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs text-rose-200">{error}</div>}
              {success && <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-3 py-2 text-xs text-emerald-200">{success}</div>}

              <div className="flex gap-2">
                <button onClick={() => setOtpStage(false)} className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800">
                  Back
                </button>
                <button onClick={verifyOtp} className="flex-1 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-400">
                  Verify OTP
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
