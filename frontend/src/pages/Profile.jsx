import { useEffect, useState } from 'react';
import { API_URL } from '../api.js';
import { getToken } from '../auth.js';

function Profile() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.message) {
          setError(data.message);
        } else {
          setUser(data);
        }
      })
      .catch(() => setError('Could not reach the server'));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!user) return <p>Loading...</p>;

  return (
    <section className="card">
      <h2>My account</h2>
      <p><strong>Name:</strong> {user.name}</p>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Account type:</strong> {user.role === 'owner' ? 'Shop owner' : 'Customer'}</p>
    </section>
  );
}

export default Profile;