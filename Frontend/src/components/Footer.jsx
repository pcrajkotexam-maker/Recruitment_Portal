function Footer() {

  return (
    <footer className="footer" id="contact">

      <div className="container">

        <div className="row g-4">

          <div className="col-md-4">

            <h5>Patel Computer</h5>

            <p className="text-muted small">
              Empowering students and freshers to find
              their dream careers.
            </p>

            <p className="text-muted small">
              <i className="fas fa-map-pin me-2"></i>
              Ahmedabad, Gujarat
            </p>

            <p className="text-muted small">
              <i className="fas fa-envelope me-2"></i>
              jobs@patelcomputer.com
            </p>

          </div>

          <div className="col-md-4">

            <h6>Quick Links</h6>

            <ul className="list-unstyled">
              <li><a href="#home">Home</a></li>
              <li><a href="#jobs">Browse Jobs</a></li>
              <li><a href="#categories">Categories</a></li>
            </ul>

          </div>

          <div className="col-md-4">

            <h6>Stay Updated</h6>

            <p className="text-muted small">
              Subscribe to get the latest job alerts.
            </p>

            <input
              type="email"
              className="form-control"
              placeholder="Your email"
            />

          </div>

        </div>

        <hr />

        <p className="text-muted small">
          © 2026 Patel Computer. All rights reserved.
        </p>

      </div>

    </footer>
  );
}

export default Footer;