import { useDraggable } from '@dnd-kit/core';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import DragIndicatorOutlinedIcon from '@mui/icons-material/DragIndicatorOutlined';
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import { Box, Chip, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material';
import { PRIORITY_CHIP_COLORS, STATUS_CHIP_COLORS } from '@/constants/shipmentStyles';
import type { Shipment } from '@/types/shipment';
import { formatCurrency } from '@/utils/formatters';

interface DispatchCardContentProps {
  shipment: Shipment;
  side: 'unassigned' | 'assigned';
  isDragging?: boolean;
  isOverlay?: boolean;
  onQuickMove?: (shipment: Shipment) => void;
  dragHandleProps?: Record<string, unknown>;
}

export function DispatchCardContent({
  shipment,
  side,
  isDragging = false,
  isOverlay = false,
  onQuickMove,
  dragHandleProps,
}: DispatchCardContentProps) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 1.5,
        borderRadius: 2,
        bgcolor: 'background.paper',
        borderColor: isOverlay
          ? 'primary.main'
          : shipment.status === 'Failed'
            ? 'rgba(220, 38, 38, 0.35)'
            : shipment.status === 'Delivered'
              ? 'rgba(21, 128, 61, 0.35)'
              : 'divider',
        opacity: isDragging ? 0.4 : 1,
        boxShadow: isOverlay ? '0 14px 32px rgba(15, 23, 42, 0.2)' : 'none',
        cursor: isOverlay ? 'grabbing' : 'default',
        '&:hover': isOverlay
          ? undefined
          : {
              borderColor: side === 'unassigned' ? 'primary.light' : 'secondary.main',
              bgcolor: '#FAFCFF',
            },
      }}
    >
      <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
        <Box
          {...dragHandleProps}
          aria-label={`Drag ${shipment.trackingId}`}
          sx={{
            mt: 0.25,
            color: 'text.disabled',
            cursor: isOverlay ? 'grabbing' : 'grab',
            touchAction: 'none',
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
            '&:hover': { color: 'text.primary' },
          }}
        >
          <DragIndicatorOutlinedIcon fontSize="small" />
        </Box>

        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          <Stack
            direction="row"
            spacing={0.75}
            useFlexGap
            sx={{ alignItems: 'center', flexWrap: 'wrap' }}
          >
            <Typography variant="body2" className="tabular-nums" sx={{ fontWeight: 700 }}>
              {shipment.trackingId}
            </Typography>
            <Chip
              label={shipment.priority}
              color={PRIORITY_CHIP_COLORS[shipment.priority]}
              size="small"
              variant={shipment.priority === 'Standard' ? 'outlined' : 'filled'}
              sx={{ height: 20, fontSize: '0.6875rem' }}
            />
            {side === 'assigned' && (
              <Chip
                label={shipment.status}
                color={STATUS_CHIP_COLORS[shipment.status]}
                size="small"
                sx={{ height: 20, fontSize: '0.6875rem' }}
              />
            )}
            {shipment.status === 'Failed' && shipment.driverNote && (
              <Tooltip title={`Driver note: ${shipment.driverNote}`}>
                <ErrorOutlineOutlinedIcon color="error" sx={{ fontSize: 16 }} />
              </Tooltip>
            )}
          </Stack>

          <Typography variant="body2" noWrap sx={{ mt: 0.5, fontWeight: 500 }}>
            {shipment.recipientName}
          </Typography>

          <Stack
            direction="row"
            sx={{ alignItems: 'center', justifyContent: 'space-between', mt: 0.25, gap: 1 }}
          >
            <Typography variant="caption" color="text.secondary" noWrap>
              {shipment.city} &middot; {shipment.products.length} item
              {shipment.products.length === 1 ? '' : 's'}
            </Typography>
            <Typography
              variant="caption"
              className="tabular-nums"
              sx={{ fontWeight: 700, color: 'text.primary', flexShrink: 0 }}
            >
              {formatCurrency(shipment.codTotal)}
            </Typography>
          </Stack>
        </Box>

        {!isOverlay && onQuickMove && (
          <Tooltip
            title={
              side === 'unassigned'
                ? 'Assign to driver queue'
                : 'Move back to unassigned pool'
            }
          >
            <IconButton
              size="small"
              aria-label={
                side === 'unassigned'
                  ? `Assign ${shipment.trackingId} to driver`
                  : `Unassign ${shipment.trackingId}`
              }
              onClick={(event) => {
                event.stopPropagation();
                onQuickMove(shipment);
              }}
              sx={{
                flexShrink: 0,
                color: side === 'unassigned' ? 'secondary.dark' : 'text.secondary',
                '&:hover': {
                  bgcolor:
                    side === 'unassigned'
                      ? 'rgba(13, 148, 136, 0.1)'
                      : 'rgba(27, 58, 92, 0.08)',
                },
              }}
            >
              {side === 'unassigned' ? (
                <ArrowForwardOutlinedIcon fontSize="small" />
              ) : (
                <ArrowBackOutlinedIcon fontSize="small" />
              )}
            </IconButton>
          </Tooltip>
        )}
      </Stack>
    </Paper>
  );
}

interface DraggableDispatchCardProps {
  shipment: Shipment;
  side: 'unassigned' | 'assigned';
  onQuickMove: (shipment: Shipment) => void;
}

export function DraggableDispatchCard({
  shipment,
  side,
  onQuickMove,
}: DraggableDispatchCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: shipment.id,
    data: { shipment, source: side },
  });

  return (
    <Box ref={setNodeRef}>
      <DispatchCardContent
        shipment={shipment}
        side={side}
        isDragging={isDragging}
        onQuickMove={onQuickMove}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </Box>
  );
}
