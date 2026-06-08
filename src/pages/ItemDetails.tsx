import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Calendar, Shield, Star, MapPin, User, MessageSquare } from 'lucide-react';

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  author_id: string;
  created_at: string;
}

interface ItemDetailsData {
  id: string;
  owner_id: string;
  title: string;
  description: string | null;
  daily_price: number;
  security_deposit: number;
  location_lat: number;
  location_lng: number;
  location_text: string | null;
  images: { url: string } | null;
}

export const ItemDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [item, setItem] = useState<ItemDetailsData | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Booking states
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [notes, setNotes] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      if (!id) return;
      setLoading(true);
      setError(null);
      try {
        const itemData = await api.items.get(id);
        setItem(itemData);
        
        const reviewsData = await api.reviews.listForItem(id);
        setReviews(reviewsData.reviews || []);
      } catch (err: any) {
        setError(err.message || 'Failed to load item details.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  const calculateNights = () => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diff = end.getTime() - start.getTime();
    return Math.max(1, Math.ceil(diff / (1000 * 3600 * 24)));
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/auth');
      return;
    }
    if (!item) return;

    setBookingLoading(true);
    setError(null);

    try {
      await api.bookings.create({
        item_id: item.id,
        start_date: startDate,
        end_date: endDate,
        notes: notes || undefined,
      });
      setBookingSuccess(true);
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Failed to create booking.');
    } finally {
      setBookingLoading(false);
    }
  };

  const startChat = () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    if (!item) return;
    // Redirect to chat page with query parameters to start conversation
    navigate(`/chat?other_user_id=${item.owner_id}`);
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '100px' }}>Loading listing details...</div>;
  }

  if (error && !item) {
    return (
      <div style={{ maxWidth: '600px', margin: '40px auto', padding: '20px' }}>
        <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '20px', borderRadius: '12px', color: 'var(--danger-color)', textAlign: 'center' }}>
          {error}
        </div>
      </div>
    );
  }

  if (!item) {
    return <div style={{ textAlign: 'center', padding: '100px' }}>Item not found.</div>;
  }

  const dailyPrice = Number(item.daily_price);
  const securityDeposit = Number(item.security_deposit);
  const nights = calculateNights();
  const totalPrice = dailyPrice * (nights || 1);
  const isOwner = user?.id === item.owner_id;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px 80px 20px' }} className="animate-fade-in">
      {/* Top Breadcrumb & Quick Action */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <button onClick={() => navigate(-1)} className="btn-outline" style={{ padding: '8px 16px', fontSize: '13px' }}>
          ← Back to directory
        </button>

        {!isOwner && (
          <button onClick={startChat} className="btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
            <MessageSquare size={16} />
            Chat with Owner
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '30px' }}>
        {/* Left Column - Details */}
        <div style={{ flex: '2', minWidth: '320px' }}>
          <div className="glass" style={{ padding: '32px', marginBottom: '30px' }}>
            <h1 style={{ fontSize: '32px', marginBottom: '16px' }}>{item.title}</h1>
            
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--text-muted)' }}>
                <MapPin size={18} style={{ color: 'var(--secondary-color)' }} />
                <span>{item.location_text || 'San Francisco, CA'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--text-muted)' }}>
                <User size={18} style={{ color: 'var(--primary-color)' }} />
                <span>Owner ID: {item.owner_id.slice(0, 8)}...</span>
              </div>
            </div>

            {item.images?.url ? (
              <div style={{
                height: '360px',
                borderRadius: '16px',
                border: '2px solid var(--border-color)',
                overflow: 'hidden',
                position: 'relative',
                marginBottom: '30px',
                boxShadow: 'var(--box-shadow-chunky)'
              }}>
                <img 
                  src={item.images.url} 
                  alt={item.title} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div style={{
                  position: 'absolute',
                  bottom: '16px',
                  left: '16px',
                  background: 'rgba(26, 37, 47, 0.9)',
                  padding: '8px 14px',
                  borderRadius: '10px',
                  color: 'white',
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  backdropFilter: 'blur(4px)',
                  border: '1px solid rgba(255,255,255,0.1)'
                }}>
                  <MapPin size={14} style={{ color: 'var(--primary-color)' }} />
                  <span>Verified Coordinates: {item.location_lat}, {item.location_lng}</span>
                </div>
              </div>
            ) : (
              <div style={{
                height: '300px',
                background: 'linear-gradient(135deg, rgba(255, 111, 97, 0.05), rgba(42, 157, 143, 0.05))',
                borderRadius: '16px',
                border: '2px solid var(--border-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '30px',
                color: 'var(--text-muted)'
              }}>
                {/* Simulated Map Radar UI */}
                <div style={{ textAlign: 'center' }}>
                  <MapPin size={48} className="pulse-glow" style={{ color: 'var(--primary-color)', margin: '0 auto 16px auto', borderRadius: '50%' }} />
                  <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-main)' }}>Coordinates: {item.location_lat}, {item.location_lng}</div>
                  <div style={{ fontSize: '12px', marginTop: '4px' }}>Marketplace radius lock verified</div>
                </div>
              </div>
            )}

            <h3 style={{ fontSize: '18px', marginBottom: '12px' }}>Description</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '15px', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
              {item.description || 'No description provided for this listing.'}
            </p>
          </div>

          {/* Reviews section */}
          <div className="glass" style={{ padding: '32px' }}>
            <h2 style={{ fontSize: '20px', marginBottom: '24px' }}>Reviews & Ratings</h2>
            {reviews.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>No reviews have been posted for this item yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {reviews.map((review) => (
                  <div key={review.id} style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-color)' }}>
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={14} fill={i < review.rating ? 'currentColor' : 'none'} />
                        ))}
                      </div>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {new Date(review.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p style={{ fontSize: '14px', color: 'var(--text-main)' }}>{review.comment || 'No comment left.'}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Booking Form */}
        <div style={{ flex: '1', minWidth: '300px' }}>
          <div className="glass" style={{ padding: '32px', position: 'sticky', top: '100px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '24px' }}>
              <div>
                <span style={{ fontSize: '28px', fontWeight: '800' }}>₹{dailyPrice}</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}> / day</span>
              </div>
            </div>

            {error && (
              <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '12px', borderRadius: '8px', color: 'var(--danger-color)', fontSize: '13px', marginBottom: '20px' }}>
                {error}
              </div>
            )}

            {bookingSuccess && (
              <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '12px', borderRadius: '8px', color: 'var(--success-color)', fontSize: '13px', marginBottom: '20px', textAlign: 'center' }}>
                Booking request sent successfully! Redirecting...
              </div>
            )}

            {isOwner ? (
              <div style={{ background: 'rgba(245, 158, 11, 0.15)', border: '1px solid rgba(245, 158, 11, 0.3)', padding: '16px', borderRadius: '10px', color: 'var(--accent-color)', fontSize: '14px', lineHeight: '1.5', textAlign: 'center' }}>
                You are the owner of this listing. You can manage bookings on your dashboard.
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)' }}>START DATE</label>
                    <input 
                      type="date" 
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      style={{ width: '100%' }}
                      required
                    />
                  </div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)' }}>END DATE</label>
                    <input 
                      type="date" 
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      style={{ width: '100%' }}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)' }}>NOTES TO OWNER (OPTIONAL)</label>
                  <textarea 
                    placeholder="E.g., I'll pick it up around 10 AM."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    style={{ width: '100%', height: '80px', resize: 'none' }}
                  />
                </div>

                {/* Price Breakdown */}
                {startDate && endDate && (
                  <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px', marginTop: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>₹{dailyPrice} × {nights} nights</span>
                      <span>₹{totalPrice.toFixed(2)}</span>
                    </div>

                    {securityDeposit > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent-color)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Shield size={14} /> Security Deposit (Held in Escrow)
                        </span>
                        <span>₹{securityDeposit.toFixed(2)}</span>
                      </div>
                    )}

                    <div style={{ height: '1px', background: 'var(--border-color)', margin: '4px 0' }}></div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', fontSize: '15px' }}>
                      <span>Total Price</span>
                      <span>₹{totalPrice.toFixed(2)}</span>
                    </div>
                  </div>
                )}

                <button 
                  type="submit" 
                  disabled={bookingLoading || bookingSuccess} 
                  className="btn-primary" 
                  style={{ width: '100%', padding: '12px', fontSize: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  <Calendar size={18} />
                  {bookingLoading ? 'Requesting...' : 'Request Booking'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
