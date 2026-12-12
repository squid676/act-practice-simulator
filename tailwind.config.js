/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        utd: {
          header: '#1C3245',
          page: '#E9ECEF',
          text: '#212529',
          muted: '#4A4F54',
          subtle: '#6E757C',
          rule: '#DEE2E6',
          label: '#C9CFD4',
          danger: '#932F1F',
          navy: '#142533',
          railActive: '#323639',
          idxHead: '#E8EEF5',
          idxCurrent: '#FFF2CF',
          idxCard: '#F8F9FA',
          refHl: '#FFFF7B',
          userHl: '#87CEEB',
        },
        gw: {
          bg: '#F4F4F4',
          navy: '#1B2A57',
          red: '#C8102E',
          blue: '#2D6FA3',
          green: '#2E7D1F',
        },
      },
      fontFamily: {
        utd: ['Calibri', 'Arial', '"Microsoft YaHei"', 'sans-serif'],
        gw: ['Montserrat', '"Avenir Next"', '"Helvetica Neue"', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
