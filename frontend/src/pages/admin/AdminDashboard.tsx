import { useEffect, useState } from 'react';
import { Users, List, Star, TrendingUp, Eye, CheckCircle, MessageSquare, Settings, Plus, BarChart3, Building, DollarSign } from 'lucide-react';
import api from '../../api';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);

  console.log('AdminDashboard: Component rendered, stats:', stats, 'loading:', loading);

  useEffect(() => {
    console.log('AdminDashboard: useEffect triggered');
    console.log('AdminDashboard: Loading stats...');
    const token = localStorage.getItem('token');
    console.log('AdminDashboard: Token exists:', !!token);
    console.log('AdminDashboard: Token preview:', token ? token.substring(0, 20) + '...' : 'null');
    
    api.get('/admin/stats')
      .then(({ data }) => {
        console.log('AdminDashboard: Stats loaded successfully:', data);
        setStats(data || {});
      })
      .catch((error) => {
        console.error('AdminDashboard: Error loading stats:', error);
        console.error('AdminDashboard: Error response:', error.response?.data);
        console.error('AdminDashboard: Error status:', error.response?.status);
        setStats({});
      })
      .finally(() => {
        console.log('AdminDashboard: Setting loading to false');
        setLoading(false);
      });
  }, []);

  const cards = stats ? [
    { label: 'Total Users', value: stats.totalUsers, icon: Users, color: '#6366f1', bg: 'rgba(99,102,241,0.15)' },
    { label: 'Total Listings', value: stats.totalListings, icon: List, color: '#10b981', bg: 'rgba(16,185,129,0.15)' },
    { label: 'Active Listings', value: stats.activeListings, icon: CheckCircle, color: '#f59e0b', bg: 'rgba(245,158,11,0.15)' },
    { label: 'Total Rentals', value: stats.totalRentals || 0, icon: Building, color: '#8b5cf6', bg: 'rgba(139,92,246,0.15)' },
    { label: 'Active Rentals', value: stats.activeRentals || 0, icon: Building, color: '#06b6d4', bg: 'rgba(6,182,212,0.15)' },
    { label: 'Rental Revenue', value: `₹${(stats.totalRentalRevenue || 0).toLocaleString()}`, icon: DollarSign, color: '#10b981', bg: 'rgba(16,185,129,0.15)' },
    { label: 'Total Reviews', value: stats.totalReviews, icon: Star, color: '#ec4899', bg: 'rgba(236,72,153,0.15)' },
    { label: 'Messages', value: stats.totalMessages || 0, icon: MessageSquare, color: '#f59e0b', bg: 'rgba(245,158,11,0.15)' },
  ] : [];

  const quickActions = [
    { label: 'Add New Listing', icon: Plus, color: '#10b981', action: () => window.location.href = '/admin/listings/new' },
    { label: 'Create User', icon: Users, color: '#6366f1', action: () => window.location.href = '/admin/users/new' },
    { label: 'View Analytics', icon: BarChart3, color: '#f59e0b', action: () => window.location.href = '/admin/analytics' },
    { label: 'System Settings', icon: Settings, color: '#ec4899', action: () => window.location.href = '/admin/settings' },
  ];

  return (
    <div style={{ padding: '32px', background: '#fff7ed', minHeight: '100vh' }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#7c2d12', marginBottom: 4 }}>Admin Dashboard</h1>
        <p style={{ fontSize: 14, color: '#92400e' }}>Complete control over your INFRAALL platform</p>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 16 }}>
          {[...Array(8)].map((_, i) => <div key={i} style={{ height: 100, background: '#fffbf5', borderRadius: 14 }} />)}
        </div>
      ) : (
        <>
          {/* Stat Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 28 }}>
            {cards.map((card, i) => (
              <div key={i} style={{ background: '#fffbf5', borderRadius: 14, padding: '20px', border: '1px solid #fed7aa' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ fontSize: 13, color: '#92400e', fontWeight: 500 }}>{card.label}</span>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <card.icon size={18} color={card.color} />
                  </div>
                </div>
                <div style={{ fontSize: 28, fontWeight: 900, color: '#7c2d12' }}>{card.value}</div>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div style={{ background: '#fffbf5', borderRadius: 14, padding: '24px', border: '1px solid #fed7aa', marginBottom: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#7c2d12', marginBottom: 16 }}>Quick Actions</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
              {quickActions.map((action, i) => (
                <button
                  key={i}
                  onClick={action.action}
                  style={{
                    background: '#fff7ed',
                    border: '1px solid #fed7aa',
                    borderRadius: 10,
                    padding: '16px',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 8,
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.borderColor = action.color}
                  onMouseOut={(e) => e.currentTarget.style.borderColor = '#fed7aa'}
                >
                  <action.icon size={24} color={action.color} />
                  <span style={{ fontSize: 13, color: '#7c2d12', fontWeight: 600 }}>{action.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Category Stats */}
          {stats?.categoryStats?.length > 0 && (
            <div style={{ background: '#fffbf5', borderRadius: 14, padding: '24px', border: '1px solid #fed7aa', marginBottom: 24 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#7c2d12', marginBottom: 16 }}>Listings by Category</h3>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                {stats.categoryStats.map((c: any, i: number) => (
                  <div key={i} style={{ background: '#fff7ed', borderRadius: 10, padding: '12px 20px', border: '1px solid #fed7aa' }}>
                    <div style={{ fontSize: 13, color: '#92400e', marginBottom: 4 }}>{c.category?.replace('_', ' ')}</div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: '#818cf8' }}>{c.dataValues?.count || 0}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            {/* Recent Listings */}
            <div style={{ background: '#fffbf5', borderRadius: 14, padding: '24px', border: '1px solid #fed7aa' }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#7c2d12', marginBottom: 16 }}>Recent Listings</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {stats?.recentListings?.slice(0, 5).map((l: any) => (
                  <div key={l.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #fed7aa' }}>
                    <img src={l.images?.[0] || 'https://placehold.co/48x36/1e1b4b/818cf8?text=NB'} style={{ width: 48, height: 36, objectFit: 'cover', borderRadius: 6 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#7c2d12' }}>{l.title}</div>
                      <div style={{ fontSize: 12, color: '#92400e' }}>{l.city} • {l.seller?.name}</div>
                    </div>
                    <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 20, background: l.status === 'active' ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)', color: l.status === 'active' ? '#10b981' : '#f87171', fontWeight: 600 }}>
                      {l.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Users */}
            <div style={{ background: '#fffbf5', borderRadius: 14, padding: '24px', border: '1px solid #fed7aa' }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#7c2d12', marginBottom: 16 }}>Recent Users</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {stats?.recentUsers?.slice(0, 5).map((u: any) => (
                  <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #fed7aa' }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 14 }}>
                      {u.name[0].toUpperCase()}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#7c2d12' }}>{u.name}</div>
                      <div style={{ fontSize: 12, color: '#92400e' }}>{u.email}</div>
                    </div>
                    {u.isVerified && <span style={{ fontSize: 11, color: '#10b981', background: 'rgba(16,185,129,0.15)', padding: '2px 8px', borderRadius: 10, fontWeight: 600 }}>Verified</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}



