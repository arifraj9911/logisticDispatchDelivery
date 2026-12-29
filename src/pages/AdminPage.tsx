import { Card, CardContent, Chip, Stack, Typography } from '@mui/material';
import { AppLayout } from '@/components/AppLayout';
import { ROLE_LABELS } from '@/constants/auth';
import { useAppSelector } from '@/store/hooks';
import { selectCurrentUser } from '@/store/selectors';

export function AdminPage() {
  const currentUser = useAppSelector(selectCurrentUser);

  return (
    <AppLayout>
      <Card>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Stack spacing={1.5} sx={{ alignItems: 'flex-start' }}>
            <Chip label={ROLE_LABELS.admin} color="primary" size="small" />
            <Typography variant="h3" component="h1">
              Dispatch Manager Console
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Signed in as <strong>{currentUser?.email}</strong>. Route guard verified for{' '}
              <code>/admin</code>. Phase 5 will add the split-screen drag-and-drop dispatch board
              and high-density master shipment table.
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    </AppLayout>
  );
}

export default AdminPage;
