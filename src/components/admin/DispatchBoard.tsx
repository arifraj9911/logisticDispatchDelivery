import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  rectIntersection,
  TouchSensor,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import InventoryOutlinedIcon from '@mui/icons-material/InventoryOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import { Grid } from '@mui/material';
import { useState } from 'react';
import { DispatchBoardColumn } from '@/components/admin/DispatchBoardColumn';
import { DispatchCardContent, DraggableDispatchCard } from '@/components/admin/DispatchCard';
import { DEMO_ACCOUNTS } from '@/constants/auth';
import type { Shipment } from '@/types/shipment';

const CONTAINER_IDS = {
  UNASSIGNED: 'unassigned-pool',
  DRIVER: 'driver-queue',
} as const;

type BoardSide = 'unassigned' | 'assigned';

interface DragMeta {
  shipment: Shipment;
  source: BoardSide;
}

const collisionStrategy: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args);
  if (pointerCollisions.length > 0) {
    return pointerCollisions;
  }
  return rectIntersection(args);
};

interface DispatchBoardProps {
  unassignedShipments: Shipment[];
  driverQueue: Shipment[];
  onAssign: (shipment: Shipment) => void;
  onUnassign: (shipment: Shipment) => void;
}

export function DispatchBoard({
  unassignedShipments,
  driverQueue,
  onAssign,
  onUnassign,
}: DispatchBoardProps) {
  const [activeDrag, setActiveDrag] = useState<DragMeta | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 5 },
    }),
    useSensor(KeyboardSensor),
  );

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as DragMeta | undefined;
    if (data?.shipment && data?.source) {
      setActiveDrag(data);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    const data = active.data.current as DragMeta | undefined;
    setActiveDrag(null);

    if (!over || !data) {
      return;
    }

    const overId = String(over.id);

    if (data.source === 'unassigned' && overId === CONTAINER_IDS.DRIVER) {
      onAssign(data.shipment);
      return;
    }

    if (data.source === 'assigned' && overId === CONTAINER_IDS.UNASSIGNED) {
      onUnassign(data.shipment);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionStrategy}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveDrag(null)}
    >
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 6 }}>
          <DispatchBoardColumn
            id={CONTAINER_IDS.UNASSIGNED}
            title="Unassigned Shipments Pool"
            subtitle="Drag right to dispatch to driver"
            count={unassignedShipments.length}
            icon={<InventoryOutlinedIcon fontSize="small" />}
            accentColor="primary"
            isEmpty={unassignedShipments.length === 0}
            isActiveDropSource={activeDrag?.source === 'unassigned'}
            emptyMessage="All shipments are currently assigned. Drag a stop here to unassign."
          >
            {unassignedShipments.map((shipment) => (
              <DraggableDispatchCard
                key={shipment.id}
                shipment={shipment}
                side="unassigned"
                onQuickMove={onAssign}
              />
            ))}
          </DispatchBoardColumn>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <DispatchBoardColumn
            id={CONTAINER_IDS.DRIVER}
            title={`Active Driver Queue (${DEMO_ACCOUNTS.DRIVER_EMAIL})`}
            subtitle="Drag left to return to unassigned pool"
            count={driverQueue.length}
            icon={<LocalShippingOutlinedIcon fontSize="small" />}
            accentColor="secondary"
            isEmpty={driverQueue.length === 0}
            isActiveDropSource={activeDrag?.source === 'assigned'}
            emptyMessage="No stops assigned to the driver yet. Drag a shipment here to dispatch."
          >
            {driverQueue.map((shipment) => (
              <DraggableDispatchCard
                key={shipment.id}
                shipment={shipment}
                side="assigned"
                onQuickMove={onUnassign}
              />
            ))}
          </DispatchBoardColumn>
        </Grid>
      </Grid>

      <DragOverlay dropAnimation={null}>
        {activeDrag ? (
          <DispatchCardContent
            shipment={activeDrag.shipment}
            side={activeDrag.source}
            isOverlay
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
