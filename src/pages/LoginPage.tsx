import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Divider,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useRef, useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { FullScreenLoader } from "@/components/FullScreenLoader";
import { DEMO_ACCOUNTS, getDefaultRouteForRole } from "@/constants/auth";
import {
  getFirebaseConfigurationError,
  mapFirebaseAuthError,
  signInWithEmail,
} from "@/services/authService";
import {
  clearAuthError,
  setAuthError,
  setAuthLoading,
  setAuthUser,
} from "@/store/authSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectAuthState } from "@/store/selectors";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FieldErrors {
  email?: string;
  password?: string;
}

export function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const {
    user,
    isInitialized,
    loading,
    error: authError,
  } = useAppSelector(selectAuthState);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const passwordInputRef = useRef<HTMLInputElement>(null);
  const configError = getFirebaseConfigurationError();

  if (!isInitialized) {
    return <FullScreenLoader message="Initializing authentication…" />;
  }

  if (user) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
  }

  const validateForm = (): boolean => {
    const errors: FieldErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = "Email address is required.";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = "Enter a valid email address.";
    }

    if (!password) {
      errors.password = "Password is required.";
    } else if (password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    dispatch(clearAuthError());

    if (!validateForm()) {
      return;
    }

    dispatch(setAuthLoading(true));
    try {
      const authenticatedUser = await signInWithEmail(email, password);
      dispatch(setAuthUser(authenticatedUser));
      navigate(getDefaultRouteForRole(authenticatedUser.role), {
        replace: true,
      });
    } catch (error) {
      dispatch(setAuthError(mapFirebaseAuthError(error)));
    }
  };

  const handleFillDemoEmail = (demoEmail: string) => {
    setEmail(demoEmail);
    setFieldErrors((prev) => ({ ...prev, email: undefined }));
    dispatch(clearAuthError());
    passwordInputRef.current?.focus();
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        py: 4,
        px: 2,
        background:
          "linear-gradient(135deg, #F1F5F9 0%, #E2E8F0 50%, #F0FDFA 100%)",
      }}
    >
      <Container maxWidth="xs">
        <Card sx={{ boxShadow: "0 12px 32px rgba(15, 23, 42, 0.08)" }}>
          <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
            <Stack spacing={3}>
              <Stack
                spacing={1.25}
                sx={{ alignItems: "center", textAlign: "center" }}
              >
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2.5,
                    bgcolor: "primary.main",
                    color: "primary.contrastText",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <LocalShippingOutlinedIcon />
                </Box>
                <Box>
                  <Typography variant="h3" component="h1">
                    Dispatch Console
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 0.5 }}
                  >
                    Sign in to access your dispatch or driver route workspace
                  </Typography>
                </Box>
              </Stack>

              {configError && <Alert severity="warning">{configError}</Alert>}

              {authError && (
                <Alert
                  severity="error"
                  onClose={() => dispatch(clearAuthError())}
                >
                  {authError}
                </Alert>
              )}

              <Box
                component="form"
                noValidate
                onSubmit={(e) => void handleSubmit(e)}
              >
                <Stack spacing={2}>
                  <TextField
                    label="Email Address"
                    type="email"
                    autoComplete="email"
                    fullWidth
                    required
                    disabled={loading}
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (fieldErrors.email) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          email: undefined,
                        }));
                      }
                    }}
                    error={Boolean(fieldErrors.email)}
                    helperText={fieldErrors.email}
                  />

                  <TextField
                    label="Password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    fullWidth
                    required
                    disabled={loading}
                    inputRef={passwordInputRef}
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      if (fieldErrors.password) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          password: undefined,
                        }));
                      }
                    }}
                    error={Boolean(fieldErrors.password)}
                    helperText={fieldErrors.password}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              aria-label={
                                showPassword ? "Hide password" : "Show password"
                              }
                              onClick={() => setShowPassword((prev) => !prev)}
                              edge="end"
                              size="small"
                            >
                              {showPassword ? (
                                <VisibilityOffOutlinedIcon fontSize="small" />
                              ) : (
                                <VisibilityOutlinedIcon fontSize="small" />
                              )}
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                  />

                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    size="large"
                    fullWidth
                    disabled={loading || Boolean(configError)}
                    sx={{ py: 1.25 }}
                  >
                    {loading ? (
                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{ alignItems: "center" }}
                      >
                        <CircularProgress size={18} color="inherit" />
                        <span>Signing In…</span>
                      </Stack>
                    ) : (
                      "Sign In"
                    )}
                  </Button>
                </Stack>
              </Box>

              <Divider>
                <Typography variant="caption" color="text.secondary">
                  Quick Demo Accounts
                </Typography>
              </Divider>

              <Stack spacing={1.25}>
                <Button
                  variant="outlined"
                  color="primary"
                  fullWidth
                  disabled={loading}
                  startIcon={
                    <AdminPanelSettingsOutlinedIcon fontSize="small" />
                  }
                  onClick={() => handleFillDemoEmail(DEMO_ACCOUNTS.ADMIN_EMAIL)}
                >
                  Fill Admin Demo
                </Button>
                <Button
                  variant="outlined"
                  color="secondary"
                  fullWidth
                  disabled={loading}
                  startIcon={<LocalShippingOutlinedIcon fontSize="small" />}
                  onClick={() =>
                    handleFillDemoEmail(DEMO_ACCOUNTS.DRIVER_EMAIL)
                  }
                >
                  Fill Driver Demo
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}

export default LoginPage;
