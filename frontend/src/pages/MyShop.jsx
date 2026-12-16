import { useEffect, useState } from 'react';
import { API_URL } from '../api.js';
import { getToken, getUser } from '../auth.js';
import MyDeals from '../components/MyDeals.jsx';

// Use case 2: Manage my shop (shop owner)

const SHOP_TYPES = ['bakery', 'cafe', 'restaurant', 'supermarket'];
const EMPTY_FORM = { name: '', type: 'bakery', area: '', address: '', closingTime: '' };

function MyShop() {
  const [shop, setShop] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const user = getUser();

  useEffect(() => {
    fetch(`${API_URL}/shops/mine`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data && data.message) {
          setError(data.message);
        } else {
          setShop(data); // null when the owner has no shop yet
        }
        setLoading(false);
      })
      .catch(() => {
        setError('Could not reach the server');
        setLoading(false);
      });
  }, []);

  if (user && user.role !== 'owner') {
    return <p className="error">Only shop owners have a shop.</p>;
  }
  if (loading) return <p>Loading...</p>;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const startEditing = () => {
    setForm({
      name: shop.name,
      type: shop.type,
      area: shop.area,
      address: shop.address,
      closingTime: shop.closingTime,
    });
    setError('');
    setEditing(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await fetch(`${API_URL}/shops${shop ? '/mine' : ''}`, {
        method: shop ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message);
        return;
      }

      setShop(data);
      setEditing(false);
    } catch (err) {
      setError('Could not reach the server');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete your shop and all of its deals?')) return;

    try {
      const res = await fetch(`${API_URL}/shops/mine`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message);
        return;
      }

      setShop(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError('Could not reach the server');
    }
  };

  // No shop yet, or editing it: show the form
  if (!shop || editing) {
    return (
      <section>
        <h2 style={{ textAlign: 'center' }}>{shop ? 'Edit my shop' : 'Create my shop'}</h2>
        <form onSubmit={handleSubmit}>
          <input name="name" placeholder="Shop name" value={form.name} onChange={handleChange} required />
          <select name="type" value={form.type} onChange={handleChange}>
            {SHOP_TYPES.map((type) => (
              <option key={type} value={type}>
                {type === 'cafe' ? 'Café' : type.charAt(0).toUpperCase() + type.slice(1)}
              </option>
            ))}
          </select>
          <input name="area" placeholder="Area, e.g. Maadi" value={form.area} onChange={handleChange} required />
          <input name="address" placeholder="Address" value={form.address} onChange={handleChange} required />
          <label>
            Closing time
            <input
              type="time"
              name="closingTime"
              value={form.closingTime}
              onChange={handleChange}
              required
              style={{ width: '100%' }}
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button type="submit">{shop ? 'Save changes' : 'Create shop'}</button>
          {shop && (
            <button type="button" className="secondary" onClick={() => setEditing(false)}>
              Cancel
            </button>
          )}
        </form>
      </section>
    );
  }

  return (
    <section>
      <div className="card">
        <h2>{shop.name}</h2>
        <p><strong>Type:</strong> {shop.type === 'cafe' ? 'Café' : shop.type}</p>
        <p><strong>Area:</strong> {shop.area}</p>
        <p><strong>Address:</strong> {shop.address}</p>
        <p><strong>Closes at:</strong> {shop.closingTime}</p>
        {error && <p className="error">{error}</p>}
        <div className="actions">
          <button onClick={startEditing}>Edit</button>
          <button className="secondary" onClick={handleDelete}>Delete shop</button>
        </div>
      </div>

      <MyDeals />
    </section>
  );
}

export default MyShop;
