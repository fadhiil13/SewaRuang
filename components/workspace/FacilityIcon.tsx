import {
  Wifi,
  Car,
  Wind,
  Monitor,
  PenSquare,
  Coffee,
  Printer,
  Lock,
  ConciergeBell,
  Clock,
  Sofa,
  CheckCircle2,
  type LucideIcon,
} from 'lucide-react';

interface FacilityConfig {
  icon: LucideIcon;
  label: string;
}

const FACILITY_MAP: Record<string, FacilityConfig> = {
  wifi: { icon: Wifi, label: 'WiFi' },
  parkir: { icon: Car, label: 'Parkir' },
  ac: { icon: Wind, label: 'AC' },
  proyektor: { icon: Monitor, label: 'Proyektor' },
  'papan tulis': { icon: PenSquare, label: 'Papan Tulis' },
  whiteboard: { icon: PenSquare, label: 'Papan Tulis' },
  pantry: { icon: Coffee, label: 'Pantry' },
  print: { icon: Printer, label: 'Printer' },
  printer: { icon: Printer, label: 'Printer' },
  locker: { icon: Lock, label: 'Locker' },
  resepsionis: { icon: ConciergeBell, label: 'Resepsionis' },
  receptionist: { icon: ConciergeBell, label: 'Resepsionis' },
  '24jam': { icon: Clock, label: 'Akses 24 Jam' },
  '24 jam': { icon: Clock, label: 'Akses 24 Jam' },
  'area santai': { icon: Sofa, label: 'Area Santai' },
  lounge: { icon: Sofa, label: 'Area Santai' },
};

interface Props {
  facility: string;
  showLabel?: boolean;
  size?: number;
}

export default function FacilityIcon({
  facility,
  showLabel = true,
  size = 18,
}: Props) {
  const key = facility.toLowerCase();
  const config = FACILITY_MAP[key];
  const Icon = config?.icon ?? CheckCircle2;
  const label = config?.label ?? facility;

  return (
    <div className="flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-teal-50 hover:border-teal-200 transition-colors">
      <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-teal-600 shadow-sm">
        <Icon size={size} />
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-slate-600 text-center capitalize">
          {label}
        </span>
      )}
    </div>
  );
}