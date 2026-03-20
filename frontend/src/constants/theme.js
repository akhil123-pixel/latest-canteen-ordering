export const THEME = {
  colors: {
    primary: '#6C63FF',
    primaryLighter: '#A78BFA',
    accent: '#FF6584',
    background: '#F7F8FC',
    surface: '#FFFFFF',
    textPrimary: '#1F2937',
    textSecondary: '#6B7280',
    border: '#E5E7EB',
    
    // Status colors
    status: {
      placed: '#9CA3AF',      // grey
      preparing: '#F59E0B',   // amber
      ready: '#22C55E',       // green
      collected: '#059669',   // muted green
      cancelled: '#EF4444'    // red
    },
    
    // Category specific colors matching tags
    categories: {
      Fastfood: '#8B5CF6',    // purple
      Drinks: '#3B82F6',      // blue
      Snacks: '#F97316'       // orange
    }
  },
  typography: {
    fontFamily: '"Inter", sans-serif'
  },
  effects: {
    cardShadow: '0 2px 12px rgba(0,0,0,0.07)',
    transition: 'all 0.2s ease'
  }
};
