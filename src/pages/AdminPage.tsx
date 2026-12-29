import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import SwapHorizOutlinedIcon from '@mui/icons-material/SwapHorizOutlined';
import TableChartOutlinedIcon from '@mui/icons-material/TableChartOutlined';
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
import { DispatchBoard } from '@/components/admin/DispatchBoard';
import { MasterShipmentTable } from '@/components/admin/MasterShipmentTable';
import { ShipmentManifestDrawer } from '@/components/admin/ShipmentManifestDrawer';
import { AppLayout } from '@/components/AppLayout';
import { DEMO_ACCOUNTS, ROLE_LABELS } from '@/constants/auth';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectAllShipments,
  selectCurrentUser,
  selectDriverQueueById,
  selectShipmentsError,
  selectShipmentsStatus,
  selectUnassignedShipments,
  selectUniqueCities,
} from '@/store/selectors';
import {
  assignShipmentToDriver,
  fetchInitialShipments,
  unassignShipment,
  updateShipmentPriority,
  updateShipmentStatus,
} from '@/store/shipmentsSlice';
import type { Shipment, ShipmentPriority, ShipmentStatus } from '@/types/shipment';

interface ToastState {
  message: string;
  severity: 'success' | 'info' | 'warning';
}

export function AdminPage() {
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector(selectCurrentUser);
  const allShipments = useAppSelector(selectAllShipments);
  const unassignedShipments = useAppSelector(selectUnassignedShipments);
  const driverQueue = useAppSelector((state) =>
    selectDriverQueueById(state, DEMO_ACCOUNTS.DRIVER_EMAIL),
  );
  const uniqueCities = useAppSelector(selectUniqueCities);
  const loadStatus = useAppSelector(selectShipmentsStatus);
  const loadError = useAppSelector(selectShipmentsError);

  const [selectedShipmentId, setSelectedShipmentId] = useState<number | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const selectedShipment =
    selectedShipmentId !== null
      ? (allShipments.find((s) => s.id === selectedShipmentId) ?? null)
      : null;

  const deliveredCount = allShipments.filter((s) => s.status === 'Delivered').length;
  const failedCount = allShipments.filter((s) => s.status === 'Failed').length;

  const handleAssign = (shipment: Shipment) => {
    dispatch(
      assignShipmentToDriver({
        shipmentId: shipment.id,
        driverId: DEMO_ACCOUNTS.DRIVER_EMAIL,
      }),
    );
    setToast({
      message: `${shipment.trackingId} assigned to ${DEMO_ACCOUNTS.DRIVER_EMAIL}.`,
      severity: 'success',
    });
  };

  const handleUnassign = (shipment: Shipment) => {
    dispatch(unassignShipment(shipment.id));
    setToast({
      message: `${shipment.trackingId} returned to Unassigned Pool.`,
      severity: 'info',
    });
  };

  const handlePriorityChange = (shipmentId: number, priority: ShipmentPriority) => {
    dispatch(updateShipmentPriority({ id: shipmentId, priority }));
    setToast({ message: `Priority updated to ${priority}.`, severity: 'info' });
  };

  const handleStatusChange = (shipmentId: number, status: ShipmentStatus) => {
    const shipment = allShipments.find((item) => item.id === shipmentId);
    if (!shipment) return;

    if (status === 'Out for Delivery' && shipment.assignedDriverId === null) {
      dispatch(
        assignShipmentToDriver({
          shipmentId,
          driverId: DEMO_ACCOUNTS.DRIVER_EMAIL,
        }),
      );
      setToast({
        message: `${shipment.trackingId} set to Out for Delivery and assigned to ${DEMO_ACCOUNTS.DRIVER_EMAIL}.`,
        severity: 'success',
      });
      return;
    }

    dispatch(updateShipmentStatus({ id: shipmentId, status }));
    setToast({
      message:
        status === 'Unassigned'
          ? `${shipment.trackingId} returned to Unassigned Pool.`
          : `${shipment.trackingId} status updated to ${status}.`,
      severity: 'info',
    });
  };

  return (
    <AppLayout>
      <Stack spacing={3.5}>
        {/* Page Header */}
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={1.5}
          sx={{ alignItems: { xs: 'flex-start', md: 'center' }, justifyContent: 'space-between' }}
        >
          <Box>
            <Stack
              direction="row"
              spacing={1}
              useFlexGap
              sx={{ alignItems: 'center', flexWrap: 'wrap' }}
            >
              <Typography variant="h2" component="h1">
                Dispatch Manager Console
              </Typography>
              <Chip label={ROLE_LABELS.admin} color="primary" size="small" />
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Signed in as <strong>{currentUser?.email}</strong> &middot; Assign routes, manage
              priorities, and track delivery status in real time.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
            <Chip
              label={`Total: ${allShipments.length}`}
              size="small"
              variant="outlined"
              className="tabular-nums"
            />
            <Chip
              label={`Unassigned: ${unassignedShipments.length}`}
              size="small"
              color="primary"
              variant="outlined"
              className="tabular-nums"
            />
            <Chip
              label={`Driver Queue: ${driverQueue.length}`}
              size="small"
              color="secondary"
              variant="outlined"
              className="tabular-nums"
            />
            <Chip
              label={`Delivered: ${deliveredCount}`}
              size="small"
              color="success"
              variant="outlined"
              className="tabular-nums"
            />
            {failedCount > 0 && (
              <Chip
                label={`Failed: ${failedCount}`}
                size="small"
                color="error"
                className="tabular-nums"
              />
            )}
          </Stack>
        </Stack>

        {/* Loading & Error States */}
        {loadStatus === 'loading' && allShipments.length === 0 && (
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', py: 4 }}>
            <CircularProgress size={22} color="primary" />
            <Typography variant="body2" color="text.secondary">
              Loading shipments and driver queues…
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

        {/* Split-Screen Drag-and-Drop Dispatch Board */}
        <Stack spacing={1.5}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <SwapHorizOutlinedIcon color="primary" fontSize="small" />
            <Typography variant="h4" component="h2">
              Dispatch Assignment Board
            </Typography>
          </Stack>

          <DispatchBoard
            unassignedShipments={unassignedShipments}
            driverQueue={driverQueue}
            onAssign={handleAssign}
            onUnassign={handleUnassign}
          />
        </Stack>

        {/* Master Shipment Table */}
        <Stack spacing={1.5}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <TableChartOutlinedIcon color="primary" fontSize="small" />
            <Typography variant="h4" component="h2">
              Master Shipment Table
            </Typography>
          </Stack>

          <MasterShipmentTable
            shipments={allShipments}
            uniqueCities={uniqueCities}
            onPriorityChange={handlePriorityChange}
            onStatusChange={handleStatusChange}
            onViewCart={(shipment) => setSelectedShipmentId(shipment.id)}
          />
        </Stack>
      </Stack>

      <ShipmentManifestDrawer
        shipment={selectedShipment}
        onClose={() => setSelectedShipmentId(null)}
      />

      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={3200}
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

export default AdminPage;
