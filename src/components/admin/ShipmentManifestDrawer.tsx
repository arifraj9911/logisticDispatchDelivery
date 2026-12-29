import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import {
  Alert,
  Box,
  Chip,
  Divider,
  Drawer,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { PRIORITY_CHIP_COLORS, STATUS_CHIP_COLORS } from '@/constants/shipmentStyles';
import type { Shipment } from '@/types/shipment';
import { formatCurrency } from '@/utils/formatters';

interface ShipmentManifestDrawerProps {
  shipment: Shipment | null;
  onClose: () => void;
}

interface DetailRowProps {
  label: string;
  value: string;
}

function DetailRow({ label, value }: DetailRowProps) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 500 }}>
        {value}
      </Typography>
    </Box>
  );
}

export function ShipmentManifestDrawer({ shipment, onClose }: ShipmentManifestDrawerProps) {
  const totalUnits = shipment
    ? shipment.products.reduce((sum, product) => sum + product.quantity, 0)
    : 0;

  return (
    <Drawer
      anchor="right"
      open={Boolean(shipment)}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            width: { xs: '100%', sm: 460 },
            display: 'flex',
            flexDirection: 'column',
          },
        },
      }}
    >
      {shipment && (
        <>
          <Box sx={{ px: 3, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
              <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
                <Inventory2OutlinedIcon color="primary" fontSize="small" />
                <Box>
                  <Typography variant="h4" className="tabular-nums">
                    {shipment.trackingId}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Shipment Manifest &amp; Cart Details
                  </Typography>
                </Box>
              </Stack>
              <IconButton aria-label="Close manifest drawer" onClick={onClose} size="small">
                <CloseOutlinedIcon fontSize="small" />
              </IconButton>
            </Stack>

            <Stack direction="row" spacing={1} useFlexGap sx={{ mt: 1.5, flexWrap: 'wrap' }}>
              <Chip
                label={shipment.status}
                color={STATUS_CHIP_COLORS[shipment.status]}
                size="small"
              />
              <Chip
                label={shipment.priority}
                color={PRIORITY_CHIP_COLORS[shipment.priority]}
                size="small"
                variant={shipment.priority === 'Standard' ? 'outlined' : 'filled'}
              />
              <Chip
                label={shipment.assignedDriverId ? `Driver: ${shipment.assignedDriverId}` : 'Unassigned'}
                size="small"
                variant="outlined"
              />
            </Stack>
          </Box>

          <Box sx={{ p: 3, flexGrow: 1, overflowY: 'auto' }}>
            <Stack spacing={2.5}>
              {shipment.driverNote && (
                <Alert
                  icon={<ErrorOutlineOutlinedIcon fontSize="inherit" />}
                  severity={shipment.status === 'Failed' ? 'error' : 'info'}
                >
                  <strong>Driver Note:</strong> {shipment.driverNote}
                </Alert>
              )}

              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1.25 }}>
                  Recipient &amp; Delivery Address
                </Typography>
                <Stack spacing={1.25}>
                  <DetailRow label="Recipient" value={shipment.recipientName} />
                  <DetailRow label="Company" value={shipment.companyName} />
                  <DetailRow label="Phone" value={shipment.phone} />
                  <DetailRow
                    label="Address"
                    value={`${shipment.streetAddress}, ${shipment.city}, ${shipment.state} ${shipment.postalCode}`}
                  />
                </Stack>
              </Box>

              <Divider />

              <Box>
                <Stack
                  direction="row"
                  sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1.25 }}
                >
                  <Typography variant="subtitle2">Parcel Products</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {shipment.products.length} line item{shipment.products.length === 1 ? '' : 's'} &middot;{' '}
                    {totalUnits} unit{totalUnits === 1 ? '' : 's'}
                  </Typography>
                </Stack>

                <TableContainer
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    overflowX: 'auto',
                  }}
                >
                  <Table size="small" aria-label={`Cart items for ${shipment.trackingId}`}>
                    <TableHead>
                      <TableRow>
                        <TableCell>Product</TableCell>
                        <TableCell align="right">Qty</TableCell>
                        <TableCell align="right">Price</TableCell>
                        <TableCell align="right">Total</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {shipment.products.map((product) => (
                        <TableRow key={product.id} sx={{ '&:last-child td': { borderBottom: 0 } }}>
                          <TableCell>{product.title}</TableCell>
                          <TableCell align="right" className="tabular-nums">
                            {product.quantity}
                          </TableCell>
                          <TableCell align="right" className="tabular-nums">
                            {formatCurrency(product.price)}
                          </TableCell>
                          <TableCell align="right" className="tabular-nums" sx={{ fontWeight: 600 }}>
                            {formatCurrency(product.total)}
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                        <TableCell colSpan={3} align="right" sx={{ fontWeight: 700 }}>
                          COD Total (Discounted)
                        </TableCell>
                        <TableCell align="right" className="tabular-nums" sx={{ fontWeight: 700 }}>
                          {formatCurrency(shipment.codTotal)}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            </Stack>
          </Box>
        </>
      )}
    </Drawer>
  );
}
