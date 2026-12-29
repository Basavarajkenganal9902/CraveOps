import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Upload, UtensilsCrossed } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import Sidebar from '../../components/Sidebar';
import Loading from '../../components/Loading';
import Modal from '../../components/Modal';
import ImageWithFallback from '../../components/ImageWithFallback';
import { formatCurrency } from '../../utils/format';
import { OWNER_NAV_LINKS } from './OwnerDashboard';

const EMPTY_ITEM = {
  categoryId: '',
  categoryName: '',
  name: '',
  description: '',
  price: '',
  imageUrl: '',
  isVegetarian: false,
  isPopular: false,
  isAvailable: true,
};

export default function ManageMenu() {
  useDocumentTitle('Manage Menu');
  const toast = useToast();

  const [menuData, setMenuData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [needsRestaurant, setNeedsRestaurant] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_ITEM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadMenu = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/owner/menu');
      setMenuData(res.data);
      setNeedsRestaurant(false);
    } catch (err) {
      if (err.status === 404) {
        setNeedsRestaurant(true);
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_ITEM,
      categoryId: menuData?.categories?.[0]?.id ? String(menuData.categories[0].id) : '',
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.id);
    setForm({
      categoryId: String(item.categoryId),
      categoryName: '',
      name: item.name,
      description: item.description || '',
      price: String(item.price),
      imageUrl: item.imageUrl || '',
      isVegetarian: Boolean(item.isVegetarian),
      isPopular: Boolean(item.isPopular),
      isAvailable: Boolean(item.isAvailable),
    });
    setModalOpen(true);
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    setUploading(true);
    try {
      const res = await api.post('/uploads', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm((prev) => ({ ...prev, imageUrl: res.data.url }));
      toast.success('Dish image uploaded.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      categoryId: form.categoryName.trim() ? null : form.categoryId ? Number(form.categoryId) : null,
      categoryName: form.categoryName.trim() || null,
      name: form.name.trim(),
      description: form.description.trim() || null,
      price: Number(form.price),
      imageUrl: form.imageUrl.trim() || null,
      isVegetarian: form.isVegetarian,
      isPopular: form.isPopular,
      isAvailable: form.isAvailable,
    };

    try {
      if (editingId) {
        await api.put(`/owner/menu/${editingId}`, payload);
        toast.success('Menu item updated.');
      } else {
        await api.post('/owner/menu', payload);
        toast.success('New dish added to your menu.');
      }
      setModalOpen(false);
      await loadMenu();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.name}" from your menu?`)) return;
    try {
      await api.delete(`/owner/menu/${item.id}`);
      toast.info(`Removed ${item.name}.`);
      await loadMenu();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toggleAvailability = async (item) => {
    try {
      await api.put(`/owner/menu/${item.id}`, {
        categoryId: item.categoryId,
        name: item.name,
        description: item.description,
        price: Number(item.price),
        imageUrl: item.imageUrl,
        isVegetarian: item.isVegetarian,
        isPopular: item.isPopular,
        isAvailable: !item.isAvailable,
      });
      toast.success(`${item.name} marked ${!item.isAvailable ? 'available' : 'unavailable'}.`);
      await loadMenu();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const categories = menuData?.categories || [];
  const items = menuData?.items || [];

  return (
    <Sidebar roleLabel="Kitchen Portal" links={OWNER_NAV_LINKS}>
      <div className="dashboard-topbar">
        <div>
          <h1>Menu management</h1>
          <p>Add, edit, price, and manage availability for dishes at your restaurant.</p>
        </div>
        {!needsRestaurant && (
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={16} aria-hidden="true" />
            <span>Add dish</span>
          </button>
        )}
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}

      {loading ? (
        <Loading message="Loading menu items..." />
      ) : needsRestaurant ? (
        <div className="empty-state">
          <h3>Create your restaurant first</h3>
          <p>You need a restaurant profile before adding menu items.</p>
          <Link to="/owner/restaurant" className="btn btn-primary">Create restaurant profile</Link>
        </div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon"><UtensilsCrossed size={24} /></span>
          <h3>Your menu is empty</h3>
          <p>Start building your menu by adding your first dish.</p>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>Add first dish</button>
        </div>
      ) : (
        <div className="panel">
          <div className="table-wrap">
            <table className="data-table">
              <caption>All dishes ({items.length})</caption>
              <thead>
                <tr>
                  <th scope="col">Dish</th>
                  <th scope="col">Category</th>
                  <th scope="col">Price</th>
                  <th scope="col">Status</th>
                  <th scope="col" style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                        <div className="table-thumb">
                          <ImageWithFallback src={item.imageUrl} alt={item.name} fallbackLabel="" />
                        </div>
                        <div>
                          <strong>{item.name}</strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {item.isVegetarian ? 'Vegetarian · ' : ''}{item.isPopular ? 'Popular' : ''}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{item.categoryName}</td>
                    <td><strong>{formatCurrency(item.price)}</strong></td>
                    <td>
                      <button
                        type="button"
                        className={`badge ${item.isAvailable ? 'badge-success' : 'badge-neutral'}`}
                        style={{ border: 'none', cursor: 'pointer' }}
                        onClick={() => toggleAvailability(item)}
                      >
                        {item.isAvailable ? 'Available' : 'Unavailable'}
                      </button>
                    </td>
                    <td>
                      <div className="action-group" style={{ justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`Edit ${item.name}`}
                          onClick={() => openEditModal(item)}
                        >
                          <Pencil size={15} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`Delete ${item.name}`}
                          onClick={() => handleDelete(item)}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit menu item' : 'Add new menu item'}
        size="lg"
      >
        <form onSubmit={handleSave}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="dish-name" className="form-label">Dish name</label>
              <input id="dish-name" type="text" className="form-input" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label htmlFor="dish-price" className="form-label">Price (₹)</label>
              <input id="dish-price" type="number" step="0.01" min="0.50" className="form-input" value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))} required />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="dish-cat" className="form-label">Existing category</label>
              <select
                id="dish-cat"
                className="form-select"
                value={form.categoryId}
                onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))}
                disabled={Boolean(form.categoryName.trim())}
              >
                <option value="">Select category…</option>
                {categories.map((c) => (
                  <option key={c.id} value={String(c.id)}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="dish-new-cat" className="form-label">Or create new category</label>
              <input
                id="dish-new-cat"
                type="text"
                className="form-input"
                placeholder="e.g. Seasonal Specials"
                value={form.categoryName}
                onChange={(e) => setForm((p) => ({ ...p, categoryName: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="dish-desc" className="form-label">Description</label>
            <textarea id="dish-desc" className="form-textarea" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="Key ingredients, preparation notes, flavor profile…" />
          </div>

          <div className="form-group">
            <label className="form-label">Dish image</label>
            <div className="upload-box">
              <div className="upload-preview">
                <ImageWithFallback src={form.imageUrl} alt="Dish preview" fallbackLabel="Dish" />
              </div>
              <div style={{ flex: 1, minWidth: 200 }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Paste image URL or upload…"
                  value={form.imageUrl}
                  onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                  style={{ marginBottom: '0.5rem' }}
                />
                <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={14} aria-hidden="true" />
                  <span>{uploading ? 'Uploading…' : 'Upload photo'}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={handleUpload} disabled={uploading} />
                </label>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
            <label className="checkbox-row">
              <input type="checkbox" checked={form.isAvailable} onChange={(e) => setForm((p) => ({ ...p, isAvailable: e.target.checked }))} />
              <span>Available</span>
            </label>
            <label className="checkbox-row">
              <input type="checkbox" checked={form.isVegetarian} onChange={(e) => setForm((p) => ({ ...p, isVegetarian: e.target.checked }))} />
              <span>Vegetarian</span>
            </label>
            <label className="checkbox-row">
              <input type="checkbox" checked={form.isPopular} onChange={(e) => setForm((p) => ({ ...p, isPopular: e.target.checked }))} />
              <span>Highlight as popular</span>
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add dish'}
            </button>
          </div>
        </form>
      </Modal>
    </Sidebar>
  );
}
