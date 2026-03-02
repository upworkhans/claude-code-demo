'use client';

import { useState, FormEvent } from 'react';
import { Save, Loader2, CheckCircle } from 'lucide-react';

interface CustomerData {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
}

interface CustomerProfileFormProps {
  customer: CustomerData;
  userId: number;
}

export function CustomerProfileForm({ customer, userId }: CustomerProfileFormProps) {
  const [form, setForm] = useState({
    name: customer.name ?? '',
    phone: customer.phone ?? '',
    address: customer.address ?? '',
    city: customer.city ?? '',
    country: customer.country ?? '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  function handleChange(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSuccess(false);
    setError('');
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setError('');

    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!data.success) {
        setError(data.error ?? 'Failed to update profile.');
        return;
      }

      setSuccess(true);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div role="alert" className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div role="status" className="flex items-center gap-2 rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-700">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          Profile updated successfully!
        </div>
      )}

      {/* Read-only email */}
      <div>
        <label className="label">Email address</label>
        <input
          type="email"
          value={customer.email}
          readOnly
          className="input bg-gray-50 text-gray-500 cursor-not-allowed"
          aria-readonly="true"
        />
        <p className="mt-1 text-xs text-gray-400">Email cannot be changed.</p>
      </div>

      <div>
        <label htmlFor="name" className="label">Full Name</label>
        <input
          id="name"
          type="text"
          required
          value={form.name}
          onChange={(e) => handleChange('name', e.target.value)}
          className="input"
          placeholder="Your full name"
          disabled={loading}
        />
      </div>

      <div>
        <label htmlFor="phone" className="label">Phone Number</label>
        <input
          id="phone"
          type="tel"
          value={form.phone}
          onChange={(e) => handleChange('phone', e.target.value)}
          className="input"
          placeholder="+1-555-000-0000"
          disabled={loading}
        />
      </div>

      <div>
        <label htmlFor="address" className="label">Street Address</label>
        <input
          id="address"
          type="text"
          value={form.address}
          onChange={(e) => handleChange('address', e.target.value)}
          className="input"
          placeholder="123 Main Street"
          disabled={loading}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="city" className="label">City</label>
          <input
            id="city"
            type="text"
            value={form.city}
            onChange={(e) => handleChange('city', e.target.value)}
            className="input"
            placeholder="New York"
            disabled={loading}
          />
        </div>
        <div>
          <label htmlFor="country" className="label">Country</label>
          <input
            id="country"
            type="text"
            value={form.country}
            onChange={(e) => handleChange('country', e.target.value)}
            className="input"
            placeholder="USA"
            disabled={loading}
          />
        </div>
      </div>

      <div className="pt-2">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {loading ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}
