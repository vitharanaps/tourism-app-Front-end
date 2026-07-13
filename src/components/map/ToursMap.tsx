"use client";
import React, { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { format } from "date-fns";
import { MapPin, Calendar, Users, Navigation, ExternalLink } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

// Fix for default marker icons in Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

interface Tour {
  id: number;
  title: string;
  description: string;
  from_location: string;
  to_location: string;
  price_per_seat: number;
  currency: string;
  images: string[];
  start_date: string;
  end_date: string;
  available_seats: number;
  total_seats: number;
  booked_seats: number;
  schedule_id: number;
  lat?: number;
  lng?: number;
}

interface ToursMapProps {
  tours: Tour[];
  selectedTour?: Tour | null;
  onTourSelect?: (tour: Tour) => void;
}

// Component to handle map view updates
function MapViewUpdater({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

export default function ToursMap({ tours, selectedTour, onTourSelect }: ToursMapProps) {
  const [mapCenter, setMapCenter] = useState<[number, number]>([7.8731, 80.7718]); // Sri Lanka center
  const [mapZoom, setMapZoom] = useState(7);
  const [geocodedTours, setGeocodedTours] = useState<Array<Tour & { coordinates: [number, number] }>>([]);

  // Simple geocoding for Sri Lankan locations (approximate coordinates)
  const sriLankaLocations: Record<string, [number, number]> = {
    "colombo": [6.9271, 79.8612],
    "katunayake": [7.1756, 79.8842],
    "katunayake airport": [7.1756, 79.8842],
    "bandaranaike airport": [7.1756, 79.8842],
    "hikkaduwa": [6.1408, 80.1014],
    "ella": [6.8667, 81.0464],
    "arugambey": [6.8333, 81.8333],
    "arugam bay": [6.8333, 81.8333],
    "kandy": [7.2906, 80.6337],
    "galle": [6.0329, 80.2170],
    "anuradhapura": [8.3114, 80.4037],
    "sigiriya": [7.9569, 80.7597],
    "polonnaruwa": [7.9403, 81.0189],
    "nuwara eliya": [6.9497, 80.7891],
    "negombo": [7.2083, 79.8358],
    "bentota": [6.4214, 79.9958],
    "mirissa": [5.9494, 80.4564],
    "unawatuna": [6.0167, 80.2500],
    "yala": [6.3667, 81.5167],
    "wilpattu": [8.4500, 80.0833],
  };

  const geocodeLocation = (location: string): [number, number] | null => {
    if (!location) return null;
    const normalized = location.toLowerCase().trim();
    
    // Check exact match
    if (sriLankaLocations[normalized]) {
      return sriLankaLocations[normalized];
    }
    
    // Check partial matches
    for (const [key, coords] of Object.entries(sriLankaLocations)) {
      if (normalized.includes(key) || key.includes(normalized)) {
        return coords;
      }
    }
    
    return null;
  };

  useEffect(() => {
    const geocoded = tours
      .map((tour) => {
        const coords = geocodeLocation(tour.from_location);
        if (coords) {
          return { ...tour, coordinates: coords };
        }
        return null;
      })
      .filter((tour): tour is Tour & { coordinates: [number, number] } => tour !== null);

    setGeocodedTours(geocoded);

    // Center map on first tour or default to Sri Lanka
    if (geocoded.length > 0) {
      const avgLat = geocoded.reduce((sum, t) => sum + t.coordinates[0], 0) / geocoded.length;
      const avgLng = geocoded.reduce((sum, t) => sum + t.coordinates[1], 0) / geocoded.length;
      setMapCenter([avgLat, avgLng]);
      setMapZoom(geocoded.length === 1 ? 10 : 8);
    }
  }, [tours]);

  useEffect(() => {
    if (selectedTour) {
      const tour = geocodedTours.find((t) => t.id === selectedTour.id);
      if (tour) {
        setMapCenter(tour.coordinates);
        setMapZoom(12);
      }
    }
  }, [selectedTour, geocodedTours]);

  if (typeof window === "undefined") {
    return <div className="h-full w-full bg-muted animate-pulse" />;
  }

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={mapCenter}
        zoom={mapZoom}
        style={{ height: "100%", width: "100%", zIndex: 0 }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapViewUpdater center={mapCenter} zoom={mapZoom} />
        
        {geocodedTours.map((tour) => {
          const isSelected = selectedTour?.id === tour.id;
          const customIcon = L.divIcon({
            className: "custom-marker",
            html: `
              <div style="
                background-color: ${isSelected ? "#10b981" : "#3b82f6"};
                width: 32px;
                height: 32px;
                border-radius: 50%;
                border: 3px solid white;
                box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-weight: bold;
                font-size: 14px;
                cursor: pointer;
                transition: all 0.2s;
              ">
                ${isSelected ? "✓" : "📍"}
              </div>
            `,
            iconSize: [32, 32],
            iconAnchor: [16, 16],
          });

          return (
            <Marker
              key={tour.id}
              position={tour.coordinates}
              icon={customIcon}
              eventHandlers={{
                click: () => {
                  onTourSelect?.(tour);
                },
              }}
            >
              <Popup>
                <div className="p-2 min-w-[200px]">
                  <h3 className="font-bold text-sm mb-2 line-clamp-2">{tour.title}</h3>
                  <div className="space-y-1 text-xs">
                    <p className="flex items-center gap-1 text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      {tour.from_location} → {tour.to_location}
                    </p>
                    <p className="flex items-center gap-1 text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {format(new Date(tour.start_date), "MMM dd")}
                    </p>
                    <p className="flex items-center gap-1 text-muted-foreground">
                      <Users className="h-3 w-3" />
                      {tour.available_seats} seats available
                    </p>
                    <p className="font-bold text-blue-600">
                      {formatPrice(tour.price_per_seat)} {tour.currency}
                    </p>
                    <Link href={`/single-tour/${tour.id}`}>
                      <Button size="sm" className="w-full mt-2 h-7 text-xs">
                        View Details
                      </Button>
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
