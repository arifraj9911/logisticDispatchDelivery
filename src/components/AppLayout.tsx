import { Box, Container } from '@mui/material';
import type { ReactNode } from 'react';
import { Navbar } from '@/components/Navbar';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Navbar />
      <Container
        component="main"
        maxWidth="xl"
        sx={{
          flexGrow: 1,
          py: { xs: 2.5, sm: 3.5 },
        }}
      >
        {children}
      </Container>
    </Box>
  );
}
