import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import { Card, CardContent, Stack, Typography } from '@mui/material';
import { RouteStopCard } from '@/components/workspace/RouteStopCard';
import type { Shipment } from '@/types/shipment';

interface DriverRouteListProps {
  shipments: Shipment[];
  onReorder: (orderedIds: number[]) => void;
  onDeliver: (shipment: Shipment) => void;
  onFail: (shipment: Shipment) => void;
}

export function DriverRouteList({
  shipments,
  onReorder,
  onDeliver,
  onFail,
}: DriverRouteListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = shipments.findIndex((item) => item.id === Number(active.id));
    const newIndex = shipments.findIndex((item) => item.id === Number(over.id));

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    const reordered = arrayMove(shipments, oldIndex, newIndex);
    onReorder(reordered.map((item) => item.id));
  };

  if (shipments.length === 0) {
    return (
      <Card>
        <CardContent sx={{ py: 6, textAlign: 'center' }}>
          <Stack spacing={1.25} sx={{ alignItems: 'center' }}>
            <LocalShippingOutlinedIcon sx={{ fontSize: 40, color: 'text.disabled' }} />
            <Typography variant="h5">No stops assigned yet</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 380 }}>
              Once the Dispatch Manager assigns shipments to your queue, they will appear here in
              route sequence order.
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={shipments.map((s) => s.id)} strategy={verticalListSortingStrategy}>
        <Stack spacing={2}>
          {shipments.map((shipment, index) => (
            <RouteStopCard
              key={shipment.id}
              shipment={shipment}
              routeIndex={index}
              onDeliver={onDeliver}
              onFail={onFail}
            />
          ))}
        </Stack>
      </SortableContext>
    </DndContext>
  );
}
