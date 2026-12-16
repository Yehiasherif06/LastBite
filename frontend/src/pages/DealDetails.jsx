import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { API_URL } from '../api.js';
import { getToken, getUser } from '../auth.js';
import { discountPercent, formatTime } from '../dealUtils.js';

// Use case 4: Reserve a deal (customer)

function DealDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = getUser();

  const [deal, setDeal] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [confirmation, setConfirmation] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API_URL}/deals/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.message) setError(data.message);
        else setDeal(data);
      })
      .catch(() => setError('Could not reach the server'));
  }, [id]);

  const handleReserve = async (e) => {
    e.preventDefault();
    setError('');

    if (!user) {
      navigate('/login');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/reservations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ dealId: id, quantity: Number(quantity) }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message); // for example "Only 2 left"
        return;
      }

      setConfirmation(data);
    } catch (err) {
      setError('Could not reach the server');
    }
  };

  if (confirmation) {
    return (
      <section className="card confirmation">
        <h2>Reserved!</h2>
        <p>Show this code at the shop:</p>
        <p className="pickup-code">{confirmation.pickupCode}</p>
        <p><strong>{confirmation.quantity} × {confirmation.dealTitle}</strong></p>
        <p><strong>Shop:</strong> {confirmation.shopName}</p>
        <p><strong>Address:</strong> {confirmation.shopAddress}</p>
        <p>
          <strong>Pickup:</strong> {formatTime(confirmation.pickupFrom)} – {formatTime(confirmation.pickupTo)}
        </p>
        <Link to="/reservations/mine">See my reservations</Link>
      </section>
    );
  }

  if (error && !deal) return <p className="error">{error}</p>;
  if (!deal) return <p>Loading...</p>;

  return (
    <section className="card">
      <h2>
        {deal.title} <span className="badge">-{discountPercent(deal.originalPrice, deal.discountedPrice)}%</span>
      </h2>
      {deal.description && <p>{deal.description}</p>}
      <p>
        <s>{deal.originalPrice} EGP</s> <strong>{deal.discountedPrice} EGP</strong>
      </p>
      <p><strong>Shop:</strong> {deal.shop.name} · {deal.shop.area}</p>
      <p><strong>Address:</strong> {deal.shop.address}</p>
      <p><strong>Pickup:</strong> {formatTime(deal.pickupFrom)} – {formatTime(deal.pickupTo)}</p>
      <p><strong>Left:</strong> {deal.quantityLeft}</p>

      {user && user.role === 'owner' ? (
        <p>Log in with a customer account to reserve deals.</p>
      ) : (
        <form onSubmit={handleReserve}>
          <label>
            Portions
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
              style={{ width: '100%' }}
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button type="submit">{user ? 'Reserve' : 'Log in to reserve'}</button>
        </form>
      )}
    </section>
  );
}

export default DealDetails;
