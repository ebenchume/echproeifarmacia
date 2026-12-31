import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { ExternalLink, MapPin } from 'lucide-react';
import { PHARMACY_INFO } from '../i18n';

interface MassingaMapProps {
  heightClass?: string;
}

export function MassingaMap({ heightClass = 'h-[360px]' }: MassingaMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const { lat, lng } = PHARMACY_INFO.coords;

    const map = L.map(mapContainerRef.current, {
      center: [lat, lng],
      zoom: 14,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    // Delivery coverage radius around Vila de Massinga
    L.circle([lat, lng], {
      radius: 2600,
      color: '#1B7F5C',
      weight: 1.5,
      opacity: 0.7,
      fillColor: '#1B7F5C',
      fillOpacity: 0.1,
    }).addTo(map);

    const markerIcon = L.divIcon({
      className: 'echpro-marker',
      html: `<div style="width:36px;height:36px;border-radius:10px;background:#0A4D8C;border:2px solid #FFFFFF;display:flex;align-items:center;justify-content:center;color:#FFFFFF;font-weight:700;font-size:18px;box-shadow:0 4px 12px rgba(10,77,140,0.35);">+</div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 18],
      popupAnchor: [0, -18],
    });

    L.marker([lat, lng], { icon: markerIcon })
      .addTo(map)
      .bindPopup(
        `<div style="font-family:Plus Jakarta Sans,sans-serif;line-height:1.45;min-width:190px;">
          <strong style="color:#0A4D8C;font-size:14px;">Farmácia ECHPRO</strong><br/>
          <span style="color:#102438;font-size:12px;">EN1, Vila de Massinga, Inhambane</span><br/>
          <span style="color:#516274;font-size:11px;">Seg–Sáb: 07:30–20:00 · Dom: 08:30–14:00</span><br/>
          <span style="color:#1B7F5C;font-size:11px;font-weight:600;">Zona de entrega rápida (30–60 min)</span>
        </div>`,
      )
      .openPopup();

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  const directionsUrl = `https://www.openstreetmap.org/?mlat=${PHARMACY_INFO.coords.lat}&mlon=${PHARMACY_INFO.coords.lng}#map=16/${PHARMACY_INFO.coords.lat}/${PHARMACY_INFO.coords.lng}`;

  return (
    <div className="rounded-xl overflow-hidden border border-[#E2E8F0] bg-white">
      <div ref={mapContainerRef} className={`w-full ${heightClass}`} />
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-[#E2E8F0] bg-[#F7F9FB] text-xs text-[#516274]">
        <div className="flex items-center gap-2 min-w-0">
          <MapPin className="w-4 h-4 text-[#0A4D8C] shrink-0" />
          <span className="truncate">{PHARMACY_INFO.address} · Inhambane</span>
        </div>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-semibold text-[#0A4D8C] hover:text-[#083D6F] whitespace-nowrap shrink-0"
        >
          Ver no OpenStreetMap
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
