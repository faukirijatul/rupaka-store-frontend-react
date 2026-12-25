import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { OrderTrackingResponse } from '@/services/http/order';

export interface TrackingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loading: boolean;
  data: OrderTrackingResponse | null;
}

export function TrackingDialog({ open, onOpenChange, loading, data }: TrackingDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Shipment Tracking</DialogTitle>
          <DialogDescription>
            {data ? `${data.courier.toUpperCase()} — ${data.trackingNumber}` : 'Fetching latest courier status'}
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <p className="py-6 text-center text-sm text-gray-500">Loading tracking details...</p>
        ) : data ? (
          <div className="space-y-4">
            {data.tracking?.summary?.status && (
              <div className="flex items-center justify-between border-b pb-3">
                <span className="text-xs font-medium text-gray-600">Current Status</span>
                <Badge variant={data.tracking.delivered ? 'success' : 'info'}>{data.tracking.summary.status}</Badge>
              </div>
            )}

            {data.tracking?.manifest && data.tracking.manifest.length > 0 ? (
              <ul className="max-h-72 space-y-3 overflow-y-auto pr-1 text-xs">
                {data.tracking.manifest.map((entry, idx) => (
                  <li key={idx} className="border-l-2 border-blue-200 pl-3">
                    <p className="font-medium text-gray-800">{entry.manifest_description}</p>
                    <p className="text-gray-500">
                      {[entry.city_name, entry.manifest_date, entry.manifest_time].filter(Boolean).join(' · ')}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-4 text-center text-xs text-gray-500">No tracking history available yet.</p>
            )}
          </div>
        ) : (
          <p className="py-4 text-center text-xs text-gray-500">No tracking data found.</p>
        )}
      </DialogContent>
    </Dialog>
  );
}
