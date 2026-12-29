import { useDroppable } from '@dnd-kit/core';
import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';

interface DispatchBoardColumnProps {
  id: string;
  title: string;
  subtitle: string;
  count: number;
  icon: ReactNode;
  accentColor: 'primary' | 'secondary';
  emptyMessage: string;
  isEmpty: boolean;
  isActiveDropSource: boolean;
  children: ReactNode;
}

export function DispatchBoardColumn({
  id,
  title,
  subtitle,
  count,
  icon,
  accentColor,
  emptyMessage,
  isEmpty,
  isActiveDropSource,
  children,
}: DispatchBoardColumnProps) {
  const { isOver, setNodeRef } = useDroppable({ id });
  const highlight = isOver && !isActiveDropSource;

  const activeBorder = accentColor === 'primary' ? 'primary.main' : 'secondary.main';
  const activeBg =
    accentColor === 'primary' ? 'rgba(27, 58, 92, 0.04)' : 'rgba(13, 148, 136, 0.05)';

  return (
    <Paper
      ref={setNodeRef}
      variant="outlined"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        borderRadius: 3,
        overflow: 'hidden',
        borderWidth: highlight ? 2 : 1,
        borderColor: highlight ? activeBorder : 'divider',
        bgcolor: highlight ? activeBg : 'background.paper',
        transition: 'border-color 150ms ease, background-color 150ms ease',
      }}
    >
      <Box
        sx={{
          px: 2,
          py: 1.5,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: accentColor === 'primary' ? '#F8FAFC' : '#F0FDFA',
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', minWidth: 0 }}>
            <Box sx={{ color: `${accentColor}.main`, display: 'grid', placeItems: 'center' }}>
              {icon}
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700 }}>
                {title}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                {subtitle}
              </Typography>
            </Box>
          </Stack>
          <Chip
            label={count}
            color={accentColor}
            size="small"
            className="tabular-nums"
            sx={{ minWidth: 32, flexShrink: 0 }}
          />
        </Stack>
      </Box>

      <Box
        sx={{
          p: 1.5,
          flexGrow: 1,
          minHeight: 260,
          maxHeight: 420,
          overflowY: 'auto',
          bgcolor: highlight ? 'transparent' : '#FCFDFE',
        }}
      >
        {isEmpty ? (
          <Box
            sx={{
              height: '100%',
              minHeight: 220,
              display: 'grid',
              placeItems: 'center',
              textAlign: 'center',
              p: 3,
              border: '1px dashed',
              borderColor: highlight ? activeBorder : 'divider',
              borderRadius: 2,
            }}
          >
            <Typography variant="body2" color="text.secondary">
              {emptyMessage}
            </Typography>
          </Box>
        ) : (
          <Stack spacing={1.25}>{children}</Stack>
        )}
      </Box>
    </Paper>
  );
}
