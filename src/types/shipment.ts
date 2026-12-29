export type ShipmentStatus = 'Unassigned' | 'Out for Delivery' | 'Delivered' | 'Failed';
export type ShipmentPriority = 'Standard' | 'Express' | 'Fragile';

export interface ParcelProduct {
  id: number;
  title: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Shipment {
  id: number;
  trackingId: string; // e.g., "TRK-1001"
  recipientName: string; // `${firstName} ${lastName}`
  phone: string;
  companyName: string;
  streetAddress: string; // address.address
  city: string; // address.city
  state: string; // address.state
  postalCode: string; // address.postalCode
  products: ParcelProduct[]; // from cart.products
  codTotal: number; // from cart.discountedTotal
  assignedDriverId: string | null; // null = Unassigned, or driver's email/UID
  routeOrder: number; // integer for driver sorting
  status: ShipmentStatus;
  priority: ShipmentPriority;
  driverNote: string; // failure reason or delivery note
}

export interface AssignShipmentPayload {
  shipmentId: number;
  driverId: string;
  targetIndex?: number;
}

export interface UpdateShipmentStatusPayload {
  id: number;
  status: ShipmentStatus;
  driverNote?: string;
}

export interface UpdateShipmentPriorityPayload {
  id: number;
  priority: ShipmentPriority;
}

export interface DriverKpis {
  assignedStopsCount: number;
  completedDeliveriesCount: number;
  remainingCodCash: number;
}
