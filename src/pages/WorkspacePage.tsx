import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import RouteOutlinedIcon from '@mui/icons-material/RouteOutlined';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { DriverKpiCards } from '@/components/workspace/DriverKpiCards';
import { DriverRouteList } from '@/components/workspace/DriverRouteList';
import { FailureReasonDialog } from '@/components/workspace/FailureReasonDialog';
import { ROLE_LABELS } from '@/constants/auth';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectActiveDriverKpis,
  selectActiveDriverQueue,
  selectCurrentUser,
  selectShipmentsError,
  selectShipmentsStatus,
} from '@/store/selectors';
import {
  fetchInitialShipments,
  reorderDriverRoute,
  updateShipmentStatus,
} from '@/store/shipmentsSlice';
import type { Shipment } from '@/types/shipment';

interface ToastState {
  message: string;
  severity: 'success' | 'info' | 'warning';
}

export function WorkspacePage() {
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector(selectCurrentUser);
  const driverQueue = useAppSelector(selectActiveDriverQueue);
  const kpis = useAppSelector(selectActiveDriverKpis);
  const loadStatus = useAppSelector(selectShipmentsStatus);
  const loadError = useAppSelector(selectShipmentsError);

  const [failingShipment, setFailingShipment] = useState<Shipment | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const handleReorder = (orderedIds: number[]) => {
    dispatch(reorderDriverRoute(orderedIds));
    setToast({ message: 'Route sequence updated.', severity: 'info' });
  };

  const handleDeliver = (shipment: Shipment) => {
    dispatch(updateShipmentStatus({ id: shipment.id, status: 'Delivered' }));
    setToast({
      message: `${shipment.trackingId} marked Delivered — COD collected.`,
      severity: 'success',
    });
  };

  const handleConfirmFail = (shipmentId: number, driverNote: string) => {
    const trackingId = failingShipment?.trackingId ?? `Shipment #${shipmentId}`;
    dispatch(updateShipmentStatus({ id: shipmentId, status: 'Failed', driverNote }));
    setFailingShipment(null);
    setToast({
      message: `${trackingId} marked Failed with driver note saved.`,
      severity: 'warning',
    });
  };

  return (
    <AppLayout>
      <Stack spacing={3}>
        {/* Page Header */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{ alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between' }}
        >
          <Box>
            <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
              <Typography variant="h2" component="h1">
                Delivery Driver Workspace
              </Typography>
              <Chip label={ROLE_LABELS.user} color="secondary" size="small" />
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Active route for <strong>{currentUser?.email}</strong> &middot; Drag handles to
              reorder your stops.
            </Typography>
          </Box>
        </Stack>

        {/* Loading & Error States */}
        {loadStatus === 'loading' && driverQueue.length === 0 && (
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', py: 4 }}>
            <CircularProgress size={22} color="secondary" />
            <Typography variant="body2" color="text.secondary">
              Loading your assigned delivery route…
            </Typography>
          </Stack>
        )}

        {loadStatus === 'failed' && loadError && (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                startIcon={<RefreshOutlinedIcon fontSize="small" />}
                onClick={() => void dispatch(fetchInitialShipments())}
              >
                Retry
              </Button>
            }
          >
            {loadError}
          </Alert>
        )}

        {/* Top KPI Cards */}
        <DriverKpiCards kpis={kpis} />

        {/* Route Sequence Section */}
        <Stack spacing={1.75}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <RouteOutlinedIcon color="secondary" fontSize="small" />
              <Typography variant="h4" component="h2">
                Route Sequence
              </Typography>
              <Chip
                label={`${driverQueue.length} stop${driverQueue.length === 1 ? '' : 's'}`}
                size="small"
                variant="outlined"
              />
            </Stack>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: { xs: 'none', sm: 'block' } }}
            >
              Changes persist automatically across reloads
            </Typography>
          </Stack>

          <DriverRouteList
            shipments={driverQueue}
            onReorder={handleReorder}
            onDeliver={handleDeliver}
            onFail={setFailingShipment}
          />
        </Stack>
      </Stack>

      <FailureReasonDialog
        open={Boolean(failingShipment)}
        shipment={failingShipment}
        onClose={() => setFailingShipment(null)}
        onConfirm={handleConfirmFail}
      />

      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={3500}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        {toast ? (
          <Alert severity={toast.severity} onClose={() => setToast(null)} variant="filled">
            {toast.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </AppLayout>
  );
}

export default WorkspacePage;
