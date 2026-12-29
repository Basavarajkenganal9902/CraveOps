import React from 'react';
import { Link } from 'react-router-dom';
import { UtensilsCrossed, MapPin, Mail, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="footer-brand">
              <span className="brand-icon-wrap" aria-hidden="true" style={{ background: 'var(--brand-sage)', color: '#232821' }}>
                <UtensilsCrossed size={18} />
              </span>
              <span>CraveOps</span>
            </Link>
            <p className="footer-tagline">
              Thoughtfully curated neighborhood kitchens, seamless table-quality delivery, and
              calm operational software built for modern restaurateurs.
            </p>
          </div>

          <div>
            <h2 className="footer-heading">Discover</h2>
            <ul className="footer-links">
              <li><Link to="/restaurants">All Restaurants</Link></li>
              <li><Link to="/restaurants?cuisine=Mediterranean">Mediterranean</Link></li>
              <li><Link to="/restaurants?cuisine=Japanese">Japanese</Link></li>
              <li><Link to="/restaurants?cuisine=Italian">Wood-Fired Italian</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="footer-heading">Account</h2>
            <ul className="footer-links">
              <li><Link to="/login">Sign in</Link></li>
              <li><Link to="/register">Create Account</Link></li>
              <li><Link to="/orders">Order Tracking</Link></li>
              <li><Link to="/cart">Shopping Cart</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="footer-heading">Contact</h2>
            <ul className="footer-links">
              <li className="meta-item"><MapPin size={14} aria-hidden="true" /> 210 Congress Ave, Austin, TX</li>
              <li className="meta-item"><Phone size={14} aria-hidden="true" /> +1 (512) 555-0148</li>
              <li className="meta-item"><Mail size={14} aria-hidden="true" /> hello@craveops.com</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} CraveOps Culinary Technologies. All rights reserved.</span>
          <span>Built with React, Spring Boot &amp; MySQL 8</span>
        </div>
      </div>
    </footer>
  );
}
