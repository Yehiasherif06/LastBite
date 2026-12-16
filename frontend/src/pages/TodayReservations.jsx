import { useEffect, useState } from 'react';
import { API_URL } from '../api.js';
import { getToken } from '../auth.js';

// Use case 5: Confirm pickups (shop owner)

const STATUS_LABELS = {
  reserved: 'Reserved',
  picked_up: 'Picked up',
  no_show: 'No-show',
  cancelled: 'Cancelled',
};

const formatTime = (date) =>
  new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function TodayReservations() {
  const [reservations, setReservations] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadReservations = async () => {
    try {
      const res = await fetch(`${API_URL}/reservations/shop`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message);
      } else {
        setReservations(data);
      }
    } catch (err) {
      setError('Could not reach the server');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadReservations();
  }, []);

  // action is 'picked-up' or 'no-show'
  const updateStatus = async (id, action) => {
    setError('');
    try {
      const res = await fetch(`${API_URL}/reservations/${id}/${action}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message);
        return;
      }

      // Swap in the new status straight away; it moves to the "Done" list
      setReservations((current) =>
        current.map((r) => (r._id === id ? { ...r, status: data.status } : r))
      );
    } catch (err) {
      setError('Could not reach the server');
    }
  };

  if (loading) return <p>Loading...</p>;

  const matchesSearch = (r) =>
    r.pickupCode.toLowerCase().includes(search.trim().toLowerCase());

  const waiting = reservations.filter((r) => r.status === 'reserved' && matchesSearch(r));
  const done = reservations.filter((r) => r.status !== 'reserved');

  const renderReservation = (r, showButtons) => (
    <div className="card" key={r._id}>
      <p>
        <strong>{r.pickupCode}</strong> — {STATUS_LABELS[r.status]}
      </p>
      <p><strong>Customer:</strong> {r.customer ? r.customer.name : 'Unknown'}</p>
      <p><strong>Deal:</strong> {r.deal ? r.deal.title : 'Deleted deal'}</p>
      <p><strong>Quantity:</strong> {r.quantity}</p>
      {r.deal && (
        <p>
          <strong>Pickup:</strong> {formatTime(r.deal.pickupFrom)} – {formatTime(r.deal.pickupTo)}
        </p>
      )}
      {showButtons && (
        <div className="actions">
          <button onClick={() => updateStatus(r._id, 'picked-up')}>Picked up</button>
          <button className="secondary" onClick={() => updateStatus(r._id, 'no-show')}>
            No-show
          </button>
        </div>
      )}
    </div>
  );

  return (
    <section>
      <h2>Today's reservations</h2>

      <input
        type="text"
        placeholder="Search by pickup code, e.g. LB-4821"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {error && <p className="error">{error}</p>}

      <h3>Waiting for pickup ({waiting.length})</h3>
      {waiting.length === 0 ? (
        <p>{search ? 'No reservation with that code.' : 'No reservations waiting.'}</p>
      ) : (
        waiting.map((r) => renderReservation(r, true))
      )}

      <h3>Done ({done.length})</h3>
      {done.length === 0 ? (
        <p>Nothing done yet today.</p>
      ) : (
        done.map((r) => renderReservation(r, false))
      )}
    </section>
  );
}

export default TodayReservations;
