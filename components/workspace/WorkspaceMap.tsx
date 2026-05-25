'use client';

import { useEffect, useRef } from 'react';

interface Props {
  lat: number;
  lng: number;
  name: string;
}

export default function WorkspaceMap({ lat, lng, name }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    let map: ReturnType<typeof import('leaflet')['map']> | null = null;

    (async () => {
      const L = (await import('leaflet')).default;
      await import('leaflet/dist/leaflet.css');

      // Fix default icon paths broken by webpack
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      if (!ref.current) return;
      map = L.map(ref.current, { zoomControl: true, scrollWheelZoom: false }).setView(
        [lat, lng],
        16
      );

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap',
      }).addTo(map);

      L.marker([lat, lng]).addTo(map).bindPopup(`<b>${name}</b>`).openPopup();
    })();

    return () => {
      map?.remove();
    };
  }, [lat, lng, name]);

  return (
    <div
      ref={ref}
      className="w-full h-64 rounded-2xl overflow-hidden border border-slate-200 z-0"
    />
  );
}