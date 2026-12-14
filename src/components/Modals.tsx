import React, { useEffect, useState } from 'react';
import { X, CheckCircle2, ArrowRight } from 'lucide-react';

interface LightboxModalProps {
  image: { src: string; title: string; subtitle: string } | null;
  onClose: () => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({ image, onClose }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (image) {
      window.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [image, onClose]);

  if (!image) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={image.title}
    >
      <button
        className="modal-close-btn lightbox-close-btn"
        onClick={onClose}
        aria-label="Close preview"
      >
        <X size={20} />
      </button>
      <img
        src={image.src}
        alt={image.title}
        className="lightbox-only-img"
        onLoad={(e) => {
          const img = e.currentTarget;
          if (img.naturalWidth > 0 && img.naturalHeight > 0) {
            img.style.setProperty('--img-ratio', String(img.naturalWidth / img.naturalHeight));
          }
        }}
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
};

interface DemoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DemoModal: React.FC<DemoModalProps> = ({ isOpen, onClose }) => {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: '',
    hospital: '',
    email: '',
    phone: '',
    beds: '50-150 Beds',
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={resetAndClose} role="dialog" aria-modal="true">
      <div className="demo-modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn float-close" onClick={resetAndClose} aria-label="Close modal">
          <X size={20} />
        </button>

        {!submitted ? (
          <>
            <h3 className="demo-modal-title" style={{ marginBottom: 18 }}>
              Experience NexaCare 360 AI Live
            </h3>

            <form className="demo-form" onSubmit={handleSubmit}>
              <div className="form-row">
                <label>
                  Your Name
                  <input
                    type="text"
                    required
                    placeholder="Dr. Ananya Sharma"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </label>
                <label>
                  Hospital / Clinic Name
                  <input
                    type="text"
                    required
                    placeholder="City Multispecialty Hospital"
                    value={form.hospital}
                    onChange={(e) => setForm({ ...form, hospital: e.target.value })}
                  />
                </label>
              </div>
              <div className="form-row">
                <label>
                  Work Email
                  <input
                    type="email"
                    required
                    placeholder="admin@hospital.org"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </label>
                <label>
                  Contact Number
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </label>
              </div>
              <label>
                Facility Capacity
                <select
                  value={form.beds}
                  onChange={(e) => setForm({ ...form, beds: e.target.value })}
                >
                  <option>Clinic / OPD Center</option>
                  <option>10-50 Beds</option>
                  <option>50-150 Beds</option>
                  <option>150-500+ Beds</option>
                </select>
              </label>

              <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: 8 }}>
                Request Live Demo <ArrowRight size={18} />
              </button>
            </form>
          </>
        ) : (
          <div className="demo-success">
            <div className="success-icon-ring">
              <CheckCircle2 size={44} color="#10b981" />
            </div>
            <h3>Demo Request Confirmed!</h3>
            <p>
              Thank you, <strong>{form.name}</strong>. Our healthcare solution specialist will reach out
              to <strong>{form.email}</strong> ({form.phone}) with a personalized walkthrough for{' '}
              <strong>{form.hospital}</strong>.
            </p>
            <div className="demo-success-actions">
              <a
                href="https://nexacare360hms.netlify.app/login"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                Open Live Web App Now <ArrowRight size={16} />
              </a>
              <button className="btn-secondary" onClick={resetAndClose}>
                Back to Website
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
