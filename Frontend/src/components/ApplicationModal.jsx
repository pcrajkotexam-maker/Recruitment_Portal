import { useEffect, useRef, useState } from 'react';
import { Modal } from 'bootstrap';
import logo from '../assets/patel-computer-logo.jpg';
import { request } from '../utils/api';

const emptyForm = { applicantName: '', email: '', contactNumber: '' };

function ApplicationModal({ job, onClose }) {
  const modalElement = useRef(null);
  const modalInstance = useRef(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const element = modalElement.current;
    const instance = new Modal(element);
    modalInstance.current = instance;
    const handleHidden = () => {
      setForm(emptyForm);
      setError('');
      setSubmitted(false);
      onClose();
    };
    element.addEventListener('hidden.bs.modal', handleHidden);

    return () => {
      element.removeEventListener('hidden.bs.modal', handleHidden);
      instance.dispose();
      modalInstance.current = null;
    };
  }, [onClose]);

  useEffect(() => {
    if (!job) return;
    modalInstance.current?.show();
  }, [job]);

  function updateForm(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submitApplication(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await request('/api/applications', {
        method: 'POST',
        body: JSON.stringify({ ...form, jobId: job.id }),
      });
      setSubmitted(true);
      setForm(emptyForm);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal fade application-modal"
      tabIndex="-1"
      aria-labelledby="applicationModalTitle"
      aria-hidden="true"
      ref={modalElement}
    >
      <div className="modal-dialog modal-dialog-centered application-modal-dialog">
        <div className="modal-content application-modal-content">
          <div className="application-modal-brandbar">
            <div className="application-logo-wrap">
              <img src={logo} alt="Patel Computers" />
            </div>
            <div className="application-brand-copy">
              <span>CAREER PORTAL</span>
              <strong>Take the next step</strong>
            </div>
            <button
              type="button"
              className="application-modal-close"
              data-bs-dismiss="modal"
              aria-label="Close application form"
            >
              <i className="fas fa-times" aria-hidden="true" />
            </button>
          </div>

          <div className="application-modal-heading">
            <span className="application-kicker">
              <i className={`fas ${submitted ? 'fa-check-circle' : 'fa-briefcase'}`} aria-hidden="true" />
              {submitted ? 'APPLICATION RECEIVED' : 'JOB APPLICATION'}
            </span>
            <h2 className="modal-title" id="applicationModalTitle">
              {submitted ? 'Thank you for applying!' : 'Apply for this job'}
            </h2>
            {job && (
              <p className="application-job-title">
                <i className="fas fa-building" aria-hidden="true" />
                <span>{job.title}</span>
              </p>
            )}
          </div>

          {submitted ? (
            <div className="modal-body application-modal-body">
              <div className="application-success" role="status">
                <span className="application-success-icon">
                  <i className="fas fa-check" aria-hidden="true" />
                </span>
                <p>Your application has been submitted successfully.</p>
                <span>We appreciate your interest.</span>
              </div>
            </div>
          ) : (
            <form onSubmit={submitApplication}>
              <div className="modal-body application-modal-body">
                <p className="application-form-intro">Enter your details below to apply for this opportunity.</p>
                <label className="application-field">
                  <span><i className="fas fa-user" aria-hidden="true" />Full Name</span>
                  <div className="application-input-wrap">
                    <i className="fas fa-user" aria-hidden="true" />
                    <input
                      className="form-control"
                      name="applicantName"
                      autoComplete="name"
                      placeholder="Enter your full name"
                      maxLength="120"
                      required
                      value={form.applicantName}
                      onChange={updateForm}
                    />
                  </div>
                </label>
                <label className="application-field">
                  <span><i className="fas fa-envelope" aria-hidden="true" />Email Address</span>
                  <div className="application-input-wrap">
                    <i className="fas fa-envelope" aria-hidden="true" />
                    <input
                      className="form-control"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      maxLength="254"
                      required
                      value={form.email}
                      onChange={updateForm}
                    />
                  </div>
                </label>
                <label className="application-field">
                  <span><i className="fas fa-phone" aria-hidden="true" />Contact Number</span>
                  <div className="application-input-wrap">
                    <i className="fas fa-phone" aria-hidden="true" />
                    <input
                      className="form-control"
                      name="contactNumber"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+91 98765 43210"
                      pattern="\+?[\d\s().-]{7,25}"
                      title="Enter a valid phone number with 7 to 15 digits."
                      maxLength="25"
                      required
                      value={form.contactNumber}
                      onChange={updateForm}
                    />
                  </div>
                </label>
                {error && <p className="mb-0 text-danger" role="alert">{error}</p>}
              </div>
              <div className="modal-footer application-modal-footer">
                <button type="button" className="application-cancel-button" data-bs-dismiss="modal">
                  Cancel
                </button>
                <button type="submit" className="btn-orange application-submit-button" disabled={submitting}>
                  <i className={`fas ${submitting ? 'fa-spinner fa-spin' : 'fa-paper-plane'}`} aria-hidden="true" />
                  {submitting ? 'Submitting…' : 'Submit Application'}
                </button>
              </div>
            </form>
          )}
          {submitted && (
            <div className="modal-footer application-modal-footer application-success-footer">
              <button type="button" className="btn-orange application-submit-button" data-bs-dismiss="modal">
                Done
                <i className="fas fa-arrow-right" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ApplicationModal;
