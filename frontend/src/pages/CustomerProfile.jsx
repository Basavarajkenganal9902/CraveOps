import React, { useEffect, useState } from 'react';
import { User, MapPin, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import Modal from '../components/Modal';

const EMPTY_ADDRESS = {
  label: 'Home',
  recipientName: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  postalCode: '',
  deliveryInstructions: '',
  isDefault: false,
};

export default function CustomerProfile() {
  useDocumentTitle('My Profile');
  const { user, updateLocalUser } = useAuth();
  const toast = useToast();

  const [profile, setProfile] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS);
  const [savingAddress, setSavingAddress] = useState(false);

  useEffect(() => {
    api.get('/addresses').then((res) => setAddresses(res.data || [])).catch(() => {});
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.put('/users/me', {
        fullName: profile.fullName.trim(),
        phone: profile.phone.trim() || null,
      });
      updateLocalUser(res.data);
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const openAddAddress = () => {
    setAddressForm({ ...EMPTY_ADDRESS, recipientName: user?.fullName || '', phone: user?.phone || '' });
    setModalOpen(true);
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setSavingAddress(true);
    try {
      const res = await api.post('/addresses', addressForm);
      setAddresses((prev) => {
        const mapped = res.data.isDefault ? prev.map((a) => ({ ...a, isDefault: false })) : prev;
        return [res.data, ...mapped];
      });
      setModalOpen(false);
      toast.success('Delivery address saved.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await api.delete(`/addresses/${id}`);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      toast.info('Address removed.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="container page-enter" style={{ paddingBottom: '4rem' }}>
      <header className="page-header">
        <span className="eyebrow">Account</span>
        <h1>Profile &amp; saved addresses</h1>
        <p>Keep your contact details and delivery locations up to date for faster checkout.</p>
      </header>

      <div className="cart-layout">
        <section className="panel" aria-labelledby="profile-heading">
          <h2 id="profile-heading" style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 500, marginBottom: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={18} color="var(--brand-forest)" aria-hidden="true" />
            Personal information
          </h2>
          <form onSubmit={handleSaveProfile}>
            <div className="form-group">
              <label htmlFor="prof-name" className="form-label">Full name</label>
              <input
                id="prof-name"
                type="text"
                className="form-input"
                value={profile.fullName}
                onChange={(e) => setProfile((p) => ({ ...p, fullName: e.target.value }))}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="prof-email" className="form-label">Email address</label>
              <input
                id="prof-email"
                type="email"
                className="form-input"
                value={user?.email || ''}
                disabled
                style={{ background: 'var(--bg-subtle)' }}
              />
            </div>

            <div className="form-group">
              <label htmlFor="prof-phone" className="form-label">Phone number</label>
              <input
                id="prof-phone"
                type="tel"
                className="form-input"
                value={profile.phone}
                onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={savingProfile}>
              {savingProfile ? 'Saving…' : 'Save changes'}
            </button>
          </form>
        </section>

        <section className="panel" aria-labelledby="addresses-heading">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.15rem', gap: '0.5rem', flexWrap: 'wrap' }}>
            <h2 id="addresses-heading" style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MapPin size={18} color="var(--brand-forest)" aria-hidden="true" />
              Saved addresses
            </h2>
            <button type="button" className="btn btn-secondary btn-sm" onClick={openAddAddress}>
              <Plus size={15} aria-hidden="true" />
              <span>Add address</span>
            </button>
          </div>

          {addresses.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              No saved addresses yet. Add one to speed up checkout.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  style={{
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <strong>{addr.label}</strong>
                      {addr.isDefault && (
                        <span className="badge badge-success">
                          <CheckCircle2 size={11} aria-hidden="true" /> Default
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                      {addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                    </p>
                    <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      {addr.city}{addr.state ? `, ${addr.state}` : ''} {addr.postalCode || ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Delete ${addr.label} address`}
                    onClick={() => handleDeleteAddress(addr.id)}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add delivery address">
        <form onSubmit={handleSaveAddress}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="addr-label" className="form-label">Label</label>
              <input id="addr-label" type="text" className="form-input" value={addressForm.label} onChange={(e) => setAddressForm((p) => ({ ...p, label: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label htmlFor="addr-recipient" className="form-label">Recipient name</label>
              <input id="addr-recipient" type="text" className="form-input" value={addressForm.recipientName} onChange={(e) => setAddressForm((p) => ({ ...p, recipientName: e.target.value }))} required />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="addr-line1" className="form-label">Street address</label>
            <input id="addr-line1" type="text" className="form-input" value={addressForm.addressLine1} onChange={(e) => setAddressForm((p) => ({ ...p, addressLine1: e.target.value }))} required />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="addr-city" className="form-label">City</label>
              <input id="addr-city" type="text" className="form-input" value={addressForm.city} onChange={(e) => setAddressForm((p) => ({ ...p, city: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label htmlFor="addr-postal" className="form-label">Postal code</label>
              <input id="addr-postal" type="text" className="form-input" value={addressForm.postalCode} onChange={(e) => setAddressForm((p) => ({ ...p, postalCode: e.target.value }))} />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="addr-phone" className="form-label">Phone</label>
            <input id="addr-phone" type="tel" className="form-input" value={addressForm.phone} onChange={(e) => setAddressForm((p) => ({ ...p, phone: e.target.value }))} />
          </div>

          <div className="form-group">
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={addressForm.isDefault}
                onChange={(e) => setAddressForm((p) => ({ ...p, isDefault: e.target.checked }))}
              />
              <span>Set as default delivery address</span>
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={savingAddress}>
              {savingAddress ? 'Saving…' : 'Save address'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
