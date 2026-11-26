import { useEffect, useState } from 'react';
import { request } from '../utils/api';

function AdminApplications() {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [jobId, setJobId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    request('/api/admin/applications/jobs')
      .then(setJobs)
      .catch((requestError) => setError(requestError.message));
  }, []);

  useEffect(() => {
    let active = true;
    const query = jobId ? `?jobId=${encodeURIComponent(jobId)}` : '';

    request(`/api/admin/applications${query}`)
      .then((records) => {
        if (active) setApplications(records);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [jobId]);

  function changeJobFilter(event) {
    setLoading(true);
    setError('');
    setJobId(event.target.value);
  }

  return (
    <section className="admin-applications admin-panel" id="applications">
      <div className="admin-updates-heading">
        <div>
          <h2>Job applications</h2>
          <p>Review applicants and filter submissions by job.</p>
        </div>
        <label className="application-filter">
          Filter by job
          <select className="form-select" value={jobId} onChange={changeJobFilter}>
            <option value="">All jobs</option>
            {jobs.map((job) => <option key={job.id} value={job.id}>{job.title}</option>)}
          </select>
        </label>
      </div>

      {error && <p className="admin-message admin-error" role="alert">{error}</p>}
      {loading ? (
        <p>Loading applications…</p>
      ) : applications.length === 0 ? (
        <p>No applications found for this filter.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped table-hover align-middle mb-0">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Email</th>
                <th scope="col">Contact Number</th>
                <th scope="col">Job Title</th>
                <th scope="col">Application Date</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((application) => (
                <tr key={application.id}>
                  <td>{application.applicantName}</td>
                  <td><a href={`mailto:${application.email}`}>{application.email}</a></td>
                  <td><a href={`tel:${application.contactNumber}`}>{application.contactNumber}</a></td>
                  <td>{application.jobTitle}</td>
                  <td>{new Date(application.appliedAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default AdminApplications;
