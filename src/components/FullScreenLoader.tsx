import { Box, CircularProgress, Stack, Typography } from '@mui/material';

interface FullScreenLoaderProps {
  message?: string;
}

export function FullScreenLoader({ message = 'Loading…' }: FullScreenLoaderProps) {
  return (
    <Box
      role="status"
      aria-live="polite"
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        bgcolor: 'background.default',
      }}
    >
      <Stack spacing={2} sx={{ alignItems: 'center' }}>
        <CircularProgress color="primary" size={36} />
        <Typography variant="body2" color="text.secondary">
          {message}
        </Typography>
      </Stack>
    </Box>
  );
}
