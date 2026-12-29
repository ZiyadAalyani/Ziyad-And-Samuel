import React, { useState } from 'react';
import { ArrowLeft, CreditCard, Lock, ShieldCheck, Smartphone, Wallet } from 'lucide-react';
import { DemoUser } from '../types/cinema';
import { formatCurrency } from '../utils/storage';

interface CheckoutPageProps {
  total: number;
  seatCount: number;
  movieTitle: string;
  user: DemoUser | null;
  onComplete: (payload: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    paymentMethod: 'card' | 'wallet' | 'upi';
  }) => void;
  onBack: () => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  total,
  seatCount,
  movieTitle,
  user,
  onComplete,
  onBack,
}) => {
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [method, setMethod] = useState<'card' | 'wallet' | 'upi'>('card');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [expiry, setExpiry] = useState('08/29');
  const [cvv, setCvv] = useState('842');
  const [upiId, setUpiId] = useState('demo@Cinevo');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (phone.replace(/\D/g, '').length < 7) {
      next.phone = 'Please enter a valid phone number.';
    }
    if (method === 'card') {
      if (cardNumber.replace(/\s/g, '').length < 12) {
        next.cardNumber = 'Enter a simulated card number (min 12 digits).';
      }
      if (!/^\d{2}\/\d{2}$/.test(expiry.trim())) {
        next.expiry = 'Use MM/YY format.';
      }
      if (!/^\d{3,4}$/.test(cvv.trim())) {
        next.cvv = '3 or 4 digits.';
      }
    } else if (method === 'upi' && !upiId.includes('@')) {
      next.upiId = 'Enter a demo handle containing @.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    window.setTimeout(() => {
      onComplete({
        customerName: name.trim(),
        customerEmail: email.trim(),
        customerPhone: phone.trim(),
        paymentMethod: method,
      });
    }, 650);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-28 sm:px-6">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-2 text-sm text-[#e7dac1]/75 hover:text-gold-300 transition"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Summary
      </button>

      {/* Prominent Demo Checkout Notice */}
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amberLux/50 bg-amberLux/10 p-4 text-sm text-amber-100">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amberLux" />
        <div>
          <p className="font-display font-semibold text-gold-200">
            Demo Booking · Simulated Payment Only
          </p>
          <p className="mt-0.5 text-xs text-amber-100/80">
            No real payment gateway is connected and no card will be charged. Bookings
            persist locally in your browser so you can test the full ticketing flow.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="glass-panel-strong rounded-3xl p-6 sm:p-8"
        noValidate
      >
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-gold-300">
              Step 4 of 4 · Confirm Tickets
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-white">
              Simulated Checkout
            </h1>
          </div>
          <div className="text-right">
            <p className="text-xs text-[#e7dac1]/65">
              {movieTitle} · {seatCount} {seatCount === 1 ? 'seat' : 'seats'}
            </p>
            <p className="font-display text-3xl font-bold text-gold-300 neon-text-cyan">
              {formatCurrency(total)}
            </p>
          </div>
        </div>

        {/* Contact details */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#d2c19f]/75">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Maya Vance"
              className="w-full rounded-xl border border-white/15 bg-[#0e0b0c] px-4 py-3 text-sm text-white placeholder-blue-200/35 focus:border-gold-400 focus:outline-none"
            />
            {errors.name && <p className="mt-1 text-xs text-rose-300">{errors.name}</p>}
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#d2c19f]/75">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="maya@example.com"
              className="w-full rounded-xl border border-white/15 bg-[#0e0b0c] px-4 py-3 text-sm text-white placeholder-blue-200/35 focus:border-gold-400 focus:outline-none"
            />
            {errors.email && <p className="mt-1 text-xs text-rose-300">{errors.email}</p>}
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#d2c19f]/75">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555 019 2834"
              className="w-full rounded-xl border border-white/15 bg-[#0e0b0c] px-4 py-3 text-sm text-white placeholder-blue-200/35 focus:border-gold-400 focus:outline-none"
            />
            {errors.phone && <p className="mt-1 text-xs text-rose-300">{errors.phone}</p>}
          </div>
        </div>

        {/* Payment method tabs */}
        <div className="mt-7">
          <p className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-[#d2c19f]/75">
            Simulated Payment Method
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                { id: 'card', label: 'Demo Card', icon: CreditCard },
                { id: 'wallet', label: 'Cinevo Wallet', icon: Wallet },
                { id: 'upi', label: 'Instant UPI', icon: Smartphone },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMethod(opt.id)}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 font-display text-xs font-semibold transition sm:text-sm ${
                  method === opt.id
                    ? 'border-gold-400 bg-gold-400/15 text-gold-300'
                    : 'border-white/10 bg-white/[0.03] text-white/75 hover:border-white/30'
                }`}
              >
                <opt.icon className="h-4 w-4" />
                {opt.label}
              </button>
            ))}
          </div>

          {method === 'card' && (
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-3">
                <label className="mb-1.5 block text-xs text-[#d2c19f]/70">
                  Test Card Number (pre-filled)
                </label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0e0b0c] px-4 py-3 font-mono text-sm text-white focus:border-gold-400 focus:outline-none"
                />
                {errors.cardNumber && (
                  <p className="mt-1 text-xs text-rose-300">{errors.cardNumber}</p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs text-[#d2c19f]/70">Expiry</label>
                <input
                  type="text"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  placeholder="MM/YY"
                  className="w-full rounded-xl border border-white/15 bg-[#0e0b0c] px-4 py-3 font-mono text-sm text-white focus:border-gold-400 focus:outline-none"
                />
                {errors.expiry && <p className="mt-1 text-xs text-rose-300">{errors.expiry}</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-[#d2c19f]/70">CVV</label>
                <input
                  type="text"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value)}
                  placeholder="842"
                  className="w-full rounded-xl border border-white/15 bg-[#0e0b0c] px-4 py-3 font-mono text-sm text-white focus:border-gold-400 focus:outline-none"
                />
                {errors.cvv && <p className="mt-1 text-xs text-rose-300">{errors.cvv}</p>}
              </div>
            </div>
          )}

          {method === 'wallet' && (
            <div className="mt-4 rounded-xl border border-gold-400/25 bg-gold-400/[0.06] p-4 text-sm text-[#e7dac1]/80">
              Simulated Demo Credits available: <strong className="text-gold-300">₹25,000</strong>{' '}
              — instant confirmation with zero real charges.
            </div>
          )}

          {method === 'upi' && (
            <div className="mt-4">
              <label className="mb-1.5 block text-xs text-[#d2c19f]/70">Demo UPI Handle</label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="demo@Cinevo"
                className="w-full rounded-xl border border-white/15 bg-[#0e0b0c] px-4 py-3 font-mono text-sm text-white focus:border-gold-400 focus:outline-none"
              />
              {errors.upiId && <p className="mt-1 text-xs text-rose-300">{errors.upiId}</p>}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn-primary mt-8 w-full py-4 text-base"
        >
          <Lock className="h-4 w-4" />
          {submitting ? 'Confirming Demo Reservation…' : `Complete Demo Booking (${formatCurrency(total)})`}
        </button>
      </form>
    </div>
  );
};
