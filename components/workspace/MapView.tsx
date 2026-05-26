'use client';

import { useEffect, useRef } from 'react';
import { MapPin, ExternalLink } from 'lucide-react';

interface Props {
  lat: number;
  lng: number;
  name: string;
  address: string;
}

export default function MapView({ lat, lng, name, address }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);

  useEffect(() => {
    if (!ref.current) return;

    // Kalau map sudah ada, update view saja
    if (mapRef.current) {
      mapRef.current.setView([lat, lng], 15);
      return;
    }

    // Kalau container sudah punya _leaflet_id, skip
    if ((ref.current as any)._leaflet_id) return;

    let cancelled = false;

    (async () => {
      const L = (await import('leaflet')).default;
      await import('leaflet/dist/leaflet.css');

      if (cancelled || !ref.current) return;
      if ((ref.current as any)._leaflet_id) return;

      // Fix webpack broken icon paths
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      const map = L.map(ref.current, {
        zoomControl: true,
        scrollWheelZoom: false,
        dragging: true,
      }).setView([lat, lng], 15);

      mapRef.current = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
      }).addTo(map);

      const customIcon = L.divIcon({
        html: `
          <div style="
            background:#0f6e56;
            width:36px;height:36px;
            border-radius:50% 50% 50% 0;
            transform:rotate(-45deg);
            border:3px solid #fff;
            box-shadow:0 2px 8px rgba(0,0,0,0.3);
            display:flex;align-items:center;justify-content:center;
          ">
            <div style="
              transform:rotate(45deg);
              color:#fff;
              font-size:16px;
              margin-top:2px;
            ">📍</div>
          </div>
        `,
        className: '',
        iconSize: [36, 36],
        iconAnchor: [18, 36],
        popupAnchor: [0, -40],
      });

      L.marker([lat, lng], { icon: customIcon })
        .addTo(map)
        .bindPopup(
          `<div style="font-family:sans-serif;min-width:160px">
            <p style="font-weight:600;font-size:13px;margin:0 0 4px">${name}</p>
            <p style="font-size:11px;color:#64748b;margin:0">${address}</p>
          </div>`,
          { maxWidth: 220 }
        )
        .openPopup();
    })();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [lat, lng, name, address]);

  const googleMapsUrl = `https://www.google.com/maps?q=${lat},${lng}`;

  return (
    <div className="space-y-3">
      <div
        ref={ref}
        className="w-full h-72 rounded-2xl overflow-hidden border border-slate-200 z-0"
      />
      <div className="flex items-start justify-between gap-4 p-4 rounded-xl border border-slate-200 bg-slate-50">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-teal-100 flex items-center justify-center shrink-0 mt-0.5">
            <MapPin size={15} className="text-teal-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">{name}</p>
            <p className="text-xs text-slate-500 mt-0.5">{address}</p>
          </div>
        </div>
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-xs font-semibold text-teal-600 hover:text-teal-700 whitespace-nowrap shrink-0 mt-1"
        >
          <ExternalLink size={13} />
          Buka di Google Maps
        </a>
      </div>
    </div>
  );
}