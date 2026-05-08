import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';

const cities = ['Bangalore', 'Mumbai', 'Pune', 'Chennai', 'Hyderabad', 'Delhi', 'Noida', 'Gurgaon', 'Kolkata', 'Ahmedabad', 'Rajampeta'];

const serviceItems = [
  { name: 'Home Cleaning', icon: '🧹', desc: 'Professional cleaning' },
  { name: 'Maid Service',  icon: '🧺', desc: 'Daily / part-time maid' },
  { name: 'Plumbing',      icon: '🔧', desc: 'Pipe & fixture repair' },
  { name: 'Electrical',    icon: '⚡', desc: 'Wiring & repairs' },
  { name: 'Painting',      icon: '🎨', desc: 'Interior & exterior' },
  { name: 'Carpentry',     icon: '🪚', desc: 'Wood work' },
  { name: 'AC Repair',     icon: '❄️', desc: 'AC service & repair' },
  { name: 'Pest Control',  icon: '🐛', desc: 'Pest management' },
  { name: 'Appliance Repair', icon: '🔨', desc: 'Fix appliances' },
  { name: 'Gardening',     icon: '🌱', desc: 'Garden maintenance' },
  { name: 'Moving & Packing', icon: '📦', desc: 'Relocation services' },
  { name: 'Interior Design',  icon: '🏠', desc: 'Design consultation' },
  { name: 'Other',         icon: '🛠️', desc: 'Other services' }
];

export default function ServicesPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Home Cleaning');

  const handleSearch = () => {
    if (!city) { alert('Please select a city'); return; }
    const params = new URLSearchParams();
    params.set('category', 'services');
    params.set('city', city);
    if (search) params.set('search', search);
    if (selectedCategory) params.set('subCategory', selectedCategory);
    navigate(`/listings?${params.toString()}`);
  };

  return (
    <div style={{ background: 'linear-gradient(135deg, #fff7ed 0%, #fef3c7 50%, #fff7ed 100%)', minHeight: '100vh', padding: '32px 24px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>

        <div style={{ background: '#ffffff', borderRadius: 20, boxShadow: '0 16px 48px rgba(0,0,0,0.08)', padding: '36px 40px', border: '1px solid #f1f5f9' }}>

          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <h1 style={{ fontSize: 26, fontWeight: 700, color: '#1e293b', marginBottom: 6 }}>Home Services</h1>
            <p style={{ fontSize: 14, color: '#94a3b8', margin: 0 }}>Professional services for everyone</p>
          </div>

          <div style={{ height: 1, background: '#f1f5f9', marginBottom: 24 }} />

          {/* City + Search */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16, marginBottom: 20 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.6px' }}>City *</label>
              <select value={city} onChange={e => setCity(e.target.value)}
                style={{ width: '100%', padding: '12px 16px', border: '1.5px solid #e2e8f0', borderRadius: 10, fontSize: 14, fontWeight: 500, color: '#1f2937', background: '#f8fafc', cursor: 'pointer', outline: 'none' }}>
                <option value="">Select City</option>
                {cities.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.6px' }}>Search</label>
              <input type="text" placeholder="Search services, professionals..." value={search}
                onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()}
                style={{ width: '100%', padding: '12px 16px', border: '1.5px solid #e2e8f0', borderRadius: 10, fontSize: 14, color: '#1f2937', outline: 'none', background: '#f8fafc' }} />
            </div>
          </div>

          <div style={{ height: 1, background: '#f1f5f9', marginBottom: 20 }} />

          {/* Services grid */}
          <div style={{ marginBottom: 28 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.6px' }}>Select Service Type</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
              {serviceItems.map(item => (
                <div key={item.name} onClick={() => setSelectedCategory(item.name)}
                  style={{ cursor: 'pointer', padding: '16px 12px', background: selectedCategory === item.name ? '#eff6ff' : '#f8fafc', borderRadius: 12, border: selectedCategory === item.name ? '2px solid #3b82f6' : '1.5px solid #e2e8f0', transition: 'all 0.2s', textAlign: 'center' }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>{item.icon}</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', marginBottom: 2 }}>{item.name}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>{item.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Search button */}
          <button onClick={handleSearch}
            style={{ width: '100%', background: 'linear-gradient(135deg, #dc2626, #b91c1c)', color: '#fff', border: 'none', padding: '15px', borderRadius: 12, fontSize: 16, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: '0 6px 16px rgba(220,38,38,0.3)' }}>
            <Search size={18} /> Search Services
          </button>

        </div>
      </div>
    </div>
  );
}
