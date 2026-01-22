import forms from '@tailwindcss/forms'
import colors from 'tailwindcss/colors'

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: colors.teal,
        secondary: colors.amber,
        accent: colors.indigo,
        success: colors.green,
        warning: colors.amber,
        danger: colors.rose,
        gray: colors.gray,
      }
    },
  },
  plugins: [
    forms,
  ],
}
