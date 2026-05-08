import React, { useState, useEffect } from 'react';
import { 
  Users, CheckCircle, XCircle, Eye, 
  Phone, Mail, Building
} from 'lucide-react';
import api from '../../api';

interface Owner {
  id: number;
  title: string;
  category: string;
  price: number;
  city: string;
  location: string;
  status: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  whatsappNumber: string;
  businessName: string;
  businessAddress: string;
  ownerDocuments: string[];
  thalukaDocuments: string[];
  agreementDocument: string;
  commissionPercentage: number;
  ownerBankDetails: any;
  ownerAadhaar: string;
  ownerPan: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  createdAt: string;
  seller: {
    id: number;
    name: string;
    email: string;
    phone: string;
    isVerified: boolean;
  };
  buyRequests?: Array<{
    id: number;
    status: string;
    buyerMessage: string;
    adminNotes: string;
    agreementDocuments: any[];
    createdAt: string;
    completedAt: string;
    buyer: {
      id: number;
      name: string;
      email: string;
      phone: string;
    };
  }>;
}

const AdminOwnerManagement: React.FC = () => {
  const [owners, setOwners] = useState<Owner[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedOwner, setSelectedOwner] = useState<Owner | null>(null);

  const fetchOwners = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/owners', {
        params: {
          search: searchTerm,
          page: currentPage,
          limit: 20
        }
      });
      setOwners(response.data.owners);
      setTotalPages(Math.ceil(response.data.total / 20));
    } catch (error) {
      console.error('Error fetching owners:', error);
      setOwners([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOwners();
  }, [currentPage, searchTerm]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', minHeight: '100vh', padding: '40px 24px' }}>
      <div style={{ maxWidth: 1400, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#ffffff', marginBottom: 8, textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
            🏠 Property Sales Management
          </h1>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.9)' }}>
            Manage all property sales and owner details with ease
          </p>
        </div>

        {/* Search Card */}
        <div style={{ 
          background: 'rgba(255,255,255,0.95)', 
          borderRadius: 20, 
          padding: 24, 
          marginBottom: 24, 
          boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
          backdropFilter: 'blur(10px)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ flex: 1 }}>
              <input
                type="text"
                placeholder="🔍 Search by property title, owner name, or business name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  border: '2px solid #e2e8f0',
                  borderRadius: 15,
                  fontSize: 16,
                  outline: 'none',
                  transition: 'all 0.3s',
                  background: '#ffffff',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
          </div>
        </div>

        {/* Properties Grid */}
        <div style={{ 
          background: 'rgba(255,255,255,0.95)', 
          borderRadius: 20, 
          padding: 32, 
          boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
          backdropFilter: 'blur(10px)'
        }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 60 }}>
              <div style={{ 
                width: 50, 
                height: 50, 
                border: '4px solid #e2e8f0', 
                borderTop: '4px solid #667eea',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
                margin: '0 auto 20px'
              }} />
              <p style={{ color: '#64748b', fontSize: 16 }}>Loading properties...</p>
            </div>
          ) : owners.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 60, color: '#64748b' }}>
              <div style={{ fontSize: 64, marginBottom: 16 }}>🏠</div>
              <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8, color: '#374151' }}>No Properties Found</h3>
              <p style={{ fontSize: 16 }}>No property sales to display at the moment.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 20 }}>
              {owners.map((owner) => (
                <div key={owner.id} style={{
                  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                  borderRadius: 16,
                  padding: 24,
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                  transition: 'all 0.3s',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
                }}
                >
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr auto', gap: 24, alignItems: 'center' }}>
                    
                    {/* Property Details */}
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                        <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b', margin: 0 }}>
                          {owner.title}
                        </h3>
                        {owner.status === 'sold' && (
                          <span style={{
                            background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                            color: '#ffffff',
                            padding: '4px 12px',
                            borderRadius: 20,
                            fontSize: 12,
                            fontWeight: 600,
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                          }}>
                            SOLD
                          </span>
                        )}
                        {owner.status === 'active' && (
                          <span style={{
                            background: 'linear-gradient(135deg, #10b981, #059669)',
                            color: '#ffffff',
                            padding: '4px 12px',
                            borderRadius: 20,
                            fontSize: 12,
                            fontWeight: 600,
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                          }}>
                            FOR SALE
                          </span>
                        )}
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                        <span style={{ fontSize: 14, color: '#64748b' }}>📍 {owner.location}, {owner.city}</span>
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 8 }}>
                        <span style={{ fontSize: 20, fontWeight: 700, color: '#059669' }}>
                          {formatCurrency(owner.price)}
                        </span>
                        {owner.bedrooms && (
                          <span style={{ 
                            fontSize: 13, 
                            color: '#64748b',
                            background: '#f1f5f9',
                            padding: '4px 8px',
                            borderRadius: 8
                          }}>
                            {owner.bedrooms}BHK • {owner.area} sqft
                          </span>
                        )}
                      </div>
                      
                      {/* Buyer info if sold */}
                      {owner.status === 'sold' && owner.buyRequests && owner.buyRequests.length > 0 && (
                        <div style={{ 
                          background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)', 
                          padding: 12, 
                          borderRadius: 10, 
                          marginTop: 8,
                          border: '1px solid #93c5fd'
                        }}>
                          <div style={{ fontSize: 12, fontWeight: 600, color: '#1e40af', marginBottom: 4 }}>
                            🎉 Sold to: {owner.buyRequests[0].buyer.name}
                          </div>
                          <div style={{ fontSize: 11, color: '#1e40af' }}>
                            📞 {owner.buyRequests[0].buyer.phone} • 📅 {new Date(owner.buyRequests[0].completedAt).toLocaleDateString()}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Owner Info */}
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 8 }}>
                        👤 Owner Details
                      </div>
                      <div style={{ fontSize: 13, color: '#64748b', marginBottom: 4 }}>
                        <strong>{owner.seller.name}</strong>
                        {owner.seller.isVerified && (
                          <span style={{ 
                            marginLeft: 6,
                            background: '#d1fae5',
                            color: '#065f46',
                            padding: '2px 6px',
                            borderRadius: 4,
                            fontSize: 10,
                            fontWeight: 600
                          }}>
                            ✓ VERIFIED
                          </span>
                        )}
                      </div>
                      {owner.businessName && (
                        <div style={{ fontSize: 12, color: '#64748b' }}>
                          🏢 {owner.businessName}
                        </div>
                      )}
                    </div>

                    {/* Contact Info */}
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 8 }}>
                        📞 Contact
                      </div>
                      <div style={{ fontSize: 12, color: '#64748b', marginBottom: 2 }}>
                        {owner.contactPhone || owner.seller.phone}
                      </div>
                      <div style={{ fontSize: 12, color: '#64748b', marginBottom: 2 }}>
                        {owner.contactEmail || owner.seller.email}
                      </div>
                      {owner.whatsappNumber && (
                        <div style={{ fontSize: 11, color: '#059669', fontWeight: 600 }}>
                          💬 WhatsApp Available
                        </div>
                      )}
                    </div>

                    {/* Status & Date */}
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 8 }}>
                        📅 Status
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: owner.status === 'active' ? '#059669' : '#dc2626', marginBottom: 4 }}>
                        {owner.status === 'active' ? 'Available' : 'Sold'}
                      </div>
                      <div style={{ fontSize: 11, color: '#64748b' }}>
                        Listed: {new Date(owner.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    {/* Action Button */}
                    <div>
                      <button
                        onClick={() => setSelectedOwner(owner)}
                        style={{
                          background: 'linear-gradient(135deg, #667eea, #764ba2)',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: 12,
                          padding: '12px 16px',
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          transition: 'all 0.3s',
                          boxShadow: '0 4px 12px rgba(102,126,234,0.3)'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.05)';
                          e.currentTarget.style.boxShadow = '0 6px 20px rgba(102,126,234,0.4)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1)';
                          e.currentTarget.style.boxShadow = '0 4px 12px rgba(102,126,234,0.3)';
                        }}
                      >
                        <Eye size={14} />
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {owners.length > 0 && (
            <div style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              gap: 16, 
              marginTop: 32,
              padding: '20px 0'
            }}>
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                style={{
                  background: currentPage === 1 ? '#f1f5f9' : 'linear-gradient(135deg, #667eea, #764ba2)',
                  color: currentPage === 1 ? '#94a3b8' : '#ffffff',
                  border: 'none',
                  borderRadius: 10,
                  padding: '12px 20px',
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s'
                }}
              >
                ← Previous
              </button>
              
              <span style={{ 
                fontSize: 14, 
                color: '#64748b', 
                fontWeight: 600,
                background: 'rgba(255,255,255,0.8)',
                padding: '8px 16px',
                borderRadius: 8
              }}>
                Page {currentPage} of {totalPages}
              </span>
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                style={{
                  background: currentPage === totalPages ? '#f1f5f9' : 'linear-gradient(135deg, #667eea, #764ba2)',
                  color: currentPage === totalPages ? '#94a3b8' : '#ffffff',
                  border: 'none',
                  borderRadius: 10,
                  padding: '12px 20px',
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s'
                }}
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Beautiful Property Details Modal */}
      {selectedOwner && (
        <div 
          onClick={() => setSelectedOwner(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            backdropFilter: 'blur(8px)',
            padding: 20
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
              borderRadius: 24,
              padding: 40,
              width: '100%',
              maxWidth: 900,
              boxShadow: '0 25px 60px rgba(0,0,0,0.3)',
              maxHeight: '90vh',
              overflowY: 'auto',
              border: '1px solid rgba(255,255,255,0.2)'
            }}
          >
            {/* Modal Header */}
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h2 style={{ fontSize: 28, fontWeight: 800, color: '#1e293b', margin: 0 }}>
                  🏠 Property Details
                </h2>
                <button
                  onClick={() => setSelectedOwner(null)}
                  style={{
                    background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '50%',
                    width: 40,
                    height: 40,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.3s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                  <XCircle size={20} />
                </button>
              </div>
              <div style={{ 
                height: 4, 
                background: 'linear-gradient(135deg, #667eea, #764ba2)', 
                borderRadius: 2, 
                width: 100, 
                margin: '0 auto' 
              }} />
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
              {/* Property Information Card */}
              <div style={{ 
                background: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)', 
                borderRadius: 20, 
                padding: 24,
                border: '1px solid #bae6fd'
              }}>
                <h3 style={{ 
                  fontSize: 20, 
                  fontWeight: 700, 
                  color: '#0c4a6e', 
                  marginBottom: 20,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8
                }}>
                  🏠 Property Information
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <strong style={{ color: '#0c4a6e' }}>Title:</strong>
                    <div style={{ fontSize: 16, fontWeight: 600, color: '#1e293b', marginTop: 4 }}>
                      {selectedOwner.title}
                    </div>
                  </div>
                  
                  <div>
                    <strong style={{ color: '#0c4a6e' }}>Location:</strong>
                    <div style={{ color: '#64748b', marginTop: 4 }}>
                      📍 {selectedOwner.location}, {selectedOwner.city}
                    </div>
                  </div>
                  
                  <div>
                    <strong style={{ color: '#0c4a6e' }}>Price:</strong>
                    <div style={{ fontSize: 20, fontWeight: 700, color: '#059669', marginTop: 4 }}>
                      {formatCurrency(selectedOwner.price)}
                    </div>
                  </div>
                  
                  <div>
                    <strong style={{ color: '#0c4a6e' }}>Status:</strong>
                    <span style={{
                      marginLeft: 8,
                      padding: '6px 12px',
                      borderRadius: 20,
                      fontSize: 12,
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      background: selectedOwner.status === 'sold' 
                        ? 'linear-gradient(135deg, #ef4444, #dc2626)' 
                        : 'linear-gradient(135deg, #10b981, #059669)',
                      color: '#ffffff'
                    }}>
                      {selectedOwner.status === 'sold' ? 'SOLD' : 'FOR SALE'}
                    </span>
                  </div>
                  
                  {selectedOwner.bedrooms && (
                    <div>
                      <strong style={{ color: '#0c4a6e' }}>Configuration:</strong>
                      <div style={{ color: '#64748b', marginTop: 4 }}>
                        🏠 {selectedOwner.bedrooms}BHK, {selectedOwner.bathrooms} Bath
                      </div>
                    </div>
                  )}
                  
                  {selectedOwner.area && (
                    <div>
                      <strong style={{ color: '#0c4a6e' }}>Area:</strong>
                      <div style={{ color: '#64748b', marginTop: 4 }}>
                        📐 {selectedOwner.area} sqft
                      </div>
                    </div>
                  )}
                  
                  <div>
                    <strong style={{ color: '#0c4a6e' }}>Listed On:</strong>
                    <div style={{ color: '#64748b', marginTop: 4 }}>
                      📅 {new Date(selectedOwner.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Owner Information Card */}
              <div style={{ 
                background: 'linear-gradient(135deg, #fef3c7, #fde68a)', 
                borderRadius: 20, 
                padding: 24,
                border: '1px solid #fbbf24'
              }}>
                <h3 style={{ 
                  fontSize: 20, 
                  fontWeight: 700, 
                  color: '#92400e', 
                  marginBottom: 20,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8
                }}>
                  👤 Owner Information
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <strong style={{ color: '#92400e' }}>Name:</strong>
                    <div style={{ fontSize: 16, fontWeight: 600, color: '#1e293b', marginTop: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                      {selectedOwner.seller.name}
                      {selectedOwner.seller.isVerified && (
                        <span style={{ 
                          background: '#d1fae5',
                          color: '#065f46',
                          padding: '2px 8px',
                          borderRadius: 12,
                          fontSize: 10,
                          fontWeight: 600
                        }}>
                          ✓ VERIFIED
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <strong style={{ color: '#92400e' }}>Email:</strong>
                    <div style={{ color: '#64748b', marginTop: 4 }}>
                      📧 {selectedOwner.seller.email}
                    </div>
                  </div>
                  
                  <div>
                    <strong style={{ color: '#92400e' }}>Phone:</strong>
                    <div style={{ color: '#64748b', marginTop: 4 }}>
                      📞 {selectedOwner.seller.phone}
                    </div>
                  </div>
                  
                  {selectedOwner.businessName && (
                    <div>
                      <strong style={{ color: '#92400e' }}>Business:</strong>
                      <div style={{ color: '#64748b', marginTop: 4 }}>
                        🏢 {selectedOwner.businessName}
                      </div>
                    </div>
                  )}
                  
                  {selectedOwner.contactPhone && (
                    <div>
                      <strong style={{ color: '#92400e' }}>Contact Phone:</strong>
                      <div style={{ color: '#64748b', marginTop: 4 }}>
                        📱 {selectedOwner.contactPhone}
                      </div>
                    </div>
                  )}
                  
                  {selectedOwner.whatsappNumber && (
                    <div>
                      <strong style={{ color: '#92400e' }}>WhatsApp:</strong>
                      <div style={{ color: '#059669', marginTop: 4, fontWeight: 600 }}>
                        💬 {selectedOwner.whatsappNumber}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Sale Information (if sold) */}
            {selectedOwner.status === 'sold' && selectedOwner.buyRequests && selectedOwner.buyRequests.length > 0 && (
              <div style={{ 
                marginTop: 24,
                background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)', 
                borderRadius: 20, 
                padding: 24,
                border: '1px solid #93c5fd'
              }}>
                <h3 style={{ 
                  fontSize: 20, 
                  fontWeight: 700, 
                  color: '#1e40af', 
                  marginBottom: 20,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8
                }}>
                  🎉 Sale Information
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                  <div>
                    <div style={{ marginBottom: 12 }}>
                      <strong style={{ color: '#1e40af' }}>Buyer Name:</strong>
                      <div style={{ fontSize: 16, fontWeight: 600, color: '#1e293b', marginTop: 4 }}>
                        {selectedOwner.buyRequests[0].buyer.name}
                      </div>
                    </div>
                    <div style={{ marginBottom: 12 }}>
                      <strong style={{ color: '#1e40af' }}>Buyer Phone:</strong>
                      <div style={{ color: '#64748b', marginTop: 4 }}>
                        📞 {selectedOwner.buyRequests[0].buyer.phone}
                      </div>
                    </div>
                    <div>
                      <strong style={{ color: '#1e40af' }}>Buyer Email:</strong>
                      <div style={{ color: '#64748b', marginTop: 4 }}>
                        📧 {selectedOwner.buyRequests[0].buyer.email}
                      </div>
                    </div>
                  </div>
                  <div>
                    <div style={{ marginBottom: 12 }}>
                      <strong style={{ color: '#1e40af' }}>Sale Date:</strong>
                      <div style={{ fontSize: 16, fontWeight: 600, color: '#1e293b', marginTop: 4 }}>
                        📅 {new Date(selectedOwner.buyRequests[0].completedAt).toLocaleDateString()}
                      </div>
                    </div>
                    {selectedOwner.buyRequests[0].buyerMessage && (
                      <div>
                        <strong style={{ color: '#1e40af' }}>Buyer Message:</strong>
                        <div style={{ 
                          color: '#64748b', 
                          marginTop: 4, 
                          background: 'rgba(255,255,255,0.7)',
                          padding: 12,
                          borderRadius: 8,
                          fontSize: 14,
                          lineHeight: 1.5
                        }}>
                          "{selectedOwner.buyRequests[0].buyerMessage}"
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Close Button */}
            <div style={{ textAlign: 'center', marginTop: 32 }}>
              <button
                onClick={() => setSelectedOwner(null)}
                style={{
                  background: 'linear-gradient(135deg, #667eea, #764ba2)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: 15,
                  padding: '14px 32px',
                  fontSize: 16,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  boxShadow: '0 8px 20px rgba(102,126,234,0.3)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 12px 30px rgba(102,126,234,0.4)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 8px 20px rgba(102,126,234,0.3)';
                }}
              >
                Close Details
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
};

export default AdminOwnerManagement;