import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cinema: {
          DEFAULT: '#e50914',
          dark: '#b30710',
        },
      },
    },
  },
  plugins: [],
};

export default config;
