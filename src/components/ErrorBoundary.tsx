import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import { Box, Button, Card, CardContent, Container, Stack, Typography } from '@mui/material';
import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[ErrorBoundary] Uncaught error:', error, info.componentStack);
  }

  private handleReload = () => {
    window.location.reload();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <Box
          sx={{
            minHeight: '100vh',
            display: 'grid',
            placeItems: 'center',
            bgcolor: 'background.default',
            p: 2,
          }}
        >
          <Container maxWidth="xs">
            <Card>
              <CardContent sx={{ p: 4, textAlign: 'center' }}>
                <Stack spacing={2} sx={{ alignItems: 'center' }}>
                  <ErrorOutlineOutlinedIcon color="error" sx={{ fontSize: 44 }} />
                  <Typography variant="h4" component="h1">
                    Something went wrong
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {this.state.message}
                  </Typography>
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<RefreshOutlinedIcon fontSize="small" />}
                    onClick={this.handleReload}
                  >
                    Reload Application
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Container>
        </Box>
      );
    }

    return this.props.children;
  }
}
