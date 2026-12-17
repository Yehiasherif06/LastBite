import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { API_URL } from '../api.js';
import { getToken, getUser } from '../auth.js';
import { discountPercent, formatTime } from '../dealUtils.js';

// Use case 4: Reserve a deal (customer)

function DealDetails() {
  const { id } = useParams();
  return <DealReservation key={id} id={id} />;
}

function DealReservation({ id }) {
  const navigate = useNavigate();
  const user = getUser();

  const [deal, setDeal] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [reserving, setReserving] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (confirmation || reserving) return;
    const controller = new AbortController();
    const refresh = () => {
      fetch(`${API_URL}/deals/${id}`, { signal: controller.signal })
        .then((res) => res.json())
        .then((data) => {
          if (controller.signal.aborted) return;
          if (data.message) setError(data.message);
          else {
            setDeal(data);
            setQuantity((current) => current === '' ? '' : Math.min(current || 1, data.quantityLeft));
          }
        })
        .catch(() => {
          if (!controller.signal.aborted) setError('Could not reach the server');
        });
    };
    refresh();
    window.addEventListener('focus', refresh);
    return () => {
      controller.abort();
      window.removeEventListener('focus', refresh);
    };
  }, [id, confirmation, reserving]);

  const handleReserve = async (e) => {
    e.preventDefault();
    if (reserving || !Number.isInteger(quantity) || quantity < 1 || quantity > deal.quantityLeft) return;
    setError('');

    if (!user) {
      navigate('/login');
      return;
    }

    setReserving(true);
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
        if (Number.isInteger(data.quantityLeft)) {
          setDeal({ ...deal, quantityLeft: data.quantityLeft });
          setQuantity(Math.min(quantity, data.quantityLeft));
        }
        setError(data.message);
        return;
      }

      setConfirmation(data);
    } catch (err) {
      setError('Could not reach the server');
    } finally {
      setReserving(false);
    }
  };

  if (confirmation) {
    return (
      <section className="card confirmation">
        <h2>Reserved!</h2>
        <p>Show this code at the shop:</p>
        <p className="pickup-code">{confirmation.pickupCode}</p>
        <p><strong>{confirmation.quantity} × {confirmation.dealTitle}</strong></p>
        <p><strong>Total price:</strong> {confirmation.totalPrice.toFixed(2)} EGP</p>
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
      ) : deal.quantityLeft < 1 ? (
        <p className="error">Sold out</p>
      ) : (
        <form onSubmit={handleReserve}>
          <label>
            Portions
            <input
              type="number"
              min="1"
              max={deal.quantityLeft}
              disabled={reserving}
              value={quantity}
              onChange={(e) => {
                const value = e.target.value;
                setQuantity(value === '' ? '' : Math.max(1, Math.min(deal.quantityLeft, Math.trunc(Number(value)))));
              }}
              required
              style={{ width: '100%' }}
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button type="submit" disabled={reserving || !quantity}>{user ? 'Reserve' : 'Log in to reserve'}</button>
        </form>
      )}
    </section>
  );
}

export default DealDetails;
