import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { User, CreditCard, Heart, MessageSquare, Settings, ArrowLeft, Calendar, CheckCircle, XCircle, Home, Clock, ShoppingCart, FileText, AlertCircle } from 'lucide-react';
import api from '../api';
import UserRentalDashboard from '../components/UserRentalDashboard';
import MonthlyPayments from '../components/MonthlyPayments';

interface Subscription {
  id: number;
  packageType: string;
  amount: number;
  startDate: string;
  endDate: string;
  status: string;
  createdAt: string;
}

interface Purchase {
  id: number;
  status: string;
  documentStatus: string;
  totalAmount: number;
  paymentStatus: string;
  createdAt: string;
  item: {
    id: number;
    title: string;
    category: string;
    price: number;
    images: string[];
    location: string;
    city: string;
  };
}

export default function UserAccountPage() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'subscriptions');
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [activeSubscription, setActiveSubscription] = useState<Subscription | null>(null);
  const [visitBookings, setVisitBookings] = useState<any[]>([]);
  const [rentals, setRentals] = useState<any[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [buyRequests, setBuyRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  useEffect(() => {
    fetchSubscriptions();
    fetchVisitBookings();
    fetchRentals();
    fetchPurchases();
    fetchBuyRequests();
  }, []);

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      const [subsRes, activeRes] = await Promise.all([
        api.get('/payment/subscriptions'),
        api.get('/payment/active-subscription')
      ]);
      
      setSubscriptions(subsRes.data);
      if (activeRes.data.hasActiveSubscription) {
        setActiveSubscription(activeRes.data.subscription);
      }
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchVisitBookings = async () => {
    try {
      const { data } = await api.get('/visit-bookings/my-bookings');
      setVisitBookings(data);
    } catch (error) {
      console.error('Error fetching visit bookings:', error);
    }
  };

  const fetchRentals = async () => {
    try {
      const { data } = await api.get('/property-rentals/my-rentals');
      setRentals(data);
    } catch (error) {
      console.error('Error fetching rentals:', error);
    }
  };

  const fetchPurchases = async () => {
    try {
      const { data } = await api.get('/purchase/my-purchases');
      setPurchases(data.filter((p: Purchase) => p.item.category === 'property_sell'));
    } catch (error) {
      console.error('Error fetching purchases:', error);
    }
  };

  const fetchBuyRequests = async () => {
    try {
      const { data } = await api.get('/buy-requests/my-requests');
      setBuyRequests(data);
    } catch (error) {
      console.error('Error fetching buy requests:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getDaysRemaining = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const tabs = [
    { id: 'subscriptions', label: 'My Subscriptions', icon: CreditCard },
    { id: 'buy-requests', label: 'Buy Requests', icon: Home },
    { id: 'purchases', label: 'Property Purchases', icon: ShoppingCart },
    { id: 'visits', label: 'Visit Bookings', icon: Calendar },
    { id: 'rentals', label: 'My Rentals', icon: Home },
    { id: 'payments', label: 'Monthly Payments', icon: CreditCard },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const renderSubscriptions = () => (
    <div className="space-y-6">
      {/* Active Subscription Card */}
      {activeSubscription && (
        <div style={{
          background: 'linear-gradient(135deg, #059669, #047857)',
          borderRadius: 16,
          padding: 32,
          color: '#ffffff',
          boxShadow: '0 10px 30px rgba(5,150,105,0.3)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <CheckCircle size={32} />
            <div>
              <h3 style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>Active Subscription</h3>
              <p style={{ fontSize: 14, opacity: 0.9, margin: 0 }}>You're all set!</p>
            </div>
          </div>

          <div style={{ 
            background: 'rgba(255,255,255,0.15)', 
            borderRadius: 12, 
            padding: 24,
            backdropFilter: 'blur(10px)'
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
              <div>
                <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 4 }}>Package</div>
                <div style={{ fontSize: 20, fontWeight: 700 }}>{activeSubscription.packageType}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 4 }}>Valid Until</div>
                <div style={{ fontSize: 20, fontWeight: 700 }}>{formatDate(activeSubscription.endDate)}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 4 }}>Days Remaining</div>
                <div style={{ fontSize: 20, fontWeight: 700 }}>
                  {getDaysRemaining(activeSubscription.endDate)} days
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 20, display: 'flex', gap: 12 }}>
            <button
              onClick={() => navigate('/listings?category=services&city=Bangalore')}
              style={{
                background: '#ffffff',
                color: '#047857',
                border: 'none',
                padding: '12px 24px',
                borderRadius: 10,
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Browse Services
            </button>
          </div>
        </div>
      )}

      {/* No Active Subscription */}
      {!activeSubscription && !loading && (
        <div style={{
          background: '#fef3c7',
          border: '2px solid #fbbf24',
          borderRadius: 16,
          padding: 32,
          textAlign: 'center'
        }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📦</div>
          <h3 style={{ fontSize: 20, fontWeight: 700, color: '#92400e', marginBottom: 8 }}>
            No Active Subscription
          </h3>
          <p style={{ fontSize: 14, color: '#78350f', marginBottom: 20 }}>
            Subscribe to a service package to get exclusive benefits
          </p>
          <button
            onClick={() => navigate('/listings?category=services&city=Bangalore')}
            style={{
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              color: '#ffffff',
              border: 'none',
              padding: '14px 32px',
              borderRadius: 10,
              fontSize: 15,
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(245,158,11,0.4)'
            }}
          >
            View Packages
          </button>
        </div>
      )}

      {/* Subscription History */}
      <div style={{
        background: '#ffffff',
        borderRadius: 16,
        padding: 24,
        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
        border: '1px solid #e2e8f0'
      }}>
        <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b', marginBottom: 20 }}>
          Subscription History
        </h3>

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
        ) : subscriptions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
            <p>No subscription history yet</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {subscriptions.map((sub) => (
              <div
                key={sub.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: 16,
                  background: '#f8fafc',
                  borderRadius: 12,
                  border: '1px solid #e2e8f0'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    background: sub.status === 'active' ? 'linear-gradient(135deg, #10b981, #059669)' : '#94a3b8',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffffff'
                  }}>
                    {sub.status === 'active' ? <CheckCircle size={24} /> : <XCircle size={24} />}
                  </div>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 600, color: '#1e293b', marginBottom: 4 }}>
                      {sub.packageType} Package
                    </div>
                    <div style={{ fontSize: 13, color: '#64748b' }}>
                      {formatDate(sub.startDate)} - {formatDate(sub.endDate)}
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 18, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>
                    ₹{(sub.amount / 100).toLocaleString()}
                  </div>
                  <div style={{
                    fontSize: 11,
                    fontWeight: 600,
                    padding: '4px 10px',
                    borderRadius: 12,
                    background: sub.status === 'active' ? '#d1fae5' : '#f1f5f9',
                    color: sub.status === 'active' ? '#065f46' : '#64748b',
                    textTransform: 'capitalize'
                  }}>
                    {sub.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderVisitBookings = () => (
    <div style={{ background: '#ffffff', borderRadius: 16, padding: 24, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
      <h3 style={{ fontSize: 20, fontWeight: 700, color: '#1e293b', marginBottom: 20 }}>
        📅 My Visit Bookings
      </h3>
      {visitBookings.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>
          <Calendar size={48} style={{ margin: '0 auto 16px' }} />
          <p>No visit bookings yet</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {visitBookings.map((booking: any) => (
            <div key={booking.id} style={{
              padding: 20,
              background: '#f8fafc',
              borderRadius: 12,
              border: '1px solid #e2e8f0'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 12 }}>
                <div>
                  <h4 style={{ fontSize: 16, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>
                    {booking.listing?.title}
                  </h4>
                  <p style={{ fontSize: 13, color: '#64748b' }}>
                    {booking.listing?.location}, {booking.listing?.city}
                  </p>
                </div>
                <span style={{
                  padding: '4px 12px',
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: 600,
                  background: booking.status === 'confirmed' ? '#d1fae5' : booking.status === 'pending' ? '#fef3c7' : '#fee2e2',
                  color: booking.status === 'confirmed' ? '#065f46' : booking.status === 'pending' ? '#92400e' : '#991b1b'
                }}>
                  {booking.status}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 24, fontSize: 14 }}>
                <div>
                  <span style={{ color: '#64748b' }}>Date: </span>
                  <span style={{ fontWeight: 600, color: '#1e293b' }}>
                    {new Date(booking.visitDate).toLocaleDateString()}
                  </span>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Time: </span>
                  <span style={{ fontWeight: 600, color: '#1e293b' }}>
                    {booking.timeSlot} {booking.specificTime && `- ${booking.specificTime}`}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderRentals = () => (
    <div style={{ background: '#ffffff', borderRadius: 16, padding: 24, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
      <h3 style={{ fontSize: 20, fontWeight: 700, color: '#1e293b', marginBottom: 20 }}>
        🏠 My Rented Properties
      </h3>
      {rentals.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>
          <Home size={48} style={{ margin: '0 auto 16px' }} />
          <p>No rented properties yet</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 20 }}>
          {rentals.map((rental: any) => (
            <div key={rental.id} style={{
              padding: 24,
              background: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)',
              borderRadius: 16,
              border: '2px solid #bae6fd'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                <div>
                  <h4 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>
                    {rental.property?.title}
                  </h4>
                  <p style={{ fontSize: 14, color: '#64748b' }}>
                    {rental.property?.location}, {rental.property?.city}
                  </p>
                </div>
                <span style={{
                  padding: '6px 16px',
                  borderRadius: 20,
                  fontSize: 13,
                  fontWeight: 700,
                  background: rental.status === 'active' ? '#10b981' : '#94a3b8',
                  color: '#ffffff'
                }}>
                  {rental.status}
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>Monthly Rent</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>
                    ₹{rental.monthlyRent?.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>Duration</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>
                    {rental.duration} {rental.durationType}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>End Date</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>
                    {new Date(rental.endDate).toLocaleDateString()}
                  </div>
                </div>
              </div>
              {rental.property?.seller && (
                <div style={{ padding: 12, background: 'rgba(255,255,255,0.7)', borderRadius: 8 }}>
                  <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>Managed by INFRAALL</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#1e293b' }}>
                    Contact us via chat for any queries
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderPurchases = () => {
    const getStatusColor = (status: string) => {
      switch (status) {
        case 'admin_review': return { bg: '#fef3c7', color: '#92400e', text: 'Under Review' };
        case 'approved': return { bg: '#dbeafe', color: '#1e40af', text: 'Approved' };
        case 'documents_required': return { bg: '#fed7d7', color: '#c53030', text: 'Documents Required' };
        case 'documents_submitted': return { bg: '#e9d5ff', color: '#7c3aed', text: 'Documents Submitted' };
        case 'documents_verified': return { bg: '#d1fae5', color: '#065f46', text: 'Completed' };
        case 'rejected': return { bg: '#fee2e2', color: '#991b1b', text: 'Rejected' };
        default: return { bg: '#f1f5f9', color: '#64748b', text: status };
      }
    };

    const getStatusIcon = (status: string) => {
      switch (status) {
        case 'admin_review': return <Clock size={16} />;
        case 'approved': return <CheckCircle size={16} />;
        case 'documents_required': return <AlertCircle size={16} />;
        case 'documents_submitted': return <FileText size={16} />;
        case 'documents_verified': return <CheckCircle size={16} />;
        case 'rejected': return <XCircle size={16} />;
        default: return <Clock size={16} />;
      }
    };

    return (
      <div style={{ background: '#ffffff', borderRadius: 16, padding: 24, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
        <h3 style={{ fontSize: 20, fontWeight: 700, color: '#1e293b', marginBottom: 20 }}>
          🏠 My Property Purchases
        </h3>
        {purchases.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>
            <ShoppingCart size={48} style={{ margin: '0 auto 16px' }} />
            <p>No property purchases yet</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {purchases.map((purchase) => {
              const statusInfo = getStatusColor(purchase.status);
              return (
                <div key={purchase.id} style={{
                  padding: 20,
                  background: '#f8fafc',
                  borderRadius: 12,
                  border: '1px solid #e2e8f0'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 12 }}>
                    <div style={{ display: 'flex', gap: 16 }}>
                      <img
                        src={purchase.item.images[0] || 'https://placehold.co/80x60/e5e7eb/6b7280?text=Property'}
                        alt={purchase.item.title}
                        style={{ width: 80, height: 60, objectFit: 'cover', borderRadius: 8 }}
                      />
                      <div>
                        <h4 style={{ fontSize: 16, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>
                          {purchase.item.title}
                        </h4>
                        <p style={{ fontSize: 13, color: '#64748b', marginBottom: 4 }}>
                          {purchase.item.location}, {purchase.item.city}
                        </p>
                        <p style={{ fontSize: 16, fontWeight: 600, color: '#059669' }}>
                          ₹{purchase.totalAmount.toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '6px 12px',
                        borderRadius: 20,
                        fontSize: 12,
                        fontWeight: 600,
                        background: statusInfo.bg,
                        color: statusInfo.color
                      }}>
                        {getStatusIcon(purchase.status)}
                        {statusInfo.text}
                      </span>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: 13, color: '#64748b' }}>
                      Purchased on {formatDate(purchase.createdAt)}
                    </div>
                    
                    {purchase.status === 'documents_required' && (
                      <button
                        onClick={() => navigate(`/purchase/${purchase.id}/documents`)}
                        style={{
                          padding: '8px 16px',
                          background: 'linear-gradient(135deg, #dc2626, #b91c1c)',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: 8,
                          fontSize: 13,
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4
                        }}
                      >
                        <FileText size={14} />
                        Submit Documents
                      </button>
                    )}
                    
                    {['documents_submitted', 'documents_verified'].includes(purchase.status) && (
                      <button
                        onClick={() => navigate(`/purchase/${purchase.id}/documents`)}
                        style={{
                          padding: '8px 16px',
                          background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: 8,
                          fontSize: 13,
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4
                        }}
                      >
                        <FileText size={14} />
                        View Documents
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderBuyRequests = () => {
    const getStatusColor = (status: string) => {
      switch (status) {
        case 'pending': return { bg: '#fef3c7', color: '#92400e', text: 'Pending Review' };
        case 'approved': return { bg: '#dbeafe', color: '#1e40af', text: 'Approved' };
        case 'completed': return { bg: '#d1fae5', color: '#065f46', text: 'Completed' };
        case 'rejected': return { bg: '#fee2e2', color: '#991b1b', text: 'Rejected' };
        default: return { bg: '#f1f5f9', color: '#64748b', text: status };
      }
    };

    const getStatusIcon = (status: string) => {
      switch (status) {
        case 'pending': return <Clock size={16} />;
        case 'approved': return <CheckCircle size={16} />;
        case 'completed': return <CheckCircle size={16} />;
        case 'rejected': return <XCircle size={16} />;
        default: return <Clock size={16} />;
      }
    };

    return (
      <div style={{ background: '#ffffff', borderRadius: 16, padding: 24, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
        <h3 style={{ fontSize: 20, fontWeight: 700, color: '#1e293b', marginBottom: 20 }}>
          🏠 My Buy Requests
        </h3>
        {buyRequests.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>
            <Home size={48} style={{ margin: '0 auto 16px' }} />
            <p>No buy requests yet</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {buyRequests.map((request: any) => {
              const statusInfo = getStatusColor(request.status);
              return (
                <div key={request.id} style={{
                  padding: 20,
                  background: '#f8fafc',
                  borderRadius: 12,
                  border: '1px solid #e2e8f0'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 12 }}>
                    <div style={{ display: 'flex', gap: 16, flex: 1 }}>
                      <img
                        src={request.property?.images?.[0] || 'https://placehold.co/80x60/e5e7eb/6b7280?text=Property'}
                        alt={request.property?.title}
                        style={{ width: 80, height: 60, objectFit: 'cover', borderRadius: 8 }}
                      />
                      <div style={{ flex: 1 }}>
                        <h4 style={{ fontSize: 16, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>
                          {request.property?.title}
                        </h4>
                        <p style={{ fontSize: 13, color: '#64748b', marginBottom: 4 }}>
                          {request.property?.location}, {request.property?.city}
                        </p>
                        <p style={{ fontSize: 16, fontWeight: 600, color: '#059669', marginBottom: 8 }}>
                          ₹{request.property?.price?.toLocaleString()}
                        </p>
                        
                        {/* Property Owner Details */}
                        {request.property?.seller && (
                          <div style={{ 
                            background: '#f0f9ff', 
                            border: '1px solid #bae6fd', 
                            borderRadius: 6, 
                            padding: 8, 
                            marginTop: 8 
                          }}>
                            <p style={{ fontSize: 12, color: '#0369a1', margin: 0, fontWeight: 600 }}>
                              Property Owner: {request.property.seller.name}
                            </p>
                            <p style={{ fontSize: 11, color: '#0369a1', margin: 0 }}>
                              📞 {request.property.seller.phone} | 📧 {request.property.seller.email}
                            </p>
                          </div>
                        )}
                        
                        {/* Request Timeline */}
                        <div style={{ marginTop: 8, fontSize: 12, color: '#64748b' }}>
                          <p style={{ margin: 0 }}>📅 Requested: {formatDate(request.createdAt)}</p>
                          {request.approvedAt && (
                            <p style={{ margin: 0 }}>✅ Approved: {formatDate(request.approvedAt)}</p>
                          )}
                          {request.completedAt && (
                            <p style={{ margin: 0 }}>🎉 Completed: {formatDate(request.completedAt)}</p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '6px 12px',
                        borderRadius: 20,
                        fontSize: 12,
                        fontWeight: 600,
                        background: statusInfo.bg,
                        color: statusInfo.color
                      }}>
                        {getStatusIcon(request.status)}
                        {statusInfo.text}
                      </span>
                    </div>
                  </div>
                  
                  {request.buyerMessage && (
                    <div style={{ 
                      background: '#f0f9ff', 
                      border: '1px solid #bae6fd', 
                      borderRadius: 8, 
                      padding: 12, 
                      marginBottom: 12 
                    }}>
                      <p style={{ fontSize: 13, color: '#0369a1', margin: 0 }}>
                        <strong>Your Message:</strong> {request.buyerMessage}
                      </p>
                    </div>
                  )}

                  {request.adminNotes && (
                    <div style={{ 
                      background: '#fef3c7', 
                      border: '1px solid #fbbf24', 
                      borderRadius: 8, 
                      padding: 12, 
                      marginBottom: 12 
                    }}>
                      <p style={{ fontSize: 13, color: '#92400e', margin: 0 }}>
                        <strong>Admin Notes:</strong> {request.adminNotes}
                      </p>
                    </div>
                  )}

                  {request.agreementDocuments && request.agreementDocuments.length > 0 && (
                    <div style={{ 
                      background: '#d1fae5', 
                      border: '1px solid #86efac', 
                      borderRadius: 8, 
                      padding: 12, 
                      marginBottom: 12 
                    }}>
                      <p style={{ fontSize: 13, color: '#065f46', marginBottom: 8, fontWeight: 600 }}>
                        📄 Agreement Documents:
                      </p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {request.agreementDocuments.map((doc: any, index: number) => (
                          <a
                            key={index}
                            href={doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              padding: '4px 8px',
                              background: '#ffffff',
                              border: '1px solid #86efac',
                              borderRadius: 6,
                              fontSize: 12,
                              color: '#065f46',
                              textDecoration: 'none',
                              fontWeight: 500
                            }}
                          >
                            <FileText size={12} />
                            {doc.originalName || `Document ${index + 1}`}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: 13, color: '#64748b' }}>
                      Requested on {formatDate(request.createdAt)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'subscriptions':
        return renderSubscriptions();
      case 'buy-requests':
        return renderBuyRequests();
      case 'visits':
        return renderVisitBookings();
      case 'rentals':
        return <UserRentalDashboard />;
      case 'payments':
        return <MonthlyPayments />;
      case 'purchases':
        return renderPurchases();
      case 'wishlist':
        return (
          <div style={{ background: '#ffffff', borderRadius: 16, padding: 32, textAlign: 'center' }}>
            <Heart size={48} style={{ color: '#94a3b8', margin: '0 auto 16px' }} />
            <p style={{ color: '#64748b' }}>Your wishlist items will appear here</p>
          </div>
        );
      case 'messages':
        return (
          <div style={{ background: '#ffffff', borderRadius: 16, padding: 32, textAlign: 'center' }}>
            <MessageSquare size={48} style={{ color: '#94a3b8', margin: '0 auto 16px' }} />
            <p style={{ color: '#64748b' }}>Your messages will appear here</p>
          </div>
        );
      case 'settings':
        return (
          <div style={{ background: '#ffffff', borderRadius: 16, padding: 32, textAlign: 'center' }}>
            <Settings size={48} style={{ color: '#94a3b8', margin: '0 auto 16px' }} />
            <p style={{ color: '#64748b' }}>Account settings will appear here</p>
          </div>
        );
      default:
        return renderSubscriptions();
    }
  };

  return (
    <div style={{ background: 'linear-gradient(135deg, #fff7ed 0%, #fef3c7 50%, #fff7ed 100%)', minHeight: '100vh', padding: '40px 24px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        {/* Back Button */}
        <button 
          onClick={() => navigate('/')}
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 8, 
            color: '#92400e', 
            background: 'none', 
            border: 'none', 
            fontSize: 14, 
            fontWeight: 500, 
            cursor: 'pointer', 
            marginBottom: 24 
          }}
        >
          <ArrowLeft size={16} />
          Back to Home
        </button>

        {/* Header */}
        <div style={{
          background: '#ffffff',
          borderRadius: 20,
          padding: 32,
          marginBottom: 32,
          boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              fontSize: 32,
              fontWeight: 700
            }}>
              {user.name[0].toUpperCase()}
            </div>
            <div>
              <h1 style={{ fontSize: 28, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>
                {user.name}
              </h1>
              <p style={{ fontSize: 15, color: '#64748b', marginBottom: 8 }}>{user.email}</p>
              {activeSubscription && (
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  background: '#d1fae5',
                  color: '#065f46',
                  padding: '6px 12px',
                  borderRadius: 20,
                  fontSize: 13,
                  fontWeight: 600
                }}>
                  <CheckCircle size={14} />
                  {activeSubscription.packageType} Member
                </div>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 24 }}>
          {/* Sidebar */}
          <div style={{ width: 280, flexShrink: 0 }}>
            <div style={{
              background: '#ffffff',
              borderRadius: 16,
              padding: 16,
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              border: '1px solid #e2e8f0'
            }}>
              <nav style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: '12px 16px',
                        borderRadius: 10,
                        border: 'none',
                        background: activeTab === tab.id ? 'linear-gradient(135deg, #dbeafe, #bfdbfe)' : 'transparent',
                        color: activeTab === tab.id ? '#1e40af' : '#64748b',
                        fontSize: 15,
                        fontWeight: activeTab === tab.id ? 600 : 500,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        textAlign: 'left'
                      }}
                    >
                      <Icon size={20} />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div style={{ flex: 1 }}>
            {renderContent()}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
