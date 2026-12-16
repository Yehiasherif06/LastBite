import { useEffect, useState } from 'react';
import { API_URL } from '../api.js';
import TodaysDeals from '../components/TodaysDeals.jsx';

function Home() {
  const [apiStatus, setApiStatus] = useState('checking...');

  useEffect(() => {
    fetch(`${API_URL}/health`)
      .then((res) => res.json())
      .then((data) => setApiStatus(data.status))
      .catch(() => setApiStatus('not reachable'));
  }, []);

  return (
    <>
      <section className="hero">
        <h1 id="project-name">LastBite</h1>
        <p className="tagline">
          Good food, saved before closing time. Reserve leftover deals from shops near you.
        </p>
        <p className="api-status">API status: {apiStatus}</p>
      </section>

      <TodaysDeals />
    </>
  );
}

export default Home;
