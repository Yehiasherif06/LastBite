import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API_URL } from '../api.js';
import { discountPercent, formatTime } from '../dealUtils.js';

// Use case 3: the "Today's deals" list on the home page

function TodaysDeals() {
  const [deals, setDeals] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API_URL}/deals`)
      .then((res) => res.json())
      .then((data) => {
        if (data.message) setError(data.message);
        else setDeals(data);
      })
      .catch(() => setError('Could not reach the server'));
  }, []);

  return (
    <section>
      <h2>Today's deals</h2>
      {error && <p className="error">{error}</p>}
      {!error && deals.length === 0 && <p>No deals right now. Check back before closing time!</p>}
      {deals.map((deal) => (
        <Link to={`/deals/${deal._id}`} className="card deal-card" key={deal._id}>
          <h3>
            {deal.title} <span className="badge">-{discountPercent(deal.originalPrice, deal.discountedPrice)}%</span>
          </h3>
          <p>{deal.shop.name} · {deal.shop.area}</p>
          <p>
            <s>{deal.originalPrice} EGP</s> <strong>{deal.discountedPrice} EGP</strong>
          </p>
          <p>
            {deal.quantityLeft} left · pickup {formatTime(deal.pickupFrom)} – {formatTime(deal.pickupTo)}
          </p>
        </Link>
      ))}
    </section>
  );
}

export default TodaysDeals;
