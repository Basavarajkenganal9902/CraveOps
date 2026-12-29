import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, ExternalLink } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import Sidebar from '../../components/Sidebar';
import Loading from '../../components/Loading';
import ImageWithFallback from '../../components/ImageWithFallback';
import { formatCurrency } from '../../utils/format';
import { ADMIN_NAV_LINKS } from './AdminDashboard';

export default function ManageRestaurants() {
  useDocumentTitle('Manage Restaurants');
  const toast = useToast();

  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchRestaurants = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/restaurants');
      setRestaurants(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  const handleToggleActive = async (restaurant) => {
    try {
      const res = await api.patch(`/admin/restaurants/${restaurant.id}/status`, { active: !restaurant.isActive });
      setRestaurants((prev) => prev.map((r) => (r.id === restaurant.id ? res.data : r)));
      toast.success(`${restaurant.name} ${res.data.isActive ? 'enabled' : 'disabled'} on platform.`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Sidebar roleLabel="Admin Console" links={ADMIN_NAV_LINKS}>
      <div className="dashboard-topbar">
        <div>
          <h1>Restaurant management</h1>
          <p>Review partner kitchens and enable or disable platform visibility.</p>
        </div>
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}

      {loading ? (
        <Loading message="Loading restaurants..." />
      ) : (
        <div className="panel">
          <div className="table-wrap">
            <table className="data-table">
              <caption>Partner restaurants ({restaurants.length})</caption>
              <thead>
                <tr>
                  <th scope="col">Restaurant</th>
                  <th scope="col">Owner</th>
                  <th scope="col">Rating</th>
                  <th scope="col">Min / Fee</th>
                  <th scope="col">Kitchen</th>
                  <th scope="col">Platform Status</th>
                  <th scope="col" style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {restaurants.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                        <div className="table-thumb">
                          <ImageWithFallback src={r.imageUrl} alt={r.name} fallbackLabel="" />
                        </div>
                        <div>
                          <strong>{r.name}</strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {r.cuisineType} · {r.city}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{r.ownerName || '—'}</td>
                    <td>
                      <span className="meta-item">
                        <Star size={13} fill="#C87558" color="#C87558" aria-hidden="true" />
                        {Number(r.rating || 4.5).toFixed(1)}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.86rem' }}>
                      {formatCurrency(r.minOrderAmount)} / {formatCurrency(r.deliveryFee)}
                    </td>
                    <td>
                      <span className={`badge ${r.isAvailable ? 'badge-success' : 'badge-neutral'}`}>
                        {r.isAvailable ? 'Open' : 'Closed'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${r.isActive ? 'badge-success' : 'badge-danger'}`}>
                        {r.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td>
                      <div className="action-group" style={{ justifyContent: 'flex-end' }}>
                        {r.isActive && (
                          <Link to={`/restaurants/${r.id}`} className="icon-btn" aria-label={`View ${r.name} menu`}>
                            <ExternalLink size={15} aria-hidden="true" />
                          </Link>
                        )}
                        <button
                          type="button"
                          className={`btn btn-sm ${r.isActive ? 'btn-danger' : 'btn-secondary'}`}
                          onClick={() => handleToggleActive(r)}
                        >
                          {r.isActive ? 'Disable' : 'Enable'}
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
    </Sidebar>
  );
}
