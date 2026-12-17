import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: {
      main: '#d6533c',
    },
    secondary: {
      main: '#57836c',
    },
    background: {
      default: '#f0f3f8',
      paper: '#f8faff',
    },
    text: {
      primary: '#202b25',
      secondary: '#66716a',
    },
  },
  typography: {
    fontFamily: '"Space Grotesk", ui-sans-serif, system-ui, sans-serif',
    h1: {
      fontFamily: '"Space Grotesk", ui-sans-serif, system-ui, sans-serif',
      fontSize: '2.5rem',
      fontWeight: 300,
      lineHeight: 1,
      letterSpacing: '0.02em',
    },
  },
});
