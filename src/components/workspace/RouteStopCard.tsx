import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import DragIndicatorOutlinedIcon from '@mui/icons-material/DragIndicatorOutlined';
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import ExpandLessOutlinedIcon from '@mui/icons-material/ExpandLessOutlined';
import ExpandMoreOutlinedIcon from '@mui/icons-material/ExpandMoreOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Collapse,
  Divider,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { PRIORITY_CHIP_COLORS, STATUS_CHIP_COLORS } from '@/constants/shipmentStyles';
import type { Shipment } from '@/types/shipment';
import { formatCurrency } from '@/utils/formatters';

interface RouteStopCardProps {
  shipment: Shipment;
  routeIndex: number;
  onDeliver: (shipment: Shipment) => void;
  onFail: (shipment: Shipment) => void;
}

export function RouteStopCard({ shipment, routeIndex, onDeliver, onFail }: RouteStopCardProps) {
  const [manifestOpen, setManifestOpen] = useState(false);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: shipment.id,
  });

  const isDelivered = shipment.status === 'Delivered';
  const isFailed = shipment.status === 'Failed';
  const fullAddress = `${shipment.streetAddress}, ${shipment.city}, ${shipment.state} ${shipment.postalCode}`;
  const totalItemUnits = shipment.products.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Card
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      sx={{
        position: 'relative',
        zIndex: isDragging ? 10 : 'auto',
        borderColor: isDragging
          ? 'secondary.main'
          : isDelivered
            ? 'rgba(21, 128, 61, 0.35)'
            : isFailed
              ? 'rgba(220, 38, 38, 0.35)'
              : 'divider',
        boxShadow: isDragging ? '0 12px 28px rgba(15, 23, 42, 0.16)' : 'none',
        opacity: isDragging ? 0.94 : 1,
        bgcolor: isDelivered ? '#F0FDF4' : 'background.paper',
        transitionProperty: 'border-color, box-shadow, background-color',
        transitionDuration: '150ms',
      }}
    >
      <CardContent sx={{ p: { xs: 2, sm: 2.5 }, '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}>
        <Stack spacing={1.75}>
          {/* Top Row: Drag handle, Route Index, Tracking/Recipient, COD */}
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            sx={{ alignItems: { xs: 'stretch', md: 'center' }, justifyContent: 'space-between' }}
          >
            <Stack direction="row" spacing={1.25} sx={{ alignItems: 'flex-start', minWidth: 0, flexGrow: 1 }}>
              <Tooltip title="Drag to reorder route stop">
                <IconButton
                  size="small"
                  aria-label={`Drag stop ${routeIndex + 1} (${shipment.trackingId})`}
                  {...attributes}
                  {...listeners}
                  sx={{
                    mt: 0.25,
                    cursor: isDragging ? 'grabbing' : 'grab',
                    touchAction: 'none',
                    color: 'text.secondary',
                    flexShrink: 0,
                    '&:hover': { bgcolor: 'action.hover', color: 'secondary.dark' },
                  }}
                >
                  <DragIndicatorOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>

              <Box
                sx={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  bgcolor: isDelivered
                    ? 'success.main'
                    : isFailed
                      ? 'error.main'
                      : 'secondary.main',
                  color: '#FFFFFF',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: '0.8125rem',
                  fontWeight: 700,
                  flexShrink: 0,
                  mt: 0.25,
                }}
              >
                {routeIndex + 1}
              </Box>

              <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                  <Typography variant="subtitle1" className="tabular-nums" sx={{ fontWeight: 700 }}>
                    {shipment.trackingId}
                  </Typography>
                  <Chip
                    label={shipment.priority}
                    color={PRIORITY_CHIP_COLORS[shipment.priority]}
                    size="small"
                    variant={shipment.priority === 'Standard' ? 'outlined' : 'filled'}
                  />
                  <Chip
                    label={shipment.status}
                    color={STATUS_CHIP_COLORS[shipment.status]}
                    size="small"
                  />
                  {isDelivered && (
                    <Chip
                      icon={<CheckCircleOutlinedIcon />}
                      label="COD Collected"
                      color="success"
                      size="small"
                      variant="outlined"
                    />
                  )}
                </Stack>

                <Typography variant="body1" sx={{ fontWeight: 600, mt: 0.5 }}>
                  {shipment.recipientName}
                  <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                    {shipment.companyName}
                  </Typography>
                </Typography>

                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={{ xs: 0.5, sm: 2 }}
                  sx={{ mt: 0.75, color: 'text.secondary' }}
                >
                  <Tooltip title={fullAddress}>
                    <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', minWidth: 0 }}>
                      <LocationOnOutlinedIcon sx={{ fontSize: 16, flexShrink: 0 }} />
                      <Typography variant="body2" noWrap sx={{ maxWidth: { xs: 260, sm: 320, md: 380 } }}>
                        {shipment.streetAddress}, {shipment.city}
                      </Typography>
                    </Stack>
                  </Tooltip>

                  <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', flexShrink: 0 }}>
                    <PhoneOutlinedIcon sx={{ fontSize: 15 }} />
                    <Typography variant="body2" className="tabular-nums">
                      {shipment.phone}
                    </Typography>
                  </Stack>
                </Stack>
              </Box>
            </Stack>

            {/* Right Column: COD Total */}
            <Box
              sx={{
                textAlign: { xs: 'left', md: 'right' },
                pl: { xs: 9.5, md: 0 },
                flexShrink: 0,
              }}
            >
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                COD Total
              </Typography>
              <Typography
                variant="h4"
                className="tabular-nums"
                sx={{
                  fontWeight: 700,
                  color: isDelivered ? 'success.dark' : 'text.primary',
                }}
              >
                {formatCurrency(shipment.codTotal)}
              </Typography>
            </Box>
          </Stack>

          {/* Failure Note Banner */}
          {isFailed && shipment.driverNote && (
            <Alert icon={<ErrorOutlineOutlinedIcon fontSize="inherit" />} severity="error" sx={{ py: 0.5 }}>
              <strong>Failure Reason:</strong> {shipment.driverNote}
            </Alert>
          )}

          <Divider />

          {/* Action Bar: Manifest Toggle + Deliver / Fail */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.25}
            sx={{ alignItems: { xs: 'stretch', sm: 'center' }, justifyContent: 'space-between' }}
          >
            <Button
              variant="text"
              color="primary"
              size="small"
              startIcon={<Inventory2OutlinedIcon fontSize="small" />}
              endIcon={manifestOpen ? <ExpandLessOutlinedIcon /> : <ExpandMoreOutlinedIcon />}
              onClick={() => setManifestOpen((prev) => !prev)}
              sx={{ alignSelf: { xs: 'flex-start', sm: 'center' }, px: 1 }}
            >
              Manifest ({shipment.products.length}) &middot; {totalItemUnits} unit(s)
            </Button>

            <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
              <Button
                variant="outlined"
                color="error"
                size="small"
                disabled={isDelivered}
                startIcon={<ErrorOutlineOutlinedIcon fontSize="small" />}
                onClick={() => onFail(shipment)}
              >
                {isFailed ? 'Edit Failure Note' : 'Fail'}
              </Button>
              <Button
                variant="contained"
                color="success"
                size="small"
                disabled={isDelivered}
                startIcon={<CheckCircleOutlinedIcon fontSize="small" />}
                onClick={() => onDeliver(shipment)}
              >
                {isDelivered ? 'Delivered' : 'Deliver'}
              </Button>
            </Stack>
          </Stack>

          {/* Expandable Parcel Manifest Sub-Table */}
          <Collapse in={manifestOpen} timeout="auto" unmountOnExit>
            <TableContainer
              sx={{
                mt: 0.5,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                bgcolor: 'background.paper',
                overflowX: 'auto',
              }}
            >
              <Table size="small" aria-label={`Parcel manifest for ${shipment.trackingId}`}>
                <TableHead>
                  <TableRow>
                    <TableCell>Product Title</TableCell>
                    <TableCell align="right">Qty</TableCell>
                    <TableCell align="right">Unit Price</TableCell>
                    <TableCell align="right">Subtotal</TableCell>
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
          </Collapse>
        </Stack>
      </CardContent>
    </Card>
  );
}
