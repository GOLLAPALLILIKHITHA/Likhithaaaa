import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Home, User, Calendar, FileText, DollarSign, Phone, Mail, MapPin, CheckCircle, Eye, Download } from 'lucide-react';
import api from '../../api';

interface PropertyPurchase {
  id: number;
  status: string;
  buyerMessage: string;
  adminNotes: string;
  agreementDocuments: Array<{
    url: string;
    originalName: string;
    uploadedAt: string;
  }>;
  createdAt: string;
  approvedAt: string;
  completedAt: string;
  buyer: {
    id: number;
    name: string;
    email: string;
    phone: string;
  };
  property: {
    id: number;
    title: string;
    price: number;
    location: string;
    city: string;
    category: string;
    images: string[];
    commissionPercentage: number;
    ownerDocuments: string[];
    thalukaDocuments: string[];
    agreementDocument: string;
    seller: {
      id: number;
      name: string;
      email: string;
      phone: string;
    };
  };
}

export default function AdminPropertyPurchases() {
  const navigate = useNavigate();
  const [purchases, setPurchases] = useState<PropertyPurchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPurchase, setSelectedPurchase] = useState<PropertyPurchase | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [stats, setStats] = useState<any>({});

  useEffect(() => {
    fetchPurchases();
    fetchStats();
  }, []);

  const fetchPurchases = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/buy-requests?status=completed');
      setPurchases(data.buyRequests || []);
    } catch (error) {
      console.error('Error fetching purchases:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/buy-requests/stats');
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const calculateCommission = (price: number, percentage: number) => {
    return (price * percentage) / 100;
  };

  const openModal = (purchase: PropertyPurchase) => {
    setSelectedPurchase(purchase);
    setShowModal(true);
  };

  return (
    <div style={{ background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)', minHeight: '100vh', padding: '40px 24px' }}>
      <div style={{ maxWidth: 1400, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <button 
            onClick={() => navigate('/admin')}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 8, 
              color: '#0369a1', 
              background: 'none', 
              border: 'none', 
              fontSize: 14, 
              fontWeight: 500, 
              cursor: 'pointer', 
              marginBottom: 16 
            }}
          >
            <ArrowLeft size={16} />
            Back to Admin Dashboard
          </button>

          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>
            🏠 Property Purchases
          </h1>
          <p style={{ fontSize: 16, color: '#64748b' }}>
            All completed property purchases with full buyer and seller details
          </p>
        </div>

        {/* Stats Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, marginBottom: 32 }}>
          <div style={{ background: '#ffffff', borderRadius: 16, padding: 24, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg, #10b981, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CheckCircle size={20} color="#ffffff" />
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 800, color: '#0f172a' }}>{stats.completedRequests || 0}</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>Completed Sales</div>
              </div>
            </div>
          </div>

          <div style={{ background: '#ffffff', borderRadius: 16, padding: 24, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg, #3b82f6, #2563eb)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <DollarSign size={20} color="#ffffff" />
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 800, color: '#0f172a' }}>
                  {formatCurrency(purchases.reduce((sum, p) => sum + (p.property?.price || 0), 0))}
                </div>
                <div style={{ fontSize: 12, color: '#64748b' }}>Total Sales Value</div>
              </div>
            </div>
          </div>

          <div style={{ background: '#ffffff', borderRadius: 16, padding: 24, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg, #f59e0b, #d97706)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <DollarSign size={20} color="#ffffff" />
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 800, color: '#0f172a' }}>
                  {formatCurrency(purchases.reduce((sum, p) => sum + calculateCommission(p.property?.price || 0, p.property?.commissionPercentage || 0), 0))}
                </div>
                <div style={{ fontSize: 12, color: '#64748b' }}>Total Commission</div>
              </div>
            </div>
          </div>
        </div>

        {/* Purchases List */}
        <div style={{ background: '#ffffff', borderRadius: 16, padding: 24, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 40 }}>
              <div style={{ 
                width: 40, 
                height: 40, 
                border: '4px solid #e2e8f0', 
                borderTop: '4px solid #3b82f6',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
                margin: '0 auto'
              }} />
            </div>
          ) : purchases.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>
              <Home size={48} style={{ margin: '0 auto 16px' }} />
              <p>No completed purchases found</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {purchases.map((purchase) => (
                <div key={purchase.id} style={{
                  padding: 20,
                  background: '#f8fafc',
                  borderRadius: 12,
                  border: '1px solid #e2e8f0'
                }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, marginBottom: 16 }}>
                    {/* Property Details */}
                    <div>
                      <h4 style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 8 }}>🏠 Property Details</h4>
                      <div style={{ display: 'flex', gap: 12, marginBottom: 8 }}>
                        <img
                          src={purchase.property?.images?.[0] || 'https://placehold.co/60x45/e5e7eb/6b7280?text=Property'}
                          alt={purchase.property?.title}
                          style={{ width: 60, height: 45, objectFit: 'cover', borderRadius: 6 }}
                        />
                        <div>
                          <h5 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>
                            {purchase.property?.title}
                          </h5>
                          <p style={{ fontSize: 12, color: '#64748b', marginBottom: 2 }}>
                            {purchase.property?.location}, {purchase.property?.city}
                          </p>
                          <p style={{ fontSize: 14, fontWeight: 600, color: '#059669' }}>
                            {formatCurrency(purchase.property?.price || 0)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Seller Details */}
                    <div>
                      <h4 style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 8 }}>👤 Seller Details</h4>
                      <div style={{ fontSize: 12, color: '#64748b' }}>
                        <p style={{ margin: '0 0 4px 0', fontWeight: 600, color: '#0f172a' }}>
                          {purchase.property?.seller?.name}
                        </p>
                        <p style={{ margin: '0 0 2px 0', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Phone size={12} />
                          {purchase.property?.seller?.phone}
                        </p>
                        <p style={{ margin: '0 0 2px 0', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Mail size={12} />
                          {purchase.property?.seller?.email}
                        </p>
                      </div>
                    </div>

                    {/* Buyer Details */}
                    <div>
                      <h4 style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 8 }}>🛒 Buyer Details</h4>
                      <div style={{ fontSize: 12, color: '#64748b' }}>
                        <p style={{ margin: '0 0 4px 0', fontWeight: 600, color: '#0f172a' }}>
                          {purchase.buyer?.name}
                        </p>
                        <p style={{ margin: '0 0 2px 0', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Phone size={12} />
                          {purchase.buyer?.phone}
                        </p>
                        <p style={{ margin: '0 0 2px 0', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Mail size={12} />
                          {purchase.buyer?.email}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Financial & Timeline Info */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, marginBottom: 16 }}>
                    <div style={{ background: '#f0f9ff', padding: 12, borderRadius: 8 }}>
                      <h5 style={{ fontSize: 12, fontWeight: 600, color: '#0369a1', marginBottom: 4 }}>💰 Financial Details</h5>
                      <p style={{ fontSize: 11, color: '#0369a1', margin: '0 0 2px 0' }}>
                        Commission: {purchase.property?.commissionPercentage || 0}%
                      </p>
                      <p style={{ fontSize: 11, color: '#0369a1', margin: 0, fontWeight: 600 }}>
                        Commission Amount: {formatCurrency(calculateCommission(purchase.property?.price || 0, purchase.property?.commissionPercentage || 0))}
                      </p>
                    </div>

                    <div style={{ background: '#fef3c7', padding: 12, borderRadius: 8 }}>
                      <h5 style={{ fontSize: 12, fontWeight: 600, color: '#92400e', marginBottom: 4 }}>📅 Timeline</h5>
                      <p style={{ fontSize: 11, color: '#92400e', margin: '0 0 2px 0' }}>
                        Requested: {formatDate(purchase.createdAt)}
                      </p>
                      <p style={{ fontSize: 11, color: '#92400e', margin: 0 }}>
                        Completed: {formatDate(purchase.completedAt)}
                      </p>
                    </div>

                    <div style={{ background: '#d1fae5', padding: 12, borderRadius: 8 }}>
                      <h5 style={{ fontSize: 12, fontWeight: 600, color: '#065f46', marginBottom: 4 }}>📄 Documents</h5>
                      <p style={{ fontSize: 11, color: '#065f46', margin: '0 0 2px 0' }}>
                        Owner Docs: {purchase.property?.ownerDocuments?.length || 0}
                      </p>
                      <p style={{ fontSize: 11, color: '#065f46', margin: 0 }}>
                        Agreements: {purchase.agreementDocuments?.length || 0}
                      </p>
                    </div>
                  </div>

                  {/* Action Button */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      onClick={() => openModal(purchase)}
                      style={{
                        padding: '8px 16px',
                        background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: 8,
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6
                      }}
                    >
                      <Eye size={14} />
                      View Full Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Detailed Modal */}
      {showModal && selectedPurchase && (
        <div 
          onClick={() => setShowModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            backdropFilter: 'blur(4px)',
            padding: 20
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: 20,
              padding: 32,
              width: '100%',
              maxWidth: 800,
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}
          >
            {/* Modal Header */}
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <h2 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>
                🏠 Property Purchase Details
              </h2>
              <p style={{ fontSize: 14, color: '#64748b' }}>
                Complete transaction information
              </p>
            </div>

            {/* Property Information */}
            <div style={{ 
              background: '#f8fafc', 
              borderRadius: 12, 
              padding: 20, 
              marginBottom: 20,
              border: '1px solid #e2e8f0'
            }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', marginBottom: 16 }}>
                🏠 Property Information
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16 }}>
                <img
                  src={selectedPurchase.property?.images?.[0] || 'https://placehold.co/200x150/e5e7eb/6b7280?text=Property'}
                  alt={selectedPurchase.property?.title}
                  style={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 8 }}
                />
                <div>
                  <h4 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>
                    {selectedPurchase.property?.title}
                  </h4>
                  <p style={{ fontSize: 14, color: '#64748b', marginBottom: 8 }}>
                    📍 {selectedPurchase.property?.location}, {selectedPurchase.property?.city}
                  </p>
                  <p style={{ fontSize: 20, fontWeight: 700, color: '#059669', marginBottom: 12 }}>
                    {formatCurrency(selectedPurchase.property?.price || 0)}
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 12, color: '#64748b' }}>
                    <div>
                      <strong>Category:</strong> {selectedPurchase.property?.category}
                    </div>
                    <div>
                      <strong>Commission:</strong> {selectedPurchase.property?.commissionPercentage}%
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Parties Information */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
              {/* Seller Info */}
              <div style={{ 
                background: '#f0f9ff', 
                borderRadius: 12, 
                padding: 16, 
                border: '1px solid #bae6fd'
              }}>
                <h4 style={{ fontSize: 14, fontWeight: 700, color: '#0369a1', marginBottom: 12 }}>
                  👤 Property Seller
                </h4>
                <div style={{ fontSize: 13, color: '#0369a1' }}>
                  <p style={{ margin: '0 0 6px 0', fontWeight: 600 }}>
                    {selectedPurchase.property?.seller?.name}
                  </p>
                  <p style={{ margin: '0 0 4px 0' }}>
                    📞 {selectedPurchase.property?.seller?.phone}
                  </p>
                  <p style={{ margin: 0 }}>
                    📧 {selectedPurchase.property?.seller?.email}
                  </p>
                </div>
              </div>

              {/* Buyer Info */}
              <div style={{ 
                background: '#fef3c7', 
                borderRadius: 12, 
                padding: 16, 
                border: '1px solid #fbbf24'
              }}>
                <h4 style={{ fontSize: 14, fontWeight: 700, color: '#92400e', marginBottom: 12 }}>
                  🛒 Property Buyer
                </h4>
                <div style={{ fontSize: 13, color: '#92400e' }}>
                  <p style={{ margin: '0 0 6px 0', fontWeight: 600 }}>
                    {selectedPurchase.buyer?.name}
                  </p>
                  <p style={{ margin: '0 0 4px 0' }}>
                    📞 {selectedPurchase.buyer?.phone}
                  </p>
                  <p style={{ margin: 0 }}>
                    📧 {selectedPurchase.buyer?.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Messages & Notes */}
            {(selectedPurchase.buyerMessage || selectedPurchase.adminNotes) && (
              <div style={{ marginBottom: 20 }}>
                {selectedPurchase.buyerMessage && (
                  <div style={{ 
                    background: '#f0f9ff', 
                    border: '1px solid #bae6fd', 
                    borderRadius: 8, 
                    padding: 12, 
                    marginBottom: 12 
                  }}>
                    <h5 style={{ fontSize: 13, fontWeight: 600, color: '#0369a1', marginBottom: 6 }}>
                      💬 Buyer Message:
                    </h5>
                    <p style={{ fontSize: 13, color: '#0369a1', margin: 0 }}>
                      {selectedPurchase.buyerMessage}
                    </p>
                  </div>
                )}

                {selectedPurchase.adminNotes && (
                  <div style={{ 
                    background: '#fef3c7', 
                    border: '1px solid #fbbf24', 
                    borderRadius: 8, 
                    padding: 12 
                  }}>
                    <h5 style={{ fontSize: 13, fontWeight: 600, color: '#92400e', marginBottom: 6 }}>
                      📝 Admin Notes:
                    </h5>
                    <p style={{ fontSize: 13, color: '#92400e', margin: 0 }}>
                      {selectedPurchase.adminNotes}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Agreement Documents */}
            {selectedPurchase.agreementDocuments && selectedPurchase.agreementDocuments.length > 0 && (
              <div style={{ 
                background: '#d1fae5', 
                border: '1px solid #86efac', 
                borderRadius: 12, 
                padding: 16, 
                marginBottom: 20 
              }}>
                <h4 style={{ fontSize: 14, fontWeight: 700, color: '#065f46', marginBottom: 12 }}>
                  📄 Agreement Documents
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {selectedPurchase.agreementDocuments.map((doc, index) => (
                    <a
                      key={index}
                      href={doc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '8px 12px',
                        background: '#ffffff',
                        border: '1px solid #86efac',
                        borderRadius: 8,
                        fontSize: 12,
                        color: '#065f46',
                        textDecoration: 'none',
                        fontWeight: 500
                      }}
                    >
                      <FileText size={14} />
                      {doc.originalName || `Agreement ${index + 1}`}
                      <Download size={12} />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Financial Summary */}
            <div style={{ 
              background: '#f8fafc', 
              borderRadius: 12, 
              padding: 16, 
              marginBottom: 20,
              border: '1px solid #e2e8f0'
            }}>
              <h4 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 12 }}>
                💰 Financial Summary
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, fontSize: 13 }}>
                <div>
                  <div style={{ color: '#64748b', marginBottom: 4 }}>Property Price</div>
                  <div style={{ fontWeight: 700, color: '#0f172a' }}>
                    {formatCurrency(selectedPurchase.property?.price || 0)}
                  </div>
                </div>
                <div>
                  <div style={{ color: '#64748b', marginBottom: 4 }}>Commission Rate</div>
                  <div style={{ fontWeight: 700, color: '#0f172a' }}>
                    {selectedPurchase.property?.commissionPercentage || 0}%
                  </div>
                </div>
                <div>
                  <div style={{ color: '#64748b', marginBottom: 4 }}>Commission Amount</div>
                  <div style={{ fontWeight: 700, color: '#059669' }}>
                    {formatCurrency(calculateCommission(selectedPurchase.property?.price || 0, selectedPurchase.property?.commissionPercentage || 0))}
                  </div>
                </div>
              </div>
            </div>

            {/* Close Button */}
            <div style={{ textAlign: 'center' }}>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  padding: '12px 24px',
                  background: '#f1f5f9',
                  color: '#64748b',
                  border: 'none',
                  borderRadius: 10,
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}