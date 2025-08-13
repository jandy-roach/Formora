// src/pages/Home.js
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { BarChart3, Users, Shield, Zap, Trophy, Clock, Eye, Lock } from 'lucide-react';

const Home = () => {
  const { currentUser } = useAuth();

  const features = [
    {
      icon: <BarChart3 size={32} />,
      title: 'Real-time Analytics',
      description: 'Watch results update live with beautiful charts and AI-powered insights'
    },
    {
      icon: <Users size={32} />,
      title: 'Advanced Voting Control',
      description: 'Set voting permissions, enable re-votes, and control who can see results'
    },
    {
      icon: <Shield size={32} />,
      title: 'Enterprise Security',
      description: 'Secure authentication, spam protection, and privacy-first design'
    },
    {
      icon: <Zap size={32} />,
      title: 'AI-Powered Features',
      description: 'Smart form suggestions, response validation, and automated insights'
    },
    {
      icon: <Trophy size={32} />,
      title: 'Gaming Experience',
      description: 'Winner announcements, countdown timers, and engaging animations'
    },
    {
      icon: <Clock size={32} />,
      title: 'Time Controls',
      description: 'Set deadlines, countdown timers, and scheduled result reveals'
    }
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-container">
          <div className="hero-content">
            <h1 className="hero-title gaming-title">
              The Future of
              <span className="hero-gradient"> Polls & Forms</span>
            </h1>
            <p className="hero-description">
              Create stunning polls and forms with AI assistance, real-time analytics, 
              and gaming-inspired experiences. More secure, more interactive, more powerful 
              than anything you've used before.
            </p>
            <div className="hero-actions">
              {currentUser ? (
                <>
                  <Link to="/dashboard" className="btn btn-primary btn-large">
                    Go to Dashboard
                  </Link>
                  <Link to="/create-poll" className="btn btn-secondary btn-large">
                    Create Poll
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/signup" className="btn btn-primary btn-large">
                    Get Started Free
                  </Link>
                  <Link to="/login" className="btn btn-secondary btn-large">
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
          <div className="hero-visual">
            <div className="floating-card card-1">
              <BarChart3 size={24} />
              <span>Live Results</span>
            </div>
            <div className="floating-card card-2">
              <Eye size={24} />
              <span>Privacy Control</span>
            </div>
            <div className="floating-card card-3">
              <Lock size={24} />
              <span>Secure Voting</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Powerful Features</h2>
            <p className="section-description">
              Everything you need to create engaging polls and forms
            </p>
          </div>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card card fade-in">
                <div className="feature-icon">
                  {feature.icon}
                </div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <div className="container">
          <div className="cta-content">
            <h2 className="cta-title gaming-title">Ready to Create?</h2>
            <p className="cta-description">
              Join thousands of users creating amazing polls and forms
            </p>
            {!currentUser && (
              <Link to="/signup" className="btn btn-primary btn-large">
                Start Building Now
              </Link>
            )}
          </div>
        </div>
      </section>

      <style jsx>{`
        .home-page {
          min-height: calc(100vh - 80px);
        }

        .hero {
          padding: 80px 20px;
          background: radial-gradient(circle at center, rgba(99, 102, 241, 0.1) 0%, transparent 70%);
        }

        .hero-container {
          max-width: 1200px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 60px;
          align-items: center;
        }

        .hero-title {
          font-size: 4rem;
          line-height: 1.1;
          margin-bottom: 24px;
        }

        .hero-gradient {
          background: linear-gradient(45deg, #6366f1, #8b5cf6, #ec4899);
          background-size: 200% 200%;
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: gradient-animation 3s ease infinite;
        }

        .hero-description {
          font-size: 1.2rem;
          color: var(--text-secondary);
          margin-bottom: 32px;
          line-height: 1.6;
        }

        .hero-actions {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
        }

        .btn-large {
          padding: 16px 32px;
          font-size: 16px;
        }

        .hero-visual {
          position: relative;
          height: 400px;
        }

        .floating-card {
          position: absolute;
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 16px 20px;
          display: flex;
          align-items: center;
          gap: 12px;
          color: var(--text-primary);
          font-weight: 500;
          animation: float 6s ease-in-out infinite;
          box-shadow: var(--glow);
        }

        .card-1 {
          top: 20%;
          right: 20%;
          animation-delay: 0s;
        }

        .card-2 {
          top: 60%;
          right: 40%;
          animation-delay: 2s;
        }

        .card-3 {
          top: 40%;
          right: 10%;
          animation-delay: 4s;
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }

        .features {
          padding: 80px 20px;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .section-header {
          text-align: center;
          margin-bottom: 60px;
        }

        .section-title {
          font-size: 2.5rem;
          font-weight: 900;
          margin-bottom: 16px;
          background: linear-gradient(45deg, var(--text-primary), var(--text-secondary));
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .section-description {
          font-size: 1.1rem;
          color: var(--text-secondary);
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
          gap: 32px;
        }

        .feature-card {
          text-align: center;
          padding: 32px 24px;
        }

        .feature-icon {
          color: var(--accent-primary);
          margin-bottom: 20px;
          display: flex;
          justify-content: center;
        }

        .feature-title {
          font-size: 1.25rem;
          font-weight: 700;
          margin-bottom: 12px;
          color: var(--text-primary);
        }

        .feature-description {
          color: var(--text-secondary);
          line-height: 1.6;
        }

        .cta {
          padding: 80px 20px;
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(139, 92, 246, 0.1));
        }

        .cta-content {
          text-align: center;
          max-width: 600px;
          margin: 0 auto;
        }

        .cta-title {
          font-size: 2.5rem;
          margin-bottom: 16px;
        }

        .cta-description {
          font-size: 1.1rem;
          color: var(--text-secondary);
          margin-bottom: 32px;
        }

        @media (max-width: 768px) {
          .hero-container {
            grid-template-columns: 1fr;
            gap: 40px;
            text-align: center;
          }

          .hero-title {
            font-size: 2.5rem;
          }

          .hero-visual {
            height: 300px;
          }

          .features-grid {
            grid-template-columns: 1fr;
          }

          .hero-actions {
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
};

export default Home;