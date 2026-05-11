import { useState, useCallback, useMemo, useEffect } from 'react'
import { motion } from 'framer-motion'
import { MapPin } from 'lucide-react'
import { GoogleMap, useJsApiLoader, Marker, DirectionsRenderer, Circle } from '@react-google-maps/api'

const containerStyle = {
  width: '100%',
  height: '340px'
}

const darkMapStyle = [
  { elementType: "geometry", stylers: [{ color: "#212121" }] },
  { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#212121" }] },
  {
    featureType: "administrative",
    elementType: "geometry",
    stylers: [{ color: "#757575" }],
  },
  {
    featureType: "administrative.country",
    elementType: "labels.text.fill",
    stylers: [{ color: "#9e9e9e" }],
  },
  {
    featureType: "administrative.land_parcel",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "administrative.locality",
    elementType: "labels.text.fill",
    stylers: [{ color: "#bdbdbd" }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [{ color: "#757575" }],
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#181818" }],
  },
  {
    featureType: "poi.park",
    elementType: "labels.text.fill",
    stylers: [{ color: "#616161" }],
  },
  {
    featureType: "poi.park",
    elementType: "labels.text.stroke",
    stylers: [{ color: "#1b1b1b" }],
  },
  {
    featureType: "road",
    elementType: "geometry.fill",
    stylers: [{ color: "#2c2c2c" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#8a8a8a" }],
  },
  {
    featureType: "road.arterial",
    elementType: "geometry",
    stylers: [{ color: "#373737" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#3c3c3c" }],
  },
  {
    featureType: "road.highway.controlled_access",
    elementType: "geometry",
    stylers: [{ color: "#4e4e4e" }],
  },
  {
    featureType: "road.local",
    elementType: "labels.text.fill",
    stylers: [{ color: "#616161" }],
  },
  {
    featureType: "transit",
    elementType: "labels.text.fill",
    stylers: [{ color: "#757575" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#000000" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#3d3d3d" }],
  },
];

export default function MapPlaceholder({ ambulances = [], signals = [] }) {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY
  })

  const [map, setMap] = useState(null)
  const [directions, setDirections] = useState(null)

  const activeAmbulance = useMemo(() => ambulances.find(a => a.status === 'emergency'), [ambulances])

  useEffect(() => {
    if (isLoaded && activeAmbulance && activeAmbulance.destination) {
      const directionsService = new window.google.maps.DirectionsService();
      directionsService.route(
        {
          origin: activeAmbulance.currentLocation,
          destination: activeAmbulance.destination,
          travelMode: window.google.maps.TravelMode.DRIVING,
        },
        (result, status) => {
          if (status === window.google.maps.DirectionsStatus.OK) {
            setDirections(result);
          } else {
            console.error(`error fetching directions ${result}`);
          }
        }
      );
    } else {
      setDirections(null)
    }
  }, [isLoaded, activeAmbulance?.vehicleId, activeAmbulance?.destination])

  const onLoad = useCallback(function callback(map) {
    setMap(map)
  }, [])

  const onUnmount = useCallback(function callback(map) {
    setMap(null)
  }, [])

  const center = useMemo(() => {
    if (activeAmbulance) return activeAmbulance.currentLocation
    return { lat: 11.0168, lng: 76.9558 }
  }, [activeAmbulance])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.3 }}
      className="glass rounded-2xl border border-neon-blue/20 overflow-hidden relative"
    >
      <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
        <div className="flex items-center gap-2">
          <MapPin size={16} className="text-neon-blue" />
          <span className="text-sm font-semibold text-slate-200">
            Live Corridor Map
          </span>
        </div>
        <span className="flex items-center gap-1.5 text-[10px] font-bold text-neon-green bg-neon-green/10 border border-neon-green/30 px-2 py-0.5 rounded-full">
          <span className="w-1.5 h-1.5 bg-neon-green rounded-full animate-pulse" />
          TRACKING ACTIVE
        </span>
      </div>

      <div className="relative w-full" style={{ height: 340 }}>
        {isLoaded ? (
          <GoogleMap
            mapContainerStyle={containerStyle}
            center={center}
            zoom={15}
            options={{
              styles: darkMapStyle,
              disableDefaultUI: true,
              zoomControl: true,
            }}
            onLoad={onLoad}
            onUnmount={onUnmount}
          >
            {ambulances.map(amb => (
              <Marker 
                key={amb._id} 
                position={amb.currentLocation} 
                title={amb.vehicleId}
                label={{
                  text: `🚨 AMBULANCE ${amb.vehicleId} | ETA: ${amb.eta || ''}`,
                  fontSize: '14px',
                  fontWeight: 'bold',
                  color: '#FF2D55',
                  className: 'bg-dark-900/90 px-3 py-1.5 rounded-lg border border-neon-red/50 shadow-[0_0_15px_rgba(255,45,85,0.4)]'
                }}
                icon={{
                  path: 'M 0,-10 L 10,0 L 0,10 L -10,0 Z', // Diamond shape for more visibility
                  fillColor: '#FF2D55',
                  fillOpacity: 1,
                  strokeWeight: 2,
                  strokeColor: '#FFFFFF',
                  scale: 1.5
                }}
              />
            ))}

            {signals.map(sig => (
              <Circle 
                key={`glow-${sig._id}`}
                center={sig.coordinates}
                radius={80}
                options={{
                  fillColor: sig.status === 'OVERRIDE' || sig.status === 'GREEN' ? '#00FF88' : '#FF2D55',
                  fillOpacity: 0.15,
                  strokeWeight: 0,
                  clickable: false
                }}
              />
            ))}

            {signals.map(sig => (
              <Marker 
                key={`marker-${sig._id}`}
                position={sig.coordinates} 
                title={sig.locationName}
                icon={{
                  path: 'M -5,0 L 5,0 L 5,15 L -5,15 Z', 
                  fillColor: sig.status === 'OVERRIDE' ? '#00FF88' : sig.status === 'GREEN' ? '#00FF88' : sig.status === 'RED' ? '#FF2D55' : '#FFB800',
                  fillOpacity: 1,
                  strokeWeight: sig.status === 'OVERRIDE' ? 4 : 1,
                  strokeColor: '#FFFFFF',
                  scale: 1.2
                }}
                label={{
                  text: '●',
                  color: sig.status === 'OVERRIDE' ? '#00FF88' : '#FFFFFF',
                  fontSize: '10px',
                  className: sig.status === 'OVERRIDE' ? 'animate-pulse' : ''
                }}
              />
            ))}

            {directions && (
              <DirectionsRenderer
                directions={directions}
                options={{
                  suppressMarkers: true,
                  polylineOptions: {
                    strokeColor: '#00FF88',
                    strokeOpacity: 0.8,
                    strokeWeight: 6,
                  },
                }}
              />
            )}
          </GoogleMap>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-dark-900">
            <p className="text-slate-500 text-xs animate-pulse">Initializing Geo-Link...</p>
          </div>
        )}
      </div>
    </motion.div>
  )
}