import React, { useState } from 'react';
import { ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { DemoUser } from '../types/cinema';
import { loadUsers, saveUsers, simpleDemoHash } from '../utils/storage';

interface AuthPageProps {
  onAuthenticated: (user: DemoUser) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }

    const users = loadUsers();

    if (mode === 'register') {
      if (name.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (users.some((u) => u.email === normalizedEmail)) {
        setError('An account with this email already exists. Try signing in.');
        return;
      }
      const newUser: DemoUser = {
        id: `usr_${Date.now().toString(36)}`,
        name: name.trim(),
        email: normalizedEmail,
        phone: phone.trim() || '+1 555 010 2026',
        memberTier: 'Luminary',
        createdAt: new Date().toISOString(),
        passwordHash: simpleDemoHash(password),
      };
      saveUsers([...users, newUser]);
      onAuthenticated(newUser);
      return;
    }

    // Sign in flow
    const existing = users.find((u) => u.email === normalizedEmail);
    if (existing) {
      if (existing.passwordHash !== simpleDemoHash(password)) {
        setError('Incorrect password for this demo account.');
        return;
      }
      onAuthenticated(existing);
      return;
    }

    // Friendly instant demo onboarding if no account exists yet
    setError('No local account found for that email. Switch to Register to create one.');
  };

  const handleQuickDemoLogin = () => {
    const demoUser: DemoUser = {
      id: 'usr_demo_prime',
      name: 'Maya Vance',
      email: 'maya@Cinevo.demo',
      phone: '+1 555 019 4400',
      memberTier: 'Sovereign Prime',
      createdAt: new Date().toISOString(),
      passwordHash: simpleDemoHash('demo'),
    };
    const users = loadUsers();
    if (!users.some((u) => u.email === demoUser.email)) {
      saveUsers([...users, demoUser]);
    }
    onAuthenticated(demoUser);
  };

  return (
    <div className="mx-auto flex min-h-[82vh] max-w-md flex-col justify-center px-4 pb-16 pt-28">
      <div className="glass-panel-strong rounded-3xl p-7 sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-gold-400/45 bg-gold-400/15 shadow-[0_0_24px_rgba(0,229,255,0.28)]">
            <UserCheck className="h-6 w-6 text-gold-300" />
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold text-white">
            {mode === 'signin' ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="mt-1.5 text-xs text-[#e7dac1]/70">
            Local demo membership — stored exclusively in your browser.
          </p>
        </div>

        {/* Mode toggle */}
        <div className="mt-6 grid grid-cols-2 rounded-full border border-white/15 bg-[#0e0b0c] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError(null);
            }}
            className={`rounded-full py-2 font-display text-xs font-semibold transition ${
              mode === 'signin' ? 'bg-gold-400 text-[#140e04]' : 'text-white/75'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`rounded-full py-2 font-display text-xs font-semibold transition ${
              mode === 'register' ? 'bg-gold-400 text-[#140e04]' : 'text-white/75'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5" noValidate>
          {mode === 'register' && (
            <>
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#d2c19f]/70">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Maya Vance"
                  className="w-full rounded-xl border border-white/15 bg-[#0e0b0c] px-4 py-2.5 text-sm text-white placeholder-blue-200/35 focus:border-gold-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#d2c19f]/70">
                  Phone (Optional)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 555 019 4400"
                  className="w-full rounded-xl border border-white/15 bg-[#0e0b0c] px-4 py-2.5 text-sm text-white placeholder-blue-200/35 focus:border-gold-400 focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#d2c19f]/70">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-white/15 bg-[#0e0b0c] px-4 py-2.5 text-sm text-white placeholder-blue-200/35 focus:border-gold-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#d2c19f]/70">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              className="w-full rounded-xl border border-white/15 bg-[#0e0b0c] px-4 py-2.5 text-sm text-white placeholder-blue-200/35 focus:border-gold-400 focus:outline-none"
            />
          </div>

          {error && <p className="text-xs text-rose-300">{error}</p>}

          <button type="submit" className="btn-primary mt-2 w-full py-3">
            {mode === 'signin' ? 'Sign In' : 'Create Demo Account'}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-[10px] font-mono uppercase tracking-widest text-[#d2c19f]/45">
          <span className="h-px flex-1 bg-white/10" />
          or
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <button
          type="button"
          onClick={handleQuickDemoLogin}
          className="btn-ghost w-full justify-center text-xs"
        >
          <Sparkles className="h-4 w-4 text-amberLux" />
          Continue as Cinevo Prime Demo Guest
        </button>

        <div className="mt-5 flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-[11px] text-[#e7dac1]/65">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
          <span>Demo authentication stays strictly client-side in localStorage.</span>
        </div>
      </div>
    </div>
  );
};
