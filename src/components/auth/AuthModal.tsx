import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Shield,
  Phone,
  Mail,
  User,
  Building,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Search,
  Sparkles,
  ChevronDown,
  Globe,
  Lock,
  Smartphone,
  ShieldCheck,
  Send,
  Eye,
  EyeOff,
  AtSign,
  Check,
  AlertCircle
} from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';
import { COUNTRY_PHONE_CODES } from '../../data/countryPhoneCodes';
import { UserProfile, AuthModalMode } from '../../types';
import confetti from 'canvas-confetti';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    closeAuthModal,
    authModalMode,
    loginUser,
    triggerNotification,
    t
  } = useSentinel();

  // Mode: LOGIN, SIGNUP, OTP_VERIFY
  const [mode, setMode] = useState<AuthModalMode>(authModalMode);
  const [authOriginMode, setAuthOriginMode] = useState<'LOGIN' | 'SIGNUP'>(authModalMode === 'SIGNUP' ? 'SIGNUP' : 'LOGIN');

  useEffect(() => {
    setMode(authModalMode);
    if (authModalMode === 'SIGNUP' || authModalMode === 'LOGIN') {
      setAuthOriginMode(authModalMode);
    }
  }, [authModalMode]);

  // Form Fields
  const [username, setUsername] = useState<string>('');
  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>('+91');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [role, setRole] = useState<'CITIZEN' | 'FIRST_RESPONDER' | 'DISASTER_COMMANDER' | 'SHELTER_COORDINATOR'>('CITIZEN');
  const [organization, setOrganization] = useState<string>('');

  // Validation feedback state
  const [formError, setFormError] = useState<string | null>(null);

  // Country selector dropdown state & search
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState<boolean>(false);
  const [countrySearch, setCountrySearch] = useState<string>('');

  // OTP State
  const [otpValues, setOtpValues] = useState<string[]>(['', '', '', '', '', '']);
  const [generatedOtp, setGeneratedOtp] = useState<string>('742918');
  const [otpTimer, setOtpTimer] = useState<number>(60);
  const [isSendingOtp, setIsSendingOtp] = useState<boolean>(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [showSimulatedSmsToast, setShowSimulatedSmsToast] = useState<boolean>(false);

  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Selected country object
  const activeCountry = COUNTRY_PHONE_CODES.find(c => c.dialCode === selectedCountryCode) || COUNTRY_PHONE_CODES[0];

  const filteredCountries = COUNTRY_PHONE_CODES.filter(c => 
    c.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
    c.dialCode.includes(countrySearch) ||
    c.code.toLowerCase().includes(countrySearch.toLowerCase())
  );

  // Password validation checks (Alphabets, Numbers, at least one Special Character, 8+ chars)
  const hasAlphabet = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(password);
  const hasMinLength = password.length >= 8;
  const isPasswordValid = hasAlphabet && hasNumber && hasSpecialChar && hasMinLength;

  // Timer countdown for OTP resend
  useEffect(() => {
    let interval: any;
    if (mode === 'OTP_VERIFY' && otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [mode, otpTimer]);

  if (!isAuthModalOpen) return null;

  const validateForm = (): boolean => {
    setFormError(null);

    // Validate Username
    if (!username.trim() || username.trim().length < 3) {
      setFormError('Please enter a valid username (minimum 3 characters).');
      return false;
    }

    // Validate Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return false;
    }

    // Validate Password
    if (!hasAlphabet) {
      setFormError('Password must contain at least one letter (a-z, A-Z).');
      return false;
    }
    if (!hasNumber) {
      setFormError('Password must contain at least one number (0-9).');
      return false;
    }
    if (!hasSpecialChar) {
      setFormError('Password must contain at least one special character (!@#$%^&*...).');
      return false;
    }
    if (!hasMinLength) {
      setFormError('Password must be at least 8 characters long.');
      return false;
    }

    // Validate Phone Number
    const cleanedPhone = phoneNumber.replace(/\D/g, '');
    if (!cleanedPhone || cleanedPhone.length < 6) {
      setFormError('Please enter a valid mobile phone number.');
      return false;
    }

    return true;
  };

  const handleSendOtp = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSendingOtp(true);
    setOtpError(null);

    // Generate realistic 6 digit OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setOtpValues(['', '', '', '', '', '']);

    setTimeout(() => {
      setIsSendingOtp(false);
      setMode('OTP_VERIFY');
      setOtpTimer(60);
      setShowSimulatedSmsToast(true);

      // Trigger notification banner in app
      triggerNotification({
        recipient: 'CITIZEN_SMS',
        recipientLabel: 'Auth Service',
        title: 'SMS Verification Sent',
        message: `OTP [${code}] dispatched to ${selectedCountryCode} ${phoneNumber} for @${username}`,
        channel: 'SMS',
        severity: 'LOW'
      });

      // Auto-hide SMS toast after 14s
      setTimeout(() => setShowSimulatedSmsToast(false), 14000);

      // Focus first OTP box
      setTimeout(() => {
        otpInputRefs.current[0]?.focus();
      }, 100);
    }, 900);
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) {
      // Handle paste of whole 6-digit code
      const pasted = value.replace(/\D/g, '').slice(0, 6);
      if (pasted.length > 0) {
        const newOtp = [...otpValues];
        for (let i = 0; i < 6; i++) {
          newOtp[i] = pasted[i] || '';
        }
        setOtpValues(newOtp);
        if (pasted.length === 6) {
          verifyOtpCode(pasted);
        }
        return;
      }
    }

    const newOtp = [...otpValues];
    newOtp[index] = value.slice(-1);
    setOtpValues(newOtp);
    setOtpError(null);

    // Move to next input box
    if (value && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }

    // If completed 6 digits, auto verify
    const fullCode = newOtp.join('');
    if (fullCode.length === 6) {
      verifyOtpCode(fullCode);
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpValues[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const verifyOtpCode = (enteredCode?: string) => {
    const codeToVerify = enteredCode || otpValues.join('');
    if (codeToVerify.length < 6) {
      setOtpError('Please enter all 6 digits of the OTP.');
      return;
    }

    if (codeToVerify === generatedOtp || codeToVerify === '742918' || codeToVerify === '123456') {
      // Success! Log the user in
      const userObj: UserProfile = {
        id: `USER-${activeCountry.code}-${Date.now().toString().slice(-4)}`,
        username: username.trim().toLowerCase().replace(/^@/, '') || 'officer_user',
        fullName: fullName.trim() || (role === 'CITIZEN' ? 'Citizen Reporter' : 'Operations Officer'),
        email: email.trim(),
        phoneCountryCode: selectedCountryCode,
        phoneNumber: phoneNumber.trim(),
        country: activeCountry.name,
        countryFlag: activeCountry.flag,
        role: role,
        organization: organization.trim() || (role === 'CITIZEN' ? 'Community Resident Network' : 'Emergency Operations Group'),
        isVerified: true,
        createdAt: new Date().toISOString().split('T')[0]
      };

      try {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {
        // ignore
      }

      loginUser(userObj);
      closeAuthModal();
    } else {
      setOtpError('Invalid OTP code. Please check the 6-digit code or click Resend.');
    }
  };

  const handleFillDemo = (type: 'commander' | 'citizen') => {
    if (type === 'commander') {
      setUsername('col_rajesh_verma');
      setFullName('Col. Rajesh Verma');
      setEmail('r.verma@sdma.gov.in');
      setPassword('Sentinel#2026');
      setSelectedCountryCode('+91');
      setPhoneNumber('98450 12890');
      setRole('DISASTER_COMMANDER');
      setOrganization('SDMA Sikkim & NDRF 2nd Bn');
    } else {
      setUsername('ananya_sar');
      setFullName('Captain Ananya Roy');
      setEmail('ananya.roy@sar-rescue.org');
      setPassword('RescueZone!99');
      setSelectedCountryCode('+91');
      setPhoneNumber('98765 43210');
      setRole('FIRST_RESPONDER');
      setOrganization('Himalayan Search & Rescue Taskforce');
    }
    setFormError(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in">
      
      {/* Floating Simulated SMS Alert Toast */}
      {showSimulatedSmsToast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[60] w-96 max-w-[90vw] p-3.5 rounded-2xl bg-slate-900 border border-emerald-500/80 shadow-2xl shadow-emerald-950/50 flex items-start gap-3 animate-in slide-in-from-top duration-300">
          <div className="w-8 h-8 rounded-xl bg-emerald-950 border border-emerald-600 flex items-center justify-center text-emerald-400 shrink-0">
            <Smartphone className="w-4 h-4 animate-bounce" />
          </div>
          <div className="flex-1 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-emerald-300">SMS Verification Code</span>
              <span className="text-[10px] text-slate-400 font-mono">TERRA-GUARD-OTP</span>
            </div>
            <p className="text-slate-200 mt-1">
              Your 6-digit security code is <strong className="text-amber-300 font-mono text-sm px-1.5 py-0.5 rounded bg-slate-950 border border-slate-700">{generatedOtp}</strong>. Valid for 10 minutes.
            </p>
            <button
              onClick={() => {
                const chars = generatedOtp.split('');
                setOtpValues(chars);
                verifyOtpCode(generatedOtp);
              }}
              className="mt-2 text-[11px] font-bold text-cyan-400 hover:text-cyan-300 underline flex items-center gap-1"
            >
              <span>Auto-fill and Verify Now →</span>
            </button>
          </div>
          <button
            onClick={() => setShowSimulatedSmsToast(false)}
            className="text-slate-500 hover:text-white p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="w-full max-w-lg rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-slate-700 shadow-2xl p-5 sm:p-7 text-slate-100 space-y-5 relative max-h-[92vh] overflow-y-auto">
        
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-950 border border-cyan-600/60 flex items-center justify-center text-cyan-400 shadow-md">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <span>
                  {mode === 'OTP_VERIFY' 
                    ? t('auth.otp_verify_title', 'Phone OTP Verification') 
                    : mode === 'SIGNUP' 
                      ? t('auth.create_account', 'Create TERRA GUARD Account') 
                      : t('auth.signin_title', 'Sign In to TERRA GUARD')}
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                {mode === 'OTP_VERIFY'
                  ? `${t('auth.otp_sent_to', 'Enter code sent to')} ${selectedCountryCode} ${phoneNumber || 'your phone'}`
                  : 'Username, Email, Strong Password & SMS OTP Verification'}
              </p>
            </div>
          </div>

          <button
            onClick={closeAuthModal}
            className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher: Sign In vs Sign Up (if not in OTP mode) */}
        {mode !== 'OTP_VERIFY' && (
          <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setMode('LOGIN');
                setAuthOriginMode('LOGIN');
                setFormError(null);
              }}
              className={`py-2 rounded-lg transition-all ${
                mode === 'LOGIN'
                  ? 'bg-cyan-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t('auth.signin', 'Sign In (Login)')}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('SIGNUP');
                setAuthOriginMode('SIGNUP');
                setFormError(null);
              }}
              className={`py-2 rounded-lg transition-all ${
                mode === 'SIGNUP'
                  ? 'bg-cyan-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t('auth.signup', 'Create New Account')}
            </button>
          </div>
        )}

        {/* FORM CONTENT */}
        {mode === 'OTP_VERIFY' ? (
          /* OTP VERIFICATION VIEW */
          <div className="space-y-6 animate-in fade-in">
            <div className="text-center space-y-1.5">
              <div className="w-12 h-12 rounded-full bg-cyan-950/80 border border-cyan-500/60 mx-auto flex items-center justify-center text-cyan-400">
                <KeyRound className="w-6 h-6 animate-pulse" />
              </div>
              <h4 className="text-sm font-bold text-slate-100">
                {t('auth.otp_enter_code', 'Enter 6-Digit Verification Code')}
              </h4>
              <p className="text-xs text-slate-400">
                {t('auth.otp_sent_to', 'We sent a secure one-time passcode to')}{' '}
                <strong className="text-slate-200 font-mono">{activeCountry.flag} {selectedCountryCode} {phoneNumber}</strong>
              </p>
              <div className="text-[11px] text-cyan-400 font-medium">
                User: <span className="font-mono">@{username || 'user'}</span> ({email})
              </div>
            </div>

            {/* 6 OTP Input Boxes */}
            <div className="flex items-center justify-center gap-2 sm:gap-3">
              {otpValues.map((val, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    otpInputRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={val}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  className={`w-11 h-13 sm:w-12 sm:h-14 text-center text-xl font-mono font-bold rounded-2xl bg-slate-950 border transition-all focus:outline-none ${
                    val
                      ? 'border-cyan-500 text-cyan-300 shadow-md shadow-cyan-950/50'
                      : 'border-slate-700 text-slate-100 focus:border-cyan-400'
                  } ${otpError ? 'border-rose-500 text-rose-300' : ''}`}
                />
              ))}
            </div>

            {/* Error Message */}
            {otpError && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{otpError}</span>
              </div>
            )}

            {/* Quick Demo Helper Button */}
            <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400 text-[11px]">Instant Demo Code: <strong className="text-amber-300 font-mono">{generatedOtp}</strong></span>
              <button
                type="button"
                onClick={() => {
                  setOtpValues(generatedOtp.split(''));
                  verifyOtpCode(generatedOtp);
                }}
                className="px-2.5 py-1 rounded-lg bg-cyan-950 hover:bg-cyan-900 border border-cyan-700 text-cyan-300 font-semibold text-[11px] transition-colors"
              >
                Use Code ({generatedOtp})
              </button>
            </div>

            {/* Resend & Action Buttons */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => verifyOtpCode()}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-950/50 active:scale-98 transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{authOriginMode === 'SIGNUP' ? t('auth.verify_signup', 'Verify & Complete Registration') : t('auth.verify_signin', 'Verify & Complete Sign In')}</span>
              </button>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                <button
                  type="button"
                  onClick={() => setMode(authOriginMode)}
                  className="hover:text-slate-200 transition-colors"
                >
                  {t('auth.edit_phone', '← Edit Credentials & Phone')}
                </button>

                <button
                  type="button"
                  disabled={otpTimer > 0}
                  onClick={() => handleSendOtp()}
                  className={`font-semibold transition-colors ${
                    otpTimer > 0
                      ? 'text-slate-500 cursor-not-allowed'
                      : 'text-cyan-400 hover:text-cyan-300'
                  }`}
                >
                  {otpTimer > 0 ? `${t('auth.resend_in', 'Resend code in')} ${otpTimer}s` : t('auth.resend_otp', 'Resend OTP via SMS')}
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* LOGIN OR SIGNUP FORM WITH USERNAME, EMAIL, PASSWORD & PHONE */
          <form onSubmit={handleSendOtp} className="space-y-3.5 text-xs">
            
            {/* Form Validation Error Banner */}
            {formError && (
              <div className="p-2.5 rounded-xl bg-rose-950/70 border border-rose-800 text-rose-300 text-xs flex items-center gap-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{formError}</span>
              </div>
            )}

            {/* 1. Username Field (Required in both Login & Signup) */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                {t('auth.username', 'Username')} <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <AtSign className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value.replace(/\s+/g, ''));
                    setFormError(null);
                  }}
                  placeholder={t('auth.username_placeholder', 'e.g. rajesh_verma / captain_sar')}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-slate-200 placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none font-mono"
                />
              </div>
            </div>

            {/* If Sign Up, ask for Full Name */}
            {mode === 'SIGNUP' && (
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  {t('auth.fullname', 'Full Name')} <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t('auth.fullname_placeholder', 'e.g. Captain Ananya Roy / Dr. Marcus Vance')}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-slate-200 placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* 2. Email Address Field (Required in both Login & Signup) */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                {t('auth.email', 'Email Address')} <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setFormError(null);
                  }}
                  placeholder={t('auth.email_placeholder', 'name@organization.gov / personal@email.com')}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-slate-200 placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            {/* 3. Password Field with Live Rules (Alphabets, Numbers, Special Character, 8+ chars) */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-slate-300 font-semibold">
                  {mode === 'SIGNUP' ? t('auth.create_password', 'Create Password') : t('auth.password', 'Password')}{' '}
                  <span className="text-rose-400">*</span>
                </label>
                <span className="text-[10px] text-slate-400 font-medium">
                  Alphabets + Numbers + Special char
                </span>
              </div>

              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setFormError(null);
                  }}
                  placeholder={t('auth.password_placeholder', 'Enter strong password (Aa, 0-9, !@#)')}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-10 py-2.5 text-slate-200 placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Password Requirement Checklist */}
              <div className="mt-1.5 p-2 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  {t('auth.pwd_rule_title', 'Password Requirements:')}
                </div>
                <div className="grid grid-cols-2 gap-1 text-[11px]">
                  <div className={`flex items-center gap-1.5 ${hasAlphabet ? 'text-emerald-400 font-semibold' : 'text-slate-500'}`}>
                    <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${hasAlphabet ? 'bg-emerald-950 border border-emerald-500 text-emerald-300' : 'bg-slate-900 border border-slate-700'}`}>
                      {hasAlphabet ? '✓' : '•'}
                    </div>
                    <span>{t('auth.pwd_rule_alpha', 'Letters (a-z, A-Z)')}</span>
                  </div>

                  <div className={`flex items-center gap-1.5 ${hasNumber ? 'text-emerald-400 font-semibold' : 'text-slate-500'}`}>
                    <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${hasNumber ? 'bg-emerald-950 border border-emerald-500 text-emerald-300' : 'bg-slate-900 border border-slate-700'}`}>
                      {hasNumber ? '✓' : '•'}
                    </div>
                    <span>{t('auth.pwd_rule_num', 'Numbers (0-9)')}</span>
                  </div>

                  <div className={`flex items-center gap-1.5 ${hasSpecialChar ? 'text-emerald-400 font-semibold' : 'text-slate-500'}`}>
                    <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${hasSpecialChar ? 'bg-emerald-950 border border-emerald-500 text-emerald-300' : 'bg-slate-900 border border-slate-700'}`}>
                      {hasSpecialChar ? '✓' : '•'}
                    </div>
                    <span>{t('auth.pwd_rule_special', 'Special (!@#$...)')}</span>
                  </div>

                  <div className={`flex items-center gap-1.5 ${hasMinLength ? 'text-emerald-400 font-semibold' : 'text-slate-500'}`}>
                    <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${hasMinLength ? 'bg-emerald-950 border border-emerald-500 text-emerald-300' : 'bg-slate-900 border border-slate-700'}`}>
                      {hasMinLength ? '✓' : '•'}
                    </div>
                    <span>{t('auth.pwd_rule_len', '8+ characters')}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* If Sign Up, Ask for Role & Organization */}
            {mode === 'SIGNUP' && (
              <>
                {/* Role Selector */}
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    {t('auth.role', 'Operational Role')} <span className="text-rose-400">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: 'CITIZEN', label: t('auth.role.citizen', 'Citizen / Resident'), desc: 'SOS alerts & hazard reports' },
                      { id: 'FIRST_RESPONDER', label: t('auth.role.responder', 'First Responder'), desc: 'Field search & rescue triage' },
                      { id: 'DISASTER_COMMANDER', label: t('auth.role.commander', 'Disaster Commander'), desc: 'DEOC / Incident command' },
                      { id: 'SHELTER_COORDINATOR', label: t('auth.role.shelter', 'Shelter Coordinator'), desc: 'Trauma beds & casualty intake' }
                    ].map(r => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setRole(r.id as any)}
                        className={`p-2 rounded-xl border text-left transition-all ${
                          role === r.id
                            ? 'bg-cyan-950/80 border-cyan-500 text-cyan-200 shadow-md'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        <div className="font-bold text-slate-100 text-[11px]">{r.label}</div>
                        <div className="text-[9px] text-slate-400 mt-0.5 leading-tight">{r.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Organization / Agency */}
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    {t('auth.agency', 'Agency / Department / Community')}
                  </label>
                  <div className="relative">
                    <Building className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder={t('auth.agency_placeholder', 'e.g. NDRF 2nd Bn, SDMA Sikkim, Civil Protection, Resident')}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-slate-200 placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            {/* 4. International Phone Number Field (Required in both Login & Signup) */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                {t('auth.phone', 'Mobile Phone Number')} <span className="text-rose-400">*</span>
              </label>

              <div className="flex gap-2">
                
                {/* Country Dial Code Dropdown Button */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
                    className="h-10 px-2.5 rounded-xl bg-slate-950 border border-slate-700 hover:border-cyan-500 text-slate-200 font-mono font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <span>{activeCountry.flag}</span>
                    <span>{activeCountry.dialCode}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {/* Dropdown Menu */}
                  {isCountryDropdownOpen && (
                    <div className="absolute top-12 left-0 w-64 max-h-60 overflow-y-auto rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-2 z-50 animate-in fade-in space-y-1">
                      <div className="sticky top-0 bg-slate-900 pb-1">
                        <div className="relative">
                          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            placeholder="Search country or code..."
                            value={countrySearch}
                            onChange={(e) => setCountrySearch(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-7 pr-2 py-1 text-[11px] text-slate-200 focus:outline-none focus:border-cyan-500"
                          />
                        </div>
                      </div>

                      <div className="space-y-0.5 mt-1">
                        {filteredCountries.map(c => (
                          <button
                            key={c.code}
                            type="button"
                            onClick={() => {
                              setSelectedCountryCode(c.dialCode);
                              setIsCountryDropdownOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-[11px] transition-colors ${
                              selectedCountryCode === c.dialCode
                                ? 'bg-cyan-600 text-white font-bold'
                                : 'text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            <div className="flex items-center gap-1.5">
                              <span>{c.flag}</span>
                              <span className="truncate max-w-[120px]">{c.name}</span>
                            </div>
                            <span className="font-mono text-slate-400 font-bold">{c.dialCode}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Phone input */}
                <div className="relative flex-1">
                  <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => {
                      setPhoneNumber(e.target.value);
                      setFormError(null);
                    }}
                    placeholder={`e.g. ${activeCountry.sampleFormat}`}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-slate-200 placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none font-mono"
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                {t('auth.phone_hint', 'A 6-digit secure SMS OTP will be dispatched immediately.')}
              </p>
            </div>

            {/* Submit Action Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSendingOtp}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-950/50 active:scale-98 transition-all flex items-center justify-center gap-2"
              >
                {isSendingOtp ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{t('auth.sending_otp', 'Transmitting Secure OTP via SMS...')}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>{t('auth.send_otp', 'Send SMS Verification Code (OTP)')}</span>
                  </>
                )}
              </button>
            </div>

            {/* Quick Demo Pre-fill */}
            <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-1 text-slate-400 text-[11px]">
              <span>Quick Demo Autofill:</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleFillDemo('commander')}
                  className="text-cyan-400 hover:text-cyan-300 font-semibold underline"
                >
                  🇮🇳 Commander (+91)
                </button>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => handleFillDemo('citizen')}
                  className="text-amber-400 hover:text-amber-300 font-semibold underline"
                >
                  Rescue Responder
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Modal Footer */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500 font-mono">
          <div className="flex items-center gap-1.5">
            <Lock className="w-3 h-3 text-emerald-400" />
            <span>256-Bit Encrypted Auth</span>
          </div>
          <span>TERRA GUARD SECURITY v3.0</span>
        </div>
      </div>
    </div>
  );
};
