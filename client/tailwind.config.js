/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#080F20',
          900: '#101B35',
          800: '#172A4D',
          700: '#1F3A68',
        },
        brand: {
          blue: '#397BFF',
          violet: '#7955FF',
          surface: '#F7F9FC',
          ink: '#172033',
          muted: '#718096',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 20px 50px -12px rgba(8, 15, 32, 0.35)',
        card: '0 10px 35px -10px rgba(16, 27, 53, 0.08)',
        glow: '0 0 40px -8px rgba(57, 123, 255, 0.45)',
      },
      backgroundImage: {
        'hero-mesh':
          'radial-gradient(circle at 18% 20%, rgba(57, 123, 255, 0.24), transparent 42%), radial-gradient(circle at 82% 22%, rgba(121, 85, 255, 0.22), transparent 45%), radial-gradient(circle at 50% 85%, rgba(57, 123, 255, 0.14), transparent 50%)',
      },
    },
  },
  plugins: [],
};
