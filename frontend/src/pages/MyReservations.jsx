import { useEffect, useState } from 'react';
import { API_URL } from '../api.js';
import { getToken } from '../auth.js';
import { formatTime } from '../dealUtils.js';

// Use case 4: My reservations, with cancel (customer)

const STATUS_LABELS = {
  reserved: 'Reserved',
  cancelled: 'Cancelled',
  picked_up: 'Picked up',
  no_show: 'No-show',
};

function MyReservations() {
  const [reservations, setReservations] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/reservations/mine`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.message) setError(data.message);
        else setReservations(data);
        setLoading(false);
      })
      .catch(() => {
        setError('Could not reach the server');
        setLoading(false);
      });
  }, []);

  const handleCancel = async (id) => {
    setError('');
    try {
      const res = await fetch(`${API_URL}/reservations/${id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message);
        return;
      }

      setReservations((current) =>
        current.map((r) => (r._id === id ? { ...r, status: data.status } : r))
      );
    } catch (err) {
      setError('Could not reach the server');
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <section>
      <h2>My reservations</h2>
      {error && <p className="error">{error}</p>}
      {reservations.length === 0 && <p>You have no reservations yet.</p>}
      {reservations.map((r) => (
        <div className="card" key={r._id}>
          <p>
            <strong>{r.pickupCode}</strong> — {STATUS_LABELS[r.status]}
          </p>
          <p>
            {r.quantity} × {r.deal ? r.deal.title : 'Deleted deal'}
          </p>
          {r.shop && <p>{r.shop.name}, {r.shop.address}</p>}
          {r.deal && (
            <p>Pickup {formatTime(r.deal.pickupFrom)} – {formatTime(r.deal.pickupTo)}</p>
          )}
          {r.status === 'reserved' && (
            <button className="secondary" onClick={() => handleCancel(r._id)}>Cancel</button>
          )}
        </div>
      ))}
    </section>
  );
}

export default MyReservations;
