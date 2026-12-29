import AssignmentTurnedInOutlinedIcon from '@mui/icons-material/AssignmentTurnedInOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import { Box, Card, CardContent, Grid, LinearProgress, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import type { DriverKpis } from '@/types/shipment';
import { formatCurrency } from '@/utils/formatters';

interface KpiCardItemProps {
  label: string;
  value: string;
  subtitle: string;
  icon: ReactNode;
  accentBg: string;
  accentColor: string;
  progressPercent?: number;
}

function KpiCardItem({
  label,
  value,
  subtitle,
  icon,
  accentBg,
  accentColor,
  progressPercent,
}: KpiCardItemProps) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 2.5 }}>
        <Stack spacing={1.75}>
          <Stack direction="row" sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
                {label}
              </Typography>
              <Typography
                variant="h2"
                className="tabular-nums"
                sx={{ mt: 0.5, fontWeight: 700, color: 'text.primary' }}
              >
                {value}
              </Typography>
            </Box>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2,
                bgcolor: accentBg,
                color: accentColor,
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              {icon}
            </Box>
          </Stack>

          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              {subtitle}
            </Typography>
            {typeof progressPercent === 'number' && (
              <LinearProgress
                variant="determinate"
                value={progressPercent}
                color="success"
                sx={{ mt: 1, height: 6, borderRadius: 3, bgcolor: 'rgba(21, 128, 61, 0.12)' }}
              />
            )}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

interface DriverKpiCardsProps {
  kpis: DriverKpis;
}

export function DriverKpiCards({ kpis }: DriverKpiCardsProps) {
  const { assignedStopsCount, completedDeliveriesCount, remainingCodCash } = kpis;
  const completionRate =
    assignedStopsCount > 0 ? Math.round((completedDeliveriesCount / assignedStopsCount) * 100) : 0;

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, sm: 4 }}>
        <KpiCardItem
          label="Assigned Stops"
          value={String(assignedStopsCount)}
          subtitle={
            assignedStopsCount === 0
              ? 'No stops currently dispatched'
              : `${assignedStopsCount - completedDeliveriesCount} stop(s) remaining on route`
          }
          icon={<LocalShippingOutlinedIcon />}
          accentBg="rgba(13, 148, 136, 0.12)"
          accentColor="#0F766E"
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 4 }}>
        <KpiCardItem
          label="Completed Deliveries"
          value={`${completedDeliveriesCount} / ${assignedStopsCount}`}
          subtitle={`${completionRate}% of route completed`}
          icon={<AssignmentTurnedInOutlinedIcon />}
          accentBg="rgba(21, 128, 61, 0.12)"
          accentColor="#15803D"
          progressPercent={completionRate}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 4 }}>
        <KpiCardItem
          label="Remaining COD Cash"
          value={formatCurrency(remainingCodCash)}
          subtitle="Total cash pending collection on active stops"
          icon={<PaymentsOutlinedIcon />}
          accentBg="rgba(27, 58, 92, 0.1)"
          accentColor="#1B3A5C"
        />
      </Grid>
    </Grid>
  );
}
