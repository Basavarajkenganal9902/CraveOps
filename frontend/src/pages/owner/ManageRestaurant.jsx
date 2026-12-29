import React, { useEffect, useState } from 'react';
import { Upload, Save, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import Sidebar from '../../components/Sidebar';
import Loading from '../../components/Loading';
import ImageWithFallback from '../../components/ImageWithFallback';
import { OWNER_NAV_LINKS } from './OwnerDashboard';

const INITIAL_FORM = {
  name: '',
  description: '',
  cuisineType: 'Mediterranean',
  imageUrl: '',
  address: '',
  city: '',
  phone: '',
  deliveryTimeMin: 25,
  deliveryTimeMax: 35,
  minOrderAmount: 15,
  deliveryFee: 2.99,
  isAvailable: true,
};

export default function ManageRestaurant() {
  useDocumentTitle('Manage Restaurant');
  const toast = useToast();

  const [restaurantId, setRestaurantId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/owner/restaurants/me')
      .then((res) => {
        if (res.status === 200 && res.data) {
          setRestaurantId(res.data.id);
          setForm({
            name: res.data.name || '',
            description: res.data.description || '',
            cuisineType: res.data.cuisineType || '',
            imageUrl: res.data.imageUrl || '',
            address: res.data.address || '',
            city: res.data.city || '',
            phone: res.data.phone || '',
            deliveryTimeMin: res.data.deliveryTimeMin ?? 25,
            deliveryTimeMax: res.data.deliveryTimeMax ?? 35,
            minOrderAmount: res.data.minOrderAmount ?? 0,
            deliveryFee: res.data.deliveryFee ?? 2.99,
            isAvailable: Boolean(res.data.isAvailable),
          });
        }
      })
      .catch((err) => {
        if (err.status !== 404) setError(err.message);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    setUploading(true);
    try {
      const res = await api.post('/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, imageUrl: res.data.url }));
      toast.success('Image uploaded successfully.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    const payload = {
      ...form,
      deliveryTimeMin: Number(form.deliveryTimeMin),
      deliveryTimeMax: Number(form.deliveryTimeMax),
      minOrderAmount: Number(form.minOrderAmount),
      deliveryFee: Number(form.deliveryFee),
    };

    try {
      if (restaurantId) {
        await api.put(`/owner/restaurants/${restaurantId}`, payload);
        toast.success('Restaurant profile updated.');
      } else {
        const res = await api.post('/owner/restaurants', payload);
        setRestaurantId(res.data.id);
        toast.success('Restaurant profile created!');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sidebar roleLabel="Kitchen Portal" links={OWNER_NAV_LINKS}>
      <div className="dashboard-topbar">
        <div>
          <h1>{restaurantId ? 'Restaurant profile' : 'Create restaurant profile'}</h1>
          <p>Manage how your kitchen appears to diners on CraveOps.</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <Loading message="Loading restaurant details..." />
      ) : (
        <form onSubmit={handleSubmit} className="panel" style={{ maxWidth: 820 }}>
          <div className="form-group">
            <label className="form-label">Restaurant cover image</label>
            <div className="upload-box">
              <div className="upload-preview">
                <ImageWithFallback src={form.imageUrl} alt="Restaurant preview" fallbackLabel="Cover" />
              </div>
              <div style={{ flex: 1, minWidth: 220 }}>
                <input
                  type="text"
                  name="imageUrl"
                  className="form-input"
                  placeholder="Paste image URL or upload a photo…"
                  value={form.imageUrl}
                  onChange={handleChange}
                  style={{ marginBottom: '0.5rem' }}
                />
                <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={14} aria-hidden="true" />
                  <span>{uploading ? 'Uploading…' : 'Upload local image'}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={handleImageUpload} disabled={uploading} />
                </label>
              </div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="rest-name" className="form-label">Restaurant name</label>
              <input id="rest-name" name="name" type="text" className="form-input" value={form.name} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label htmlFor="rest-cuisine" className="form-label">Cuisine type</label>
              <input id="rest-cuisine" name="cuisineType" type="text" className="form-input" placeholder="Mediterranean, Japanese, Italian…" value={form.cuisineType} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="rest-desc" className="form-label">Description</label>
            <textarea id="rest-desc" name="description" className="form-textarea" value={form.description} onChange={handleChange} placeholder="Share your kitchen story and signature culinary style…" />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="rest-address" className="form-label">Street address</label>
              <input id="rest-address" name="address" type="text" className="form-input" value={form.address} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label htmlFor="rest-city" className="form-label">City</label>
              <input id="rest-city" name="city" type="text" className="form-input" value={form.city} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="rest-phone" className="form-label">Phone number</label>
              <input id="rest-phone" name="phone" type="tel" className="form-input" value={form.phone} onChange={handleChange} />
            </div>

            <div className="form-row" style={{ gap: '0.75rem' }}>
              <div className="form-group">
                <label htmlFor="rest-min-time" className="form-label">Min delivery (min)</label>
                <input id="rest-min-time" name="deliveryTimeMin" type="number" min="5" max="180" className="form-input" value={form.deliveryTimeMin} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label htmlFor="rest-max-time" className="form-label">Max delivery (min)</label>
                <input id="rest-max-time" name="deliveryTimeMax" type="number" min="10" max="240" className="form-input" value={form.deliveryTimeMax} onChange={handleChange} required />
              </div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="rest-min-order" className="form-label">Minimum order (₹)</label>
              <input id="rest-min-order" name="minOrderAmount" type="number" step="0.01" min="0" className="form-input" value={form.minOrderAmount} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label htmlFor="rest-fee" className="form-label">Delivery fee (₹)</label>
              <input id="rest-fee" name="deliveryFee" type="number" step="0.01" min="0" className="form-input" value={form.deliveryFee} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label className="checkbox-row">
              <input type="checkbox" name="isAvailable" checked={form.isAvailable} onChange={handleChange} />
              <span>Restaurant is open and accepting online orders</span>
            </label>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
            <Save size={16} aria-hidden="true" />
            <span>{saving ? 'Saving…' : restaurantId ? 'Save changes' : 'Create restaurant'}</span>
          </button>
        </form>
      )}
    </Sidebar>
  );
}
