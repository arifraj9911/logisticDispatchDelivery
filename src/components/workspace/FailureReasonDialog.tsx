import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { FAILURE_REASON_PRESETS } from '@/constants/shipmentStyles';
import type { Shipment } from '@/types/shipment';

const MAX_NOTE_LENGTH = 250;

interface FailureReasonDialogProps {
  open: boolean;
  shipment: Shipment | null;
  onClose: () => void;
  onConfirm: (shipmentId: number, driverNote: string) => void;
}

interface FailureReasonFormProps {
  shipment: Shipment;
  onClose: () => void;
  onConfirm: (shipmentId: number, driverNote: string) => void;
}

function FailureReasonForm({ shipment, onClose, onConfirm }: FailureReasonFormProps) {
  const [note, setNote] = useState(shipment.driverNote);
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    const trimmed = note.trim();
    if (!trimmed) {
      setError('Please provide a reason for the failed delivery.');
      return;
    }
    onConfirm(shipment.id, trimmed);
  };

  return (
    <>
      <DialogTitle sx={{ pb: 1 }}>
        Report Delivery Failure
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          <strong>{shipment.trackingId}</strong> &middot; {shipment.recipientName}
        </Typography>
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2}>
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
              Quick reasons
            </Typography>
            <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: 'wrap' }}>
              {FAILURE_REASON_PRESETS.map((preset) => (
                <Chip
                  key={preset}
                  label={preset}
                  size="small"
                  clickable
                  color={note.trim() === preset ? 'error' : 'default'}
                  variant={note.trim() === preset ? 'filled' : 'outlined'}
                  onClick={() => {
                    setNote(preset);
                    setError(null);
                  }}
                />
              ))}
            </Stack>
          </Box>

          <TextField
            label="Failure Reason / Driver Note"
            placeholder="Describe why this parcel could not be delivered…"
            multiline
            minRows={3}
            fullWidth
            autoFocus
            value={note}
            onChange={(event) => {
              const nextValue = event.target.value.slice(0, MAX_NOTE_LENGTH);
              setNote(nextValue);
              if (error) setError(null);
            }}
            error={Boolean(error)}
            helperText={error ?? `${note.length} / ${MAX_NOTE_LENGTH} characters`}
          />
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button variant="outlined" color="inherit" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="contained" color="error" onClick={handleSave}>
          Save Failure Note
        </Button>
      </DialogActions>
    </>
  );
}

export function FailureReasonDialog({
  open,
  shipment,
  onClose,
  onConfirm,
}: FailureReasonDialogProps) {
  return (
    <Dialog open={open && shipment !== null} onClose={onClose} fullWidth maxWidth="xs">
      {shipment && (
        <FailureReasonForm
          key={shipment.id}
          shipment={shipment}
          onClose={onClose}
          onConfirm={onConfirm}
        />
      )}
    </Dialog>
  );
}
