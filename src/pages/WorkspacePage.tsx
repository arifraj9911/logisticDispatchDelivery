import { Card, CardContent, Chip, Stack, Typography } from '@mui/material';
import { AppLayout } from '@/components/AppLayout';
import { ROLE_LABELS } from '@/constants/auth';
import { useAppSelector } from '@/store/hooks';
import { selectCurrentUser } from '@/store/selectors';

export function WorkspacePage() {
  const currentUser = useAppSelector(selectCurrentUser);

  return (
    <AppLayout>
      <Card>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Stack spacing={1.5} sx={{ alignItems: 'flex-start' }}>
            <Chip label={ROLE_LABELS.user} color="secondary" size="small" />
            <Typography variant="h3" component="h1">
              Delivery Driver Workspace
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Signed in as <strong>{currentUser?.email}</strong>. Route guard verified for{' '}
              <code>/workspace</code>. Phase 4 will add driver KPIs, drag-and-drop route ordering,
              expandable parcel manifests, and delivery actions.
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    </AppLayout>
  );
}

export default WorkspacePage;
