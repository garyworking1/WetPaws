import React from 'react';
import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import { collection, getDocs } from 'firebase/firestore';
import { db } from './firebase';
import AddSpotForm from './components/forms/AddSpotForm';
import 'leaflet/dist/leaflet.css';

const Map = ({ user, dogProfile }) => {
  const [spots, setSpots] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);

  const fetchSpots = async () => {
    const querySnapshot = await getDocs(collection(db, 'spots'));
    const spotsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setSpots(spotsData);
  };

  useEffect(() => {
    fetchSpots();
  }, []);

  const handleMapClick = (e) => {
    setSelectedLocation(e.latlng);
  };

  const handleSpotAdded = () => {
    fetchSpots();
    setSelectedLocation(null);
  };
  
  const handleLocationSelect = (location) => {
    setSelectedLocation(location);
  };

  const MapEvents = () => {
    useMapEvents({
      click(e) {
        handleMapClick(e);
      },
    });
    return null;
  };

  return (
    <MapContainer center={[51.505, -0.09]} zoom={13} style={{ height: '100vh', width: '100%' }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <MapEvents />
      {spots.map((spot) => (
        <Marker key={spot.id} position={[spot.lat, spot.lng]}>
          <Popup>
            <b>{spot.spotName}</b><br />
            {spot.description}
            {spot.imageUrl && <img src={spot.imageUrl} alt={spot.spotName} style={{width: '100px'}}/>}
          </Popup>
        </Marker>
      ))}
      {selectedLocation && (
        <Marker position={[selectedLocation.lat, selectedLocation.lng]}>
          <Popup>
            <AddSpotForm 
              user={user} 
              dogProfile={dogProfile} 
              onSpotAdded={handleSpotAdded} 
              lat={selectedLocation.lat} 
              lng={selectedLocation.lng} 
              onLocationSelect={handleLocationSelect} 
            />
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
};

Map.propTypes = {
  user: PropTypes.object.isRequired,
  dogProfile: PropTypes.object.isRequired,
};

export default Map;
