import ClearOutlinedIcon from '@mui/icons-material/ClearOutlined';
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import FilterAltOffOutlinedIcon from '@mui/icons-material/FilterAltOffOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import {
  Box,
  Button,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  type SelectChangeEvent,
} from '@mui/material';
import { useMemo, useState } from 'react';
import type { Shipment, ShipmentPriority, ShipmentStatus } from '@/types/shipment';
import { formatCurrency } from '@/utils/formatters';

const STATUS_OPTIONS: readonly ShipmentStatus[] = [
  'Unassigned',
  'Out for Delivery',
  'Delivered',
  'Failed',
];

const PRIORITY_OPTIONS: readonly ShipmentPriority[] = ['Standard', 'Express', 'Fragile'];

const STICKY_LEFT_SX = {
  position: 'sticky',
  left: 0,
  zIndex: 2,
  bgcolor: '#FFFFFF',
  boxShadow: 'inset -1px 0 0 #E2E8F0',
  minWidth: 120,
  whiteSpace: 'nowrap',
} as const;

const STICKY_RIGHT_SX = {
  position: 'sticky',
  right: 0,
  zIndex: 2,
  bgcolor: '#FFFFFF',
  boxShadow: 'inset 1px 0 0 #E2E8F0',
  minWidth: 132,
  whiteSpace: 'nowrap',
} as const;

function buildManifestSummary(shipment: Shipment): { shortText: string; fullText: string } {
  const count = shipment.products.length;
  if (count === 0) {
    return { shortText: '0 items', fullText: 'No products in manifest' };
  }

  const firstTitle = shipment.products[0].title;
  const suffix = count > 1 ? ` +${count - 1} more` : '';
  const shortText = `${count} item${count === 1 ? '' : 's'}: ${firstTitle}${suffix}`;
  const fullText = shipment.products
    .map((product) => `${product.quantity}× ${product.title} (${formatCurrency(product.total)})`)
    .join(' | ');

  return { shortText, fullText };
}

interface MasterShipmentTableProps {
  shipments: Shipment[];
  uniqueCities: string[];
  onPriorityChange: (shipmentId: number, priority: ShipmentPriority) => void;
  onStatusChange: (shipmentId: number, status: ShipmentStatus) => void;
  onViewCart: (shipment: Shipment) => void;
}

export function MasterShipmentTable({
  shipments,
  uniqueCities,
  onPriorityChange,
  onStatusChange,
  onViewCart,
}: MasterShipmentTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ShipmentStatus>('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | ShipmentPriority>('All');
  const [cityFilter, setCityFilter] = useState<string>('All');

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    statusFilter !== 'All' ||
    priorityFilter !== 'All' ||
    cityFilter !== 'All';

  const filteredShipments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return shipments.filter((shipment) => {
      if (query) {
        const matchesTracking = shipment.trackingId.toLowerCase().includes(query);
        const matchesRecipient = shipment.recipientName.toLowerCase().includes(query);
        if (!matchesTracking && !matchesRecipient) {
          return false;
        }
      }

      if (statusFilter !== 'All' && shipment.status !== statusFilter) {
        return false;
      }

      if (priorityFilter !== 'All' && shipment.priority !== priorityFilter) {
        return false;
      }

      if (cityFilter !== 'All' && shipment.city !== cityFilter) {
        return false;
      }

      return true;
    });
  }, [shipments, searchQuery, statusFilter, priorityFilter, cityFilter]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setCityFilter('All');
  };

  return (
    <Paper variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden' }}>
      {/* Search & Multi-Filter Toolbar */}
      <Box
        sx={{
          p: 2,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: '#F8FAFC',
        }}
      >
        <Stack spacing={1.5}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={1.5}
            sx={{ alignItems: { xs: 'stretch', md: 'center' } }}
          >
            <TextField
              placeholder="Search Tracking ID or Recipient…"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              sx={{ minWidth: { xs: '100%', md: 280 }, bgcolor: 'background.paper' }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchOutlinedIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: searchQuery ? (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        aria-label="Clear search"
                        onClick={() => setSearchQuery('')}
                      >
                        <ClearOutlinedIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : undefined,
                },
              }}
            />

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              sx={{ flexGrow: 1, flexWrap: 'wrap' }}
            >
              <FormControl size="small" sx={{ minWidth: 155, bgcolor: 'background.paper' }}>
                <InputLabel id="filter-status-label">Status</InputLabel>
                <Select
                  labelId="filter-status-label"
                  label="Status"
                  value={statusFilter}
                  onChange={(event: SelectChangeEvent) =>
                    setStatusFilter(event.target.value as 'All' | ShipmentStatus)
                  }
                >
                  <MenuItem value="All">All Statuses</MenuItem>
                  {STATUS_OPTIONS.map((status) => (
                    <MenuItem key={status} value={status}>
                      {status}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: 145, bgcolor: 'background.paper' }}>
                <InputLabel id="filter-priority-label">Priority</InputLabel>
                <Select
                  labelId="filter-priority-label"
                  label="Priority"
                  value={priorityFilter}
                  onChange={(event: SelectChangeEvent) =>
                    setPriorityFilter(event.target.value as 'All' | ShipmentPriority)
                  }
                >
                  <MenuItem value="All">All Priorities</MenuItem>
                  {PRIORITY_OPTIONS.map((priority) => (
                    <MenuItem key={priority} value={priority}>
                      {priority}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: 155, bgcolor: 'background.paper' }}>
                <InputLabel id="filter-city-label">City</InputLabel>
                <Select
                  labelId="filter-city-label"
                  label="City"
                  value={cityFilter}
                  onChange={(event: SelectChangeEvent) => setCityFilter(event.target.value)}
                >
                  <MenuItem value="All">All Cities</MenuItem>
                  {uniqueCities.map((city) => (
                    <MenuItem key={city} value={city}>
                      {city}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {hasActiveFilters && (
                <Button
                  variant="text"
                  color="inherit"
                  size="small"
                  startIcon={<FilterAltOffOutlinedIcon fontSize="small" />}
                  onClick={handleResetFilters}
                  sx={{ alignSelf: { xs: 'flex-start', sm: 'center' } }}
                >
                  Reset
                </Button>
              )}
            </Stack>
          </Stack>

          <Typography variant="caption" color="text.secondary">
            Showing <strong>{filteredShipments.length}</strong> of{' '}
            <strong>{shipments.length}</strong> shipments &middot; Scroll horizontally to view all
            columns
          </Typography>
        </Stack>
      </Box>

      {/* Overflow-Safe High-Density Table */}
      <TableContainer sx={{ overflowX: 'auto', maxWidth: '100%' }}>
        <Table
          size="small"
          aria-label="Master shipment table"
          sx={{
            minWidth: 1360,
            borderCollapse: 'separate',
            borderSpacing: 0,
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell
                sx={{
                  ...STICKY_LEFT_SX,
                  zIndex: 3,
                  bgcolor: '#F8FAFC',
                }}
              >
                Tracking ID
              </TableCell>
              <TableCell sx={{ minWidth: 190 }}>Recipient &amp; Company</TableCell>
              <TableCell sx={{ minWidth: 150, whiteSpace: 'nowrap' }}>Phone</TableCell>
              <TableCell sx={{ minWidth: 190 }}>Full Street Address</TableCell>
              <TableCell sx={{ minWidth: 150, whiteSpace: 'nowrap' }}>City / Postal Code</TableCell>
              <TableCell sx={{ minWidth: 210 }}>Parcel Manifest Summary</TableCell>
              <TableCell align="right" sx={{ minWidth: 110, whiteSpace: 'nowrap' }}>
                COD Total
              </TableCell>
              <TableCell sx={{ minWidth: 135 }}>Priority</TableCell>
              <TableCell sx={{ minWidth: 185 }}>Status</TableCell>
              <TableCell
                align="center"
                sx={{
                  ...STICKY_RIGHT_SX,
                  zIndex: 3,
                  bgcolor: '#F8FAFC',
                }}
              >
                Actions
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filteredShipments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 6 }}>
                  <Stack spacing={1.25} sx={{ alignItems: 'center' }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      No matching shipments found
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Try adjusting your search query or filter selections.
                    </Typography>
                    {hasActiveFilters && (
                      <Button variant="outlined" size="small" onClick={handleResetFilters}>
                        Clear Filters
                      </Button>
                    )}
                  </Stack>
                </TableCell>
              </TableRow>
            ) : (
              filteredShipments.map((shipment) => {
                const fullAddress = `${shipment.streetAddress}, ${shipment.city}, ${shipment.state} ${shipment.postalCode}`;
                const manifestSummary = buildManifestSummary(shipment);

                return (
                  <TableRow
                    key={shipment.id}
                    hover
                    sx={{
                      '&:hover .sticky-cell': {
                        bgcolor: '#F1F5F9',
                      },
                    }}
                  >
                    {/* 1. Tracking ID (Sticky Left) */}
                    <TableCell
                      className="sticky-cell tabular-nums"
                      sx={{
                        ...STICKY_LEFT_SX,
                        fontWeight: 700,
                        color: 'primary.dark',
                      }}
                    >
                      {shipment.trackingId}
                    </TableCell>

                    {/* 2. Recipient & Company */}
                    <TableCell>
                      <Typography variant="body2" noWrap sx={{ fontWeight: 600, maxWidth: 180 }}>
                        {shipment.recipientName}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        noWrap
                        sx={{ display: 'block', maxWidth: 180 }}
                      >
                        {shipment.companyName}
                      </Typography>
                    </TableCell>

                    {/* 3. Phone */}
                    <TableCell className="tabular-nums" sx={{ whiteSpace: 'nowrap' }}>
                      {shipment.phone}
                    </TableCell>

                    {/* 4. Full Street Address (Truncated + Tooltip) */}
                    <TableCell>
                      <Tooltip title={fullAddress}>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 180 }}>
                          {shipment.streetAddress}
                        </Typography>
                      </Tooltip>
                    </TableCell>

                    {/* 5. City / Postal Code */}
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {shipment.city}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" className="tabular-nums">
                        {shipment.postalCode}
                      </Typography>
                    </TableCell>

                    {/* 6. Parcel Manifest Summary (Truncated + Tooltip) */}
                    <TableCell>
                      <Tooltip title={manifestSummary.fullText}>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
                          {manifestSummary.shortText}
                        </Typography>
                      </Tooltip>
                    </TableCell>

                    {/* 7. COD Total */}
                    <TableCell
                      align="right"
                      className="tabular-nums"
                      sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}
                    >
                      {formatCurrency(shipment.codTotal)}
                    </TableCell>

                    {/* 8. Priority (Inline MUI Select) */}
                    <TableCell>
                      <Select
                        size="small"
                        value={shipment.priority}
                        aria-label={`Priority for ${shipment.trackingId}`}
                        onChange={(event: SelectChangeEvent) =>
                          onPriorityChange(shipment.id, event.target.value as ShipmentPriority)
                        }
                        sx={{ minWidth: 118, fontSize: '0.8125rem' }}
                      >
                        {PRIORITY_OPTIONS.map((priority) => (
                          <MenuItem key={priority} value={priority}>
                            {priority}
                          </MenuItem>
                        ))}
                      </Select>
                    </TableCell>

                    {/* 9. Status (Inline MUI Select + Failure Note Tooltip) */}
                    <TableCell>
                      <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                        <Select
                          size="small"
                          value={shipment.status}
                          aria-label={`Status for ${shipment.trackingId}`}
                          onChange={(event: SelectChangeEvent) =>
                            onStatusChange(shipment.id, event.target.value as ShipmentStatus)
                          }
                          sx={{ minWidth: 148, fontSize: '0.8125rem' }}
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <MenuItem key={status} value={status}>
                              {status}
                            </MenuItem>
                          ))}
                        </Select>
                        {shipment.driverNote && (
                          <Tooltip
                            title={`${shipment.status === 'Failed' ? 'Failure reason' : 'Driver note'}: ${shipment.driverNote}`}
                          >
                            <ErrorOutlineOutlinedIcon
                              color={shipment.status === 'Failed' ? 'error' : 'info'}
                              sx={{ fontSize: 18, flexShrink: 0 }}
                            />
                          </Tooltip>
                        )}
                      </Stack>
                    </TableCell>

                    {/* 10. Actions (Sticky Right) */}
                    <TableCell
                      align="center"
                      className="sticky-cell"
                      sx={STICKY_RIGHT_SX}
                    >
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<ShoppingCartOutlinedIcon fontSize="small" />}
                        onClick={() => onViewCart(shipment)}
                        sx={{ whiteSpace: 'nowrap', px: 1.25 }}
                      >
                        View Cart
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
