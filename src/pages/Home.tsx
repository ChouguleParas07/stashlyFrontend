import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Shield, Zap, Sparkles, MapPin } from 'lucide-react';

export const Home: React.FC = () => {
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (city) params.append('city', city);
    navigate(`/items?${params.toString()}`);
  };

  const handleCategoryClick = (category: string) => {
    navigate(`/items?search=${category}`);
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px 80px 20px' }} className="animate-fade-in">
      {/* Hero Section */}
      <header style={{
        textAlign: 'center',
        padding: '80px 20px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative'
      }}>
        <div className="pulse-glow" style={{
          background: 'rgba(99, 102, 241, 0.05)',
          border: '1px solid rgba(99, 102, 241, 0.2)',
          padding: '6px 14px',
          borderRadius: '50px',
          fontSize: '13px',
          fontWeight: '700',
          color: '#818cf8',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          marginBottom: '20px'
        }}>
          <Sparkles size={14} /> Hyperlocal Rental Marketplace
        </div>
        
        <h1 style={{
          fontSize: '56px',
          lineHeight: '1.1',
          maxWidth: '800px',
          background: 'linear-gradient(to right, var(--text-dark), var(--primary-color), var(--secondary-color))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '24px',
          fontFamily: 'var(--font-headers)'
        }}>
          Rent anything, instantly. Safely in your neighborhood.
        </h1>
        
        <p style={{
          fontSize: '18px',
          color: 'var(--text-muted)',
          maxWidth: '600px',
          lineHeight: '1.6',
          marginBottom: '40px'
        }}>
          Skip buying things you only use once. Stashly connects you with local owners to rent items securely with built-in deposit escrow protection.
        </p>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="glass" style={{
          display: 'flex',
          gap: '12px',
          padding: '12px',
          width: '100%',
          maxWidth: '750px',
          borderRadius: '20px',
          boxShadow: 'var(--box-shadow-chunky)'
        }}>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '10px', paddingLeft: '8px' }}>
            <Search size={20} style={{ color: 'var(--primary-color)' }} />
            <input 
              type="text" 
              placeholder="What do you need today? (e.g. Drone, Camera, Tent, Drill)" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                padding: '6px 0',
                boxShadow: 'none',
                color: 'var(--text-main)',
              }}
            />
          </div>
          
          <div style={{ height: '30px', width: '1px', background: 'var(--border-color)', alignSelf: 'center' }}></div>

          <div style={{ width: '180px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={18} style={{ color: 'var(--secondary-color)' }} />
            <input 
              type="text" 
              placeholder="City (e.g. San Francisco)" 
              value={city}
              onChange={(e) => setCity(e.target.value)}
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                padding: '6px 0',
                boxShadow: 'none',
                color: 'var(--text-main)',
              }}
            />
          </div>

          <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            Search
          </button>
        </form>
      </header>

      {/* Featured Categories */}
      <section style={{ marginBottom: '80px' }}>
        <h2 style={{ textAlign: 'center', fontSize: '24px', marginBottom: '30px' }}>Explore Popular Categories</h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '16px'
        }}>
          {['Electronics', 'Cameras', 'Camping Gear', 'Tools', 'Party Supplies', 'Sports Equipment'].map((category) => (
            <button 
              key={category} 
              onClick={() => handleCategoryClick(category)}
              className="glass glass-hover"
              style={{
                padding: '24px',
                textAlign: 'center',
                fontSize: '15px',
                fontWeight: '600',
                borderRadius: 'var(--border-radius)',
                color: 'var(--text-main)',
              }}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '24px',
        marginBottom: '80px'
      }}>
        <div className="glass" style={{ padding: '32px' }}>
          <div style={{
            background: 'rgba(99, 102, 241, 0.1)',
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--primary-color)',
            marginBottom: '20px'
          }}>
            <Shield size={24} />
          </div>
          <h3 style={{ fontSize: '20px', marginBottom: '10px' }}>Escrow Guarantee</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.6' }}>
            Your security deposits are safely held in a simulated smart escrow. Funds are automatically refunded or disbursed based on booking lifecycle validations.
          </p>
        </div>

        <div className="glass" style={{ padding: '32px' }}>
          <div style={{
            background: 'rgba(168, 85, 247, 0.1)',
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--secondary-color)',
            marginBottom: '20px'
          }}>
            <Zap size={24} />
          </div>
          <h3 style={{ fontSize: '20px', marginBottom: '10px' }}>Instant Communication</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.6' }}>
            Coordinate delivery, handovers, and instructions directly through our real-time websocket chat interface.
          </p>
        </div>

        <div className="glass" style={{ padding: '32px' }}>
          <div style={{
            background: 'rgba(16, 185, 129, 0.1)',
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--success-color)',
            marginBottom: '20px'
          }}>
            <MapPin size={24} />
          </div>
          <h3 style={{ fontSize: '20px', marginBottom: '10px' }}>Hyperlocal Discovery</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.6' }}>
            Browse items available in your immediate city and neighborhoods to make pick-ups and handbacks effortless.
          </p>
        </div>
      </section>

      {/* Stats Board */}
      <section className="glass pulse-glow" style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-around',
        padding: '40px',
        textAlign: 'center',
        gap: '30px'
      }}>
        <div>
          <div style={{ fontSize: '36px', fontWeight: '800', color: 'var(--primary-color)' }}>₹0 Upfront</div>
          <div style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' }}>No Subscription Fees</div>
        </div>
        <div style={{ height: '50px', width: '1px', background: 'var(--border-color)', alignSelf: 'center' }}></div>
        <div>
          <div style={{ fontSize: '36px', fontWeight: '800', color: 'var(--secondary-color)' }}>100% Secure</div>
          <div style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' }}>Escrow Bond Protection</div>
        </div>
        <div style={{ height: '50px', width: '1px', background: 'var(--border-color)', alignSelf: 'center' }}></div>
        <div>
          <div style={{ fontSize: '36px', fontWeight: '800', color: 'var(--success-color)' }}>Real-Time</div>
          <div style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' }}>Websocket Communication</div>
        </div>
      </section>
    </div>
  );
};
