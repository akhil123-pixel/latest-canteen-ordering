/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        primary: '#6C63FF',
        primaryDark: '#564fc4',
        accent: '#FF6584',
        accentDark: '#e55a76',
        background: '#F7F8FC',
        surface: '#FFFFFF',
        success: '#22C55E',
        warning: '#F59E0B',
        error: '#EF4444',
        textPrimary: '#1F2937',
        textSecondary: '#6B7280',
        textMuted: '#9CA3AF',
        border: 'rgba(0,0,0,0.07)'
      },
      boxShadow: {
        'card': '0 2px 12px rgba(0,0,0,0.07)',
        'float': '0 10px 25px rgba(108, 99, 255, 0.25)'
      },
      borderRadius: {
        'card': '12px',
        'btn': '8px',
        'pill': '999px'
      },
      transitionProperty: {
        'all': 'all'
      },
      transitionDuration: {
        'DEFAULT': '200ms'
      },
      transitionTimingFunction: {
        'DEFAULT': 'ease'
      }
    },
  },
  plugins: [],
}
