import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import {
  Alert,
  AppBar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Snackbar,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { APP_ROUTES, ROLE_LABELS } from '@/constants/auth';
import { mapFirebaseAuthError, signOutCurrentUser } from '@/services/authService';
import { clearAuth } from '@/store/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCurrentUser } from '@/store/selectors';

export function Navbar() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const currentUser = useAppSelector(selectCurrentUser);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const isAdmin = currentUser?.role === 'admin';

  const handleLogout = async () => {
    setLoggingOut(true);
    setLogoutError(null);
    try {
      await signOutCurrentUser();
      dispatch(clearAuth());
      navigate(APP_ROUTES.LOGIN, { replace: true });
    } catch (error) {
      setLogoutError(mapFirebaseAuthError(error));
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <>
      <AppBar
        position="sticky"
        sx={{
          bgcolor: isAdmin ? 'primary.main' : 'secondary.dark',
          color: 'primary.contrastText',
        }}
      >
        <Toolbar sx={{ gap: 2, minHeight: { xs: 60, sm: 64 } }}>
          <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', minWidth: 0 }}>
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: 1.5,
                bgcolor: 'rgba(255, 255, 255, 0.16)',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <LocalShippingOutlinedIcon fontSize="small" />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="subtitle1"
                noWrap
                sx={{ fontWeight: 700, lineHeight: 1.2, color: 'inherit' }}
              >
                Dispatch Console
              </Typography>
              <Typography
                variant="caption"
                noWrap
                sx={{ display: { xs: 'none', sm: 'block' }, opacity: 0.85, color: 'inherit' }}
              >
                Logistics &amp; Delivery Route Dispatch
              </Typography>
            </Box>
          </Stack>

          <Box sx={{ flexGrow: 1 }} />

          {currentUser && (
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', minWidth: 0 }}>
              <Chip
                label={ROLE_LABELS[currentUser.role]}
                size="small"
                sx={{
                  bgcolor: 'rgba(255, 255, 255, 0.18)',
                  color: 'inherit',
                  border: '1px solid rgba(255, 255, 255, 0.28)',
                  display: { xs: 'none', md: 'inline-flex' },
                }}
              />
              <Typography
                variant="body2"
                noWrap
                title={currentUser.email}
                sx={{
                  color: 'inherit',
                  opacity: 0.92,
                  maxWidth: { xs: 140, sm: 220 },
                  display: { xs: 'none', sm: 'block' },
                }}
              >
                {currentUser.email}
              </Typography>
              <Button
                variant="outlined"
                color="inherit"
                size="small"
                disabled={loggingOut}
                onClick={() => void handleLogout()}
                startIcon={
                  loggingOut ? (
                    <CircularProgress size={14} color="inherit" />
                  ) : (
                    <LogoutOutlinedIcon fontSize="small" />
                  )
                }
                sx={{
                  borderColor: 'rgba(255, 255, 255, 0.4)',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  '&:hover': {
                    borderColor: '#FFFFFF',
                    bgcolor: 'rgba(255, 255, 255, 0.1)',
                  },
                }}
              >
                Logout
              </Button>
            </Stack>
          )}
        </Toolbar>
      </AppBar>

      <Snackbar
        open={Boolean(logoutError)}
        autoHideDuration={5000}
        onClose={() => setLogoutError(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="error" onClose={() => setLogoutError(null)} variant="filled">
          {logoutError}
        </Alert>
      </Snackbar>
    </>
  );
}
