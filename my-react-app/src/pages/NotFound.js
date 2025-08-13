// src/pages/NotFound.js
import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="not-found-page">
      <div className="not-found-container">
        <div className="not-found-content">
          <div className="error-code gaming-title">404</div>
          <h1 className="error-title">Page Not Found</h1>
          <p className="error-description">
            The page you're looking for doesn't exist or has been moved.
          </p>
          <div className="error-actions">
            <Link to="/" className="btn btn-primary">
              <Home size={18} />
              Go Home
            </Link>
            <button onClick={() => window.history.back()} className="btn btn-secondary">
              <ArrowLeft size={18} />
              Go Back
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .not-found-page {
          min-height: calc(100vh - 80px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 20px;
        }

        .not-found-container {
          text-align: center;
          max-width: 500px;
        }

        .error-code {
          font-size: 8rem;
          font-weight: 900;
          line-height: 1;
          margin-bottom: 16px;
          opacity: 0.8;
        }

        .error-title {
          font-size: 2rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 16px;
        }

        .error-description {
          font-size: 16px;
          color: var(--text-secondary);
          margin-bottom: 32px;
          line-height: 1.6;
        }

        .error-actions {
          display: flex;
          gap: 16px;
          justify-content: center;
          flex-wrap: wrap;
        }

        @media (max-width: 480px) {
          .error-code {
            font-size: 4rem;
          }

          .error-title {
            font-size: 1.5rem;
          }

          .error-actions {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default NotFound;