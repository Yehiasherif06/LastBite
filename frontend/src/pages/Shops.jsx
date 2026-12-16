import { useEffect, useState } from 'react';
import { API_URL } from '../api.js';

// Use case 2: the public list of shops

function Shops() {
  const [shops, setShops] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/shops`)
      .then((res) => res.json())
      .then((data) => {
        if (data.message) {
          setError(data.message);
        } else {
          setShops(data);
        }
        setLoading(false);
      })
      .catch(() => {
        setError('Could not reach the server');
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <section>
      <h2>Shops</h2>
      {shops.length === 0 && <p>No shops yet.</p>}
      {shops.map((shop) => (
        <div className="card" key={shop._id}>
          <h3>{shop.name}</h3>
          <p>
            {shop.type === 'cafe' ? 'Café' : shop.type} · {shop.area}
          </p>
          <p>{shop.address}</p>
          <p>Closes at {shop.closingTime}</p>
        </div>
      ))}
    </section>
  );
}

export default Shops;
