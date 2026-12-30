import { CssBaseline, ThemeProvider } from '@mui/material';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { store } from './app/store';
import { AppSnackbar } from './components/notifications/AppSnackbar';
import { useAuthInit } from './hooks/useAuthInit';
import { AppRouter } from './routes/AppRouter';
import { appTheme } from './theme/theme';

function AppContent() {
  useAuthInit();

  return (
    <>
      <AppRouter />
      <AppSnackbar />
    </>
  );
}

export function App() {
  return (
    <Provider store={store}>
      <ThemeProvider theme={appTheme}>
        <CssBaseline />
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  );
}

export default App;
