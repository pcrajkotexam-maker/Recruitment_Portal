import { useState } from 'react';

function UpdateCard({ job, adminPreview = false, onApply }) {

  const [showMore, setShowMore] = useState(false);
  const publishedDate = job.publishedAt
    ? new Date(job.publishedAt)
    : null;
  const hasPublishedDate =
    publishedDate && !Number.isNaN(publishedDate.getTime());

  return (
    <div className={adminPreview ? 'admin-update-card' : 'col-12 col-sm-6 col-xl-4'}>

      <div className="update-card">

        <div className={`card-header-custom ${job.color}`}>

          <span className="card-category">{job.category}</span>

          {job.action?.trim().toLowerCase() === 'apply' && onApply ? (
            <button
              type="button"
              className="action-link border-0 application-trigger"
              onClick={() => onApply(job)}
            >
              Apply Now
            </button>
          ) : (
            <a
              href={job.link}
              className="action-link"
              target={job.link?.startsWith('http') ? '_blank' : undefined}
              rel={job.link?.startsWith('http') ? 'noreferrer' : undefined}
            >
              {job.action}
            </a>
          )}

        </div>

        <div className="card-body-custom">

          <h3 className="card-text">
            {job.title}
          </h3>

          {hasPublishedDate && (
            <time className="update-card-date" dateTime={job.publishedAt}>
              <i className="far fa-calendar" aria-hidden="true" />
              {publishedDate.toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </time>
          )}

        </div>

        <div className="card-footer-custom">

          <button
            className="read-more-btn"
            type="button"
            onClick={() => setShowMore((current) => !current)}
            aria-expanded={showMore}
          >
            {showMore ? 'Read Less' : 'Read More'}

            <i className={`fas ${showMore ? 'fa-chevron-up' : 'fa-chevron-down'}`}></i>

          </button>

        </div>

        {showMore && (
          <div className="card-details">
            <p>{job.details || 'No additional details available.'}</p>
          </div>
        )}

      </div>

    </div>
  );
}

export default UpdateCard;