/** @type {import('tailwindcss').Config} */
module.exports = {
  // 'class' strategy: dark variants only apply when a .dark class is set on <html>,
  // never from the OS theme — keeps the store light like Flipkart/Amazon.
  darkMode: 'class',
  content: [
    "./src/**/*.{html,ts}"
  ],
  theme: {
    extend: {
      colors: {
        // Modern indigo brand scale (2026 refresh)
        primary: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81'
        },
        accent: {
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c'
        }
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 24, 40, 0.04), 0 1px 3px rgba(16, 24, 40, 0.08)',
        'card-hover': '0 12px 24px -8px rgba(79, 70, 229, 0.18), 0 4px 8px rgba(16, 24, 40, 0.06)'
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem'
      }
    }
  },
  plugins: [

  ]
};
