import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { Search, MapPin, Tag, ArrowRight } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface Item {
  id: string;
  title: string;
  description: string | null;
  daily_price: number;
  security_deposit: number;
  location_text: string | null;
  category: Category | null;
  images: { url: string } | null;
  is_active: boolean;
}

export const Items: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter states
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const category = searchParams.get('category') || '';

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch all active items
      const data = await api.items.list({ is_active: true });
      let filtered = data.items || [];

      // Manual filtering on frontend as a backup since backend search queries might be simple
      if (search) {
        const query = search.toLowerCase();
        filtered = filtered.filter((i: Item) => 
          i.title.toLowerCase().includes(query) || 
          (i.description && i.description.toLowerCase().includes(query))
        );
      }

      if (city) {
        const query = city.toLowerCase();
        filtered = filtered.filter((i: Item) => 
          i.location_text && i.location_text.toLowerCase().includes(query)
        );
      }

      setItems(filtered);
    } catch (err: any) {
      setError(err.message || 'Failed to load marketplace items.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [searchParams]);

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newParams: Record<string, string> = {};
    if (search) newParams.search = search;
    if (city) newParams.city = city;
    if (category) newParams.category = category;
    setSearchParams(newParams);
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px 80px 20px' }} className="animate-fade-in">
      <div style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>Marketplace Directory</h1>
        <p style={{ color: 'var(--text-muted)' }}>Browse high-quality rental equipment and marketplace listings near you.</p>
      </div>

      {/* Filter Bar */}
      <form onSubmit={handleFilterSubmit} className="glass" style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '16px',
        padding: '20px',
        borderRadius: 'var(--border-radius)',
        marginBottom: '40px',
        alignItems: 'flex-end'
      }}>
        <div style={{ flex: 2, minWidth: '250px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)' }}>SEARCH KEYWORDS</label>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={16} style={{ position: 'absolute', left: '14px', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search items..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: '100%', paddingLeft: '40px' }}
            />
          </div>
        </div>

        <div style={{ flex: 1, minWidth: '180px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)' }}>LOCATION/CITY</label>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <MapPin size={16} style={{ position: 'absolute', left: '14px', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Any City..." 
              value={city}
              onChange={(e) => setCity(e.target.value)}
              style={{ width: '100%', paddingLeft: '40px' }}
            />
          </div>
        </div>

        <button type="submit" className="btn-primary" style={{ padding: '12px 24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          Apply Filters
        </button>
      </form>

      {/* Results Section */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="glass" style={{ height: '350px', opacity: 0.5, animation: 'pulse-glow 1.5s infinite' }}></div>
          ))}
        </div>
      ) : error ? (
        <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '20px', borderRadius: '12px', color: 'var(--danger-color)', textAlign: 'center' }}>
          {error}
        </div>
      ) : items.length === 0 ? (
        <div className="glass" style={{ padding: '60px', textAlign: 'center' }}>
          <Tag size={48} style={{ color: 'var(--text-muted)', marginBottom: '20px' }} />
          <h3 style={{ fontSize: '20px', marginBottom: '10px' }}>No Listings Found</h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto 20px auto', fontSize: '14px' }}>
            We couldn't find any listings matching your search. Try adjusting your filter terms or city.
          </p>
          <button onClick={() => { setSearch(''); setCity(''); setSearchParams({}); }} className="btn-outline">
            Reset Filters
          </button>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '24px'
        }}>
          {items.map((item) => (
            <div key={item.id} className="glass glass-hover" style={{
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden'
            }}>
              {/* Card visual header */}
              <div style={{
                height: '160px',
                background: 'linear-gradient(135deg, rgba(255, 111, 97, 0.1), rgba(42, 157, 143, 0.1))',
                borderBottom: '2px solid var(--border-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                overflow: 'hidden'
              }}>
                {item.images?.url ? (
                  <img 
                    src={item.images.url} 
                    alt={item.title} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <Tag size={40} style={{ opacity: 0.3, color: 'var(--primary-color)' }} />
                )}
                <div style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  background: 'rgba(26, 37, 47, 0.95)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  padding: '4px 10px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: '800',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '2px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                }}>
                  <span style={{ fontSize: '13px', fontWeight: '800' }}>₹</span>{item.daily_price}/day
                </div>
              </div>

              {/* Card body */}
              <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: '18px', marginBottom: '8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {item.title}
                </h3>
                
                <p style={{
                  color: 'var(--text-muted)',
                  fontSize: '13px',
                  lineHeight: '1.5',
                  height: '60px',
                  overflow: 'hidden',
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  marginBottom: '16px'
                }}>
                  {item.description || 'No description provided.'}
                </p>

                <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border-color)', paddingTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--text-muted)' }}>
                    <MapPin size={14} style={{ color: 'var(--secondary-color)' }} />
                    <span>{item.location_text || 'San Francisco'}</span>
                  </div>

                  <Link to={`/items/${item.id}`} className="btn-outline" style={{
                    padding: '6px 12px',
                    fontSize: '12px',
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    borderColor: 'var(--primary-color)',
                    color: 'var(--primary-color)'
                  }}>
                    View Details
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
