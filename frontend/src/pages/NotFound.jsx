import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <section className="hero">
      <h2>Page not found</h2>
      <Link to="/">Back to home</Link>
    </section>
  );
}

export default NotFound;
