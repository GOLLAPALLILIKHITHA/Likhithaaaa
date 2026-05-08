interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  dark?: boolean;
}

export default function Logo({ size = 'md', dark = false }: LogoProps) {
  const sizes = { sm: { img: 28, text: 18, sub: 9 }, md: { img: 36, text: 22, sub: 10 }, lg: { img: 48, text: 28, sub: 11 } };
  const s = sizes[size];

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      {/* CSS-based logo icon as primary, with image fallback */}
      <div 
        style={{ 
          width: s.img, 
          height: s.img, 
          background: 'linear-gradient(135deg, #f97316 0%, #1e3a8a 100%)',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontWeight: 'bold',
          fontSize: s.img * 0.4,
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}
      >
        🏠
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
        <span style={{ fontSize: s.text, fontWeight: 900, letterSpacing: '-0.5px' }}>
          <span style={{ color: '#f97316' }}>INFRA</span>
          <span style={{ color: '#1e3a8a' }}>ALL</span>
        </span>
        <span style={{ fontSize: s.sub, color: dark ? '#64748b' : '#94a3b8', letterSpacing: '0.5px' }}>INDIA'S MARKETPLACE</span>
      </div>
    </div>
  );
}

