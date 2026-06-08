import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Shield, Trash2, Plus, Star, PenTool } from 'lucide-react';

interface Booking {
  id: string;
  item_id: string;
  renter_id: string;
  owner_id: string;
  start_date: string;
  end_date: string;
  total_price: number;
  status: 'REQUESTED' | 'APPROVED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  notes: string | null;
}

interface Item {
  id: string;
  title: string;
  daily_price: number;
  security_deposit: number;
  location_text: string | null;
  is_active: boolean;
}

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'renter' | 'owner' | 'add-item'>('renter');
  
  // Bookings list
  const [renterBookings, setRenterBookings] = useState<Booking[]>([]);
  const [ownerBookings, setOwnerBookings] = useState<Booking[]>([]);
  const [myItems, setMyItems] = useState<Item[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [ownersMap, setOwnersMap] = useState<Record<string, { name: string; avatar?: string }>>({});
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // New Item Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dailyPrice, setDailyPrice] = useState('15.00');
  const [securityDeposit, setSecurityDeposit] = useState('50.00');
  const [locationText, setLocationText] = useState('');
  const [availableFrom, setAvailableFrom] = useState('');
  const [availableUntil, setAvailableUntil] = useState('');

  // Review Form state
  const [reviewBookingId, setReviewBookingId] = useState<string | null>(null);
  const [reviewItemId, setReviewItemId] = useState('');
  const [reviewTargetUserId, setReviewTargetUserId] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const loadDashboardData = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      // Load renter bookings
      const renterData = await api.bookings.listAsRenter();
      setRenterBookings(renterData.bookings || []);

      // Load owners for renter bookings
      const ownerIds = Array.from(new Set((renterData.bookings || []).map((b: any) => b.owner_id)));
      const owners = await Promise.all(ownerIds.map((id) => api.users.get(id as string)));
      const ownersObj: Record<string, { name: string; avatar?: string }> = {};
      owners.forEach((o: any) => {
        ownersObj[o.id] = { name: o.name, avatar: o.avatar };
      });
      setOwnersMap(ownersObj);

      if (user.role === 'OWNER' || user.role === 'ADMIN') {
        // Load owner listings
        const itemsData = await api.items.list({ owner_id: user.id });
        setMyItems(itemsData.items || []);

        // Load owner bookings received
        const ownerData = await api.bookings.listAsOwner();
        setOwnerBookings(ownerData.bookings || []);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    loadDashboardData();
  }, [user]);

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    try {
      await api.items.create({
        title,
        description: description || null,
        daily_price: parseFloat(dailyPrice),
        security_deposit: parseFloat(securityDeposit),
        location_lat: 37.7749, // default coordinate
        location_lng: -122.4194,
        location_text: locationText || null,
        available_from: availableFrom || null,
        available_until: availableUntil || null,
      });

      // Validate dates (client‑side)
      if (availableFrom && availableUntil && new Date(availableFrom) > new Date(availableUntil)) {
        setError('Available From date must be before Available Until date');
        return;
      }

      setSuccessMsg('Listing created successfully!');
      // Reset form
      setTitle('');
      setDescription('');
      setDailyPrice('15.00');
      setSecurityDeposit('50.00');
      setLocationText('');
      setAvailableFrom('');
      setAvailableUntil('');
      
      // Reload listings
      await loadDashboardData();
      setActiveTab('owner');
    } catch (err: any) {
      setError(err.message || 'Failed to create item listing.');
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    try {
      await api.items.delete(itemId);
      setSuccessMsg('Listing deleted successfully!');
      await loadDashboardData();
    } catch (err: any) {
      setError(err.message || 'Failed to delete listing.');
    }
  };

  const handleUpdateBookingStatus = async (bookingId: string, newStatus: string) => {
    try {
      await api.bookings.updateStatus(bookingId, newStatus);
      setSuccessMsg(`Booking status updated to ${newStatus}!`);
      await loadDashboardData();
    } catch (err: any) {
      setError(err.message || 'Failed to update booking status.');
    }
  };

  const handleCreateReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBookingId) return;
    setError(null);
    setSuccessMsg(null);

    try {
      await api.reviews.create({
        booking_id: reviewBookingId,
        item_id: reviewItemId,
        target_user_id: reviewTargetUserId,
        rating: reviewRating,
        comment: reviewComment || undefined,
      });

      setSuccessMsg('Review submitted successfully!');
      setReviewBookingId(null);
      setReviewComment('');
      setReviewRating(5);
    } catch (err: any) {
      setError(err.message || 'Failed to submit review.');
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px 80px 20px' }} className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <div>
          <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>User Dashboard</h1>
          <p style={{ color: 'var(--text-muted)' }}>Manage your rental bookings, escrow transactions, and listings.</p>
        </div>
      </div>

      {successMsg && (
        <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '16px', borderRadius: '10px', color: 'var(--success-color)', fontSize: '14px', marginBottom: '30px' }}>
          {successMsg}
        </div>
      )}

      {error && (
        <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '16px', borderRadius: '10px', color: 'var(--danger-color)', fontSize: '14px', marginBottom: '30px' }}>
          {error}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px', marginBottom: '32px' }}>
        <button 
          onClick={() => setActiveTab('renter')}
          className="glass"
          style={{
            padding: '12px 24px',
            borderRadius: '10px',
            fontWeight: '600',
            fontSize: '14px',
            color: activeTab === 'renter' ? 'white' : 'var(--text-muted)',
            border: activeTab === 'renter' ? '2px solid var(--primary-color)' : '1px solid var(--border-color)',
            background: activeTab === 'renter' ? 'rgba(99,102,241,0.05)' : 'var(--bg-card)'
          }}
        >
          My Rentals (Renter)
        </button>

        {(user?.role === 'OWNER' || user?.role === 'ADMIN') && (
          <>
            <button 
              onClick={() => setActiveTab('owner')}
              className="glass"
              style={{
                padding: '12px 24px',
                borderRadius: '10px',
                fontWeight: '600',
                fontSize: '14px',
                color: activeTab === 'owner' ? 'white' : 'var(--text-muted)',
                border: activeTab === 'owner' ? '2px solid var(--secondary-color)' : '1px solid var(--border-color)',
                background: activeTab === 'owner' ? 'rgba(168,85,247,0.05)' : 'var(--bg-card)'
              }}
            >
              My Listings & Requests (Owner)
            </button>

            <button 
              onClick={() => setActiveTab('add-item')}
              className="glass"
              style={{
                padding: '12px 24px',
                borderRadius: '10px',
                fontWeight: '600',
                fontSize: '14px',
                color: activeTab === 'add-item' ? 'white' : 'var(--text-muted)',
                border: activeTab === 'add-item' ? '2px solid var(--success-color)' : '1px solid var(--border-color)',
                background: activeTab === 'add-item' ? 'rgba(16,185,129,0.05)' : 'var(--bg-card)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Plus size={16} />
              Add Listing
            </button>
          </>
        )}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px' }}>Loading dashboard assets...</div>
      ) : (
        <>
          {/* TAB 1: RENTER PERSPECTIVE */}
          {activeTab === 'renter' && (
            <div className="glass animate-fade-in" style={{ padding: '32px' }}>
              <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>My Rental Bookings</h2>
              {renterBookings.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>You haven't requested any rentals yet.</p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                        <th style={{ padding: '12px' }}>Listing Item</th>
                        <th style={{ padding: '12px' }}>Rental Period</th>
                        <th style={{ padding: '12px' }}>Total Price</th>
                        <th style={{ padding: '12px' }}>Booking Status</th>
                        <th style={{ padding: '12px' }}>Escrow Bond</th>
                        <th style={{ padding: '12px' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {renterBookings.map((booking) => (
                        <tr key={booking.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                          <td style={{ padding: '16px 12px', fontWeight: '600' }}>Item ID: {booking.item_id.slice(0, 8)}...</td>
                          <td style={{ padding: '16px 12px' }}>{booking.start_date} to {booking.end_date}</td>
                          <td style={{ padding: '16px 12px', fontWeight: '700' }}>₹{booking.total_price}</td>
                          <td style={{ padding: '16px 12px' }}>
                            <span className={`badge badge-${booking.status.toLowerCase()}`}>{booking.status}</span>
                          </td>
                          <td style={{ padding: '16px 12px', color: 'var(--accent-color)' }}>
                            <Shield size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                            Escrow Bond Active
                          </td>
                          <td style={{ padding: '16px 12px' }}>
                            {booking.owner_id && ownersMap[booking.owner_id] && (
                              <span>{ownersMap[booking.owner_id].name}</span>
                            )}
                          </td>
                          <td style={{ padding: '16px 12px' }}>
                            {/* Placeholder for product image */}
                            <img src="/placeholder.png" alt="Product" style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                          </td>
                          <td style={{ padding: '16px 12px' }}>
                            {booking.status === 'COMPLETED' && (
                              <button 
                                onClick={() => {
                                  setReviewBookingId(booking.id);
                                  setReviewItemId(booking.item_id);
                                  setReviewTargetUserId(booking.owner_id);
                                }}
                                className="btn-outline" 
                                style={{ padding: '6px 12px', fontSize: '12px', borderColor: 'var(--accent-color)', color: 'var(--accent-color)', display: 'flex', alignItems: 'center', gap: '4px' }}
                              >
                                <PenTool size={13} /> Review Owner
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: OWNER PERSPECTIVE */}
          {activeTab === 'owner' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }} className="animate-fade-in">
              {/* Listings table */}
              <div className="glass" style={{ padding: '32px' }}>
                <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>My Active Listings</h2>
                {myItems.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>You haven't listed any items for rent.</p>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                    {myItems.map((item) => (
                      <div key={item.id} className="glass" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px', background: 'rgba(255,255,255,0.02)' }}>
                        <h3 style={{ fontSize: '16px' }}>{item.title}</h3>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-muted)' }}>
                          <span>Price: ₹{item.daily_price}/day</span>
                          <span>Deposit: ₹{item.security_deposit}</span>
                        </div>
                        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '12px', color: 'var(--success-color)' }}>● Active</span>
                          <button onClick={() => handleDeleteItem(item.id)} style={{ color: 'var(--danger-color)', background: 'transparent' }}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Bookings received table */}
              <div className="glass" style={{ padding: '32px' }}>
                <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>Rental Booking Requests (Received)</h2>
                {ownerBookings.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>No booking requests received yet.</p>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                          <th style={{ padding: '12px' }}>Renter ID</th>
                          <th style={{ padding: '12px' }}>Item ID</th>
                          <th style={{ padding: '12px' }}>Rental Period</th>
                          <th style={{ padding: '12px' }}>Total Price</th>
                          <th style={{ padding: '12px' }}>Status</th>
                          <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ownerBookings.map((booking) => (
                          <tr key={booking.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                            <td style={{ padding: '16px 12px' }}>{booking.renter_id.slice(0, 8)}...</td>
                            <td style={{ padding: '16px 12px', fontWeight: '600' }}>Item ID: {booking.item_id.slice(0, 8)}...</td>
                            <td style={{ padding: '16px 12px' }}>{booking.start_date} to {booking.end_date}</td>
                            <td style={{ padding: '16px 12px', fontWeight: '700' }}>₹{booking.total_price}</td>
                            <td style={{ padding: '16px 12px' }}>
                              <span className={`badge badge-${booking.status.toLowerCase()}`}>{booking.status}</span>
                            </td>
                            <td style={{ padding: '16px 12px', textAlign: 'right', display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                              {booking.status === 'REQUESTED' && (
                                <>
                                  <button onClick={() => handleUpdateBookingStatus(booking.id, 'APPROVED')} className="btn-primary" style={{ padding: '6px 10px', fontSize: '12px', background: 'var(--success-color)', boxShadow: 'none' }}>
                                    Approve
                                  </button>
                                  <button onClick={() => handleUpdateBookingStatus(booking.id, 'CANCELLED')} className="btn-outline" style={{ padding: '6px 10px', fontSize: '12px', color: 'var(--danger-color)', borderColor: 'var(--danger-color)' }}>
                                    Decline
                                  </button>
                                </>
                              )}
                              
                              {booking.status === 'APPROVED' && (
                                <button onClick={() => handleUpdateBookingStatus(booking.id, 'ACTIVE')} className="btn-primary" style={{ padding: '6px 10px', fontSize: '12px', background: 'var(--primary-color)', boxShadow: 'none' }}>
                                  Hand over (Activate)
                                </button>
                              )}

                              {booking.status === 'ACTIVE' && (
                                <button onClick={() => handleUpdateBookingStatus(booking.id, 'COMPLETED')} className="btn-primary" style={{ padding: '6px 10px', fontSize: '12px', background: 'var(--secondary-color)', boxShadow: 'none' }}>
                                  Return back (Complete)
                                </button>
                              )}

                              {booking.status === 'COMPLETED' && (
                                <button 
                                  onClick={() => {
                                    setReviewBookingId(booking.id);
                                    setReviewItemId(booking.item_id);
                                    setReviewTargetUserId(booking.renter_id);
                                  }}
                                  className="btn-outline" 
                                  style={{ padding: '6px 10px', fontSize: '12px', borderColor: 'var(--accent-color)', color: 'var(--accent-color)' }}
                                >
                                  Review Renter
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: ADD ITEM */}
          {activeTab === 'add-item' && (
            <div className="glass animate-fade-in" style={{ padding: '32px', maxWidth: '750px', margin: '0 auto' }}>
              <h2 style={{ fontSize: '20px', marginBottom: '24px' }}>Create New Rental Listing</h2>
              <form onSubmit={handleCreateItem} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>ITEM TITLE</label>
                  <input 
                    type="text" 
                    placeholder="E.g., GoPro Hero 11 Creator Edition"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>DESCRIPTION</label>
                  <textarea 
                    placeholder="Provide details about specs, condition, rules, inclusions..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    style={{ height: '120px', resize: 'none' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>DAILY RENTAL PRICE (₹)</label>
                    <input 
                      type="number" 
                      step="0.01"
                      value={dailyPrice}
                      onChange={(e) => setDailyPrice(e.target.value)}
                      required
                    />
                  </div>

                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>SECURITY DEPOSIT (₹)</label>
                    <input 
                      type="number" 
                      step="0.01"
                      value={securityDeposit}
                      onChange={(e) => setSecurityDeposit(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>PICKUP LOCATION / NEIGHBORHOOD</label>
                  <input 
                    type="text" 
                    placeholder="E.g. Mission District, San Francisco"
                    value={locationText}
                    onChange={(e) => setLocationText(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>AVAILABLE FROM</label>
                    <input 
                      type="date" 
                      value={availableFrom}
                      onChange={(e) => setAvailableFrom(e.target.value)}
                    />
                  </div>

                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>AVAILABLE UNTIL</label>
                    <input 
                      type="date" 
                      value={availableUntil}
                      onChange={(e) => setAvailableUntil(e.target.value)}
                    />
                  </div>
                </div>

                <button type="submit" className="btn-primary" style={{ padding: '12px', fontSize: '15px', marginTop: '10px' }}>
                  Create Listing
                </button>
              </form>
            </div>
          )}
        </>
      )}

      {/* Review Modal Overlay */}
      {reviewBookingId && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(5px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2000
        }}>
          <div className="glass pulse-glow animate-fade-in" style={{ padding: '40px', maxWidth: '450px', width: '100%', margin: '0 20px' }}>
            <h2 style={{ fontSize: '20px', marginBottom: '8px' }}>Leave a Rating & Review</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '24px' }}>Rate your experience to help building trust in our hyperlocal rental marketplace.</p>
            
            <form onSubmit={handleCreateReview} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>RATING (1-5 STARS)</label>
                <div style={{ display: 'flex', gap: '8px', color: 'var(--accent-color)' }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button 
                      type="button" 
                      key={star} 
                      onClick={() => setReviewRating(star)}
                      style={{ background: 'transparent' }}
                    >
                      <Star size={24} fill={star <= reviewRating ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>REVIEW COMMENT</label>
                <textarea 
                  placeholder="Share details of handover, condition, and communication..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  style={{ height: '100px', resize: 'none' }}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1, padding: '10px' }}>
                  Submit Review
                </button>
                <button type="button" onClick={() => setReviewBookingId(null)} className="btn-outline" style={{ flex: 1, padding: '10px' }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
