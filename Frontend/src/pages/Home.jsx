import { useCallback, useEffect, useState } from 'react';
import ApplicationModal from '../components/ApplicationModal';
import UpdateCard from '../components/UpdateCard';
import { request } from '../utils/api';

function Home() {
  const [jobUpdates, setJobUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const closeApplicationModal = useCallback(() => setSelectedJob(null), []);

  useEffect(() => {
    let active = true;

    request('/api/updates')
      .then((updates) => {
        if (active) {
          setJobUpdates(updates);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const latestFirst = [...jobUpdates].sort(
    (first, second) =>
      new Date(second.publishedAt).getTime() -
      new Date(first.publishedAt).getTime()
  );

  return (
    <section className="trending-section" id="home">

      <div className="container">

        <div className="section-title">

          <h2>
            <span className="text-primary-custom">
              Patel Computer
            </span> Requirement Portal
          </h2>

          <p className="text-muted">
            Latest job notifications, results, and call letters
          </p>

        </div>

        <div className="row g-4">
          {loading && <p className="col-12 text-center">Loading job updates…</p>}
          {error && <p className="col-12 text-center text-danger">{error}</p>}
          {!loading && !error && latestFirst.length === 0 && (
            <p className="col-12 text-center">No job updates are available yet.</p>
          )}
          {!loading && !error && latestFirst.map((job) => (
            <UpdateCard
              key={job.id}
              job={job}
              onApply={setSelectedJob}
            />
          ))}

        </div>

      </div>

      <ApplicationModal job={selectedJob} onClose={closeApplicationModal} />
    </section>
  );
}

export default Home;