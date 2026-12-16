import { useEffect, useState } from 'react';
import { API_URL } from '../api.js';
import { getToken } from '../auth.js';
import { discountPercent, formatTime, todayAt, toTimeInput } from '../dealUtils.js';

// Use case 3: Post a deal (shop owner). Shown inside "My shop".

const EMPTY_FORM = {
  title: '',
  description: '',
  originalPrice: '',
  discountedPrice: '',
  quantity: '',
  pickupFrom: '',
  pickupTo: '',
};

function MyDeals() {
  const [deals, setDeals] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const loadDeals = async () => {
    try {
      const res = await fetch(`${API_URL}/deals/mine`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await res.json();
      if (res.ok) setDeals(data);
      else setError(data.message);
    } catch (err) {
      setError('Could not reach the server');
    }
  };

  useEffect(() => {
    loadDeals();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const openNewDeal = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setError('');
    setShowForm(true);
  };

  const openEdit = (deal) => {
    setForm({
      title: deal.title,
      description: deal.description,
      originalPrice: deal.originalPrice,
      discountedPrice: deal.discountedPrice,
      quantity: deal.quantity,
      pickupFrom: toTimeInput(deal.pickupFrom),
      pickupTo: toTimeInput(deal.pickupTo),
    });
    setEditingId(deal._id);
    setError('');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const originalPrice = Number(form.originalPrice);
    const discountedPrice = Number(form.discountedPrice);
    const quantity = Number(form.quantity);

    // The same checks the server makes, so the owner sees the problem straight away
    if (discountedPrice >= originalPrice) {
      setError('The discounted price must be lower than the original price');
      return;
    }
    if (quantity < 1) {
      setError('The quantity must be at least 1');
      return;
    }
    if (form.pickupTo <= form.pickupFrom) {
      setError('The pickup window must end after it starts');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/deals${editingId ? `/${editingId}` : ''}`, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          originalPrice,
          discountedPrice,
          quantity,
          pickupFrom: todayAt(form.pickupFrom),
          pickupTo: todayAt(form.pickupTo),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message);
        return;
      }

      setShowForm(false);
      setEditingId(null);
      loadDeals();
    } catch (err) {
      setError('Could not reach the server');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this deal?')) return;

    try {
      const res = await fetch(`${API_URL}/deals/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) {
        setDeals(deals.filter((deal) => deal._id !== id));
      } else {
        const data = await res.json();
        setError(data.message);
      }
    } catch (err) {
      setError('Could not reach the server');
    }
  };

  return (
    <section>
      <h2>My deals</h2>

      {!showForm && <button onClick={openNewDeal}>New deal</button>}

      {showForm && (
        <form onSubmit={handleSubmit} className="card">
          <h3>{editingId ? 'Edit deal' : 'New deal'}</h3>
          <input name="title" placeholder="Title, e.g. Box of 6 croissants" value={form.title} onChange={handleChange} required />
          <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} />
          <input type="number" name="originalPrice" placeholder="Original price (EGP)" min="0" value={form.originalPrice} onChange={handleChange} required />
          <input type="number" name="discountedPrice" placeholder="Discounted price (EGP)" min="0" value={form.discountedPrice} onChange={handleChange} required />
          <input type="number" name="quantity" placeholder="Quantity available" value={form.quantity} onChange={handleChange} required />
          <label>
            Pickup from
            <input type="time" name="pickupFrom" value={form.pickupFrom} onChange={handleChange} required style={{ width: '100%' }} />
          </label>
          <label>
            Pickup to
            <input type="time" name="pickupTo" value={form.pickupTo} onChange={handleChange} required style={{ width: '100%' }} />
          </label>
          {error && <p className="error">{error}</p>}
          <button type="submit">{editingId ? 'Save changes' : 'Post deal'}</button>
          <button type="button" className="secondary" onClick={() => setShowForm(false)}>
            Cancel
          </button>
        </form>
      )}

      {!showForm && error && <p className="error">{error}</p>}

      {deals.length === 0 && <p>No deals yet.</p>}
      {deals.map((deal) => (
        <div className="card" key={deal._id}>
          <h3>
            {deal.title} <span className="badge">-{discountPercent(deal.originalPrice, deal.discountedPrice)}%</span>
          </h3>
          {deal.description && <p>{deal.description}</p>}
          <p>
            <s>{deal.originalPrice} EGP</s> <strong>{deal.discountedPrice} EGP</strong>
          </p>
          <p>{deal.quantityLeft} of {deal.quantity} left</p>
          <p>Pickup {formatTime(deal.pickupFrom)} – {formatTime(deal.pickupTo)}</p>
          <div className="actions">
            <button onClick={() => openEdit(deal)}>Edit</button>
            <button className="secondary" onClick={() => handleDelete(deal._id)}>Delete</button>
          </div>
        </div>
      ))}
    </section>
  );
}

export default MyDeals;
