/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        border: '#e5e7eb',
        background: '#ffffff',
        foreground: '#1f2937',
        judiciary: {
          50: '#f0f9f9',
          100: '#d9f0f0',
          200: '#b8e0e0',
          300: '#8cc9c9',
          400: '#5aabab',
          500: '#3f8f8f',
          600: '#2d6b6b',
          700: '#1f4d4d',
          800: '#1a3f3f',
          900: '#183535',
          950: '#0a1f1f',
        },
        gold: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
          950: '#451a03',
        },
        teal: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
          950: '#042f2e',
        },
        mint: {
          50: '#f0fdf9',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        }
      },
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'judiciary': '0 4px 6px -1px rgba(63, 143, 143, 0.1), 0 2px 4px -1px rgba(63, 143, 143, 0.06)',
        'judiciary-lg': '0 10px 15px -3px rgba(63, 143, 143, 0.1), 0 4px 6px -2px rgba(63, 143, 143, 0.05)',
      }
    },
  },
  plugins: [],
}