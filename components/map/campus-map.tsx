"use client";

import "leaflet/dist/leaflet.css";
import { divIcon } from "leaflet";
import { useEffect } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import type { CampusLocation } from "@/types";

// Ikon marker kustom (inline) agar tidak bergantung pada gambar default Leaflet
// yang sering gagal dimuat oleh bundler.
const markerIcon = divIcon({
  className: "campus-marker",
  html: '<span style="display:flex;height:30px;width:30px;align-items:center;justify-content:center;border-radius:9999px 9999px 9999px 2px;transform:rotate(-45deg);background:#0a53f8;border:2px solid #ffffff;box-shadow:0 6px 16px rgba(15,23,42,.28)"><span style="height:9px;width:9px;border-radius:9999px;background:#ffffff;transform:rotate(45deg)"></span></span>',
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -26],
});

function MapRecenter({
  latitude,
  longitude,
  zoom,
}: {
  latitude: number;
  longitude: number;
  zoom: number;
}) {
  const map = useMap();

  useEffect(() => {
    map.setView([latitude, longitude], zoom, { animate: true });
  }, [map, latitude, longitude, zoom]);

  return null;
}

export default function CampusMap({
  locations,
  defaultCenter,
  defaultZoom = 16,
  showMarkerPopup = false,
}: {
  locations: CampusLocation[];
  defaultCenter?: { latitude: number; longitude: number };
  defaultZoom?: number;
  showMarkerPopup?: boolean;
}) {
  const points = locations.filter(
    (location) =>
      location.latitude !== null && location.longitude !== null,
  );

  const center: [number, number] = defaultCenter
    ? [defaultCenter.latitude, defaultCenter.longitude]
    : points.length > 0
      ? [Number(points[0].latitude), Number(points[0].longitude)]
      : [-6.7533, 108.5135];

  return (
    <MapContainer
      center={center}
      zoom={defaultZoom}
      scrollWheelZoom={false}
      className="h-full w-full"
    >
      <MapRecenter
        latitude={center[0]}
        longitude={center[1]}
        zoom={defaultZoom}
      />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {points.map((location) => (
        <Marker
          key={location.id}
          position={[Number(location.latitude), Number(location.longitude)]}
          title={location.name}
          icon={markerIcon}
        >
          {showMarkerPopup &&
          location.latitude !== null &&
          location.longitude !== null ? (
            <Popup>
              <strong>{location.name}</strong>
              {location.building ? (
                <>
                  <br />
                  {location.building}
                </>
              ) : null}
              {location.description ? (
                <>
                  <br />
                  {location.description}
                </>
              ) : null}
            </Popup>
          ) : null}
        </Marker>
      ))}
    </MapContainer>
  );
}
