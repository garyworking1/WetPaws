import React from 'react';
import PropTypes from 'prop-types';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import Map from '../../Map';

const MapPage = ({ user }) => {
  const [petProfiles, setPetProfiles] = useState([]);
  const [selectedPet, setSelectedPet] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPetProfiles = async () => {
      if (user) {
        setLoading(true);
        const q = query(collection(db, 'petProfiles'), where('userId', '==', user.uid));
        const querySnapshot = await getDocs(q);
        const profiles = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setPetProfiles(profiles);
        if (profiles.length > 0) {
          setSelectedPet(profiles[0]);
        }
        setLoading(false);
      }
    };
    fetchPetProfiles();
  }, [user]);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <h1>Map Page</h1>
      {petProfiles.length > 0 ? (
        <Map petProfiles={petProfiles} selectedPet={selectedPet} setSelectedPet={setSelectedPet} />
      ) : (
        <div>
          <p>No pet profiles found. Please add a pet profile.</p>
          <Link to="/profile">Go to Profile</Link>
        </div>
      )}
    </div>
  );
};

MapPage.propTypes = {
  user: PropTypes.object
};

export default MapPage;
