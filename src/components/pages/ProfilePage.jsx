import React from 'react';
import PropTypes from 'prop-types';
import { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import PetProfileForm from '../forms/PetProfileForm';
import './ProfilePage.css';

const ProfilePage = ({ user }) => {
  const [petProfiles, setPetProfiles] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPetProfiles = async () => {
    if (user) {
      setLoading(true);
      const q = query(collection(db, 'petProfiles'), where('userId', '==', user.uid));
      const querySnapshot = await getDocs(q);
      const profiles = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPetProfiles(profiles);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPetProfiles();
  }, [user]);

  const handleProfileCreated = (newProfile) => {
    setPetProfiles([...petProfiles, newProfile]);
  };

  if (loading) {
    return <p>Loading profiles...</p>;
  }

  return (
    <div className="profile-page">
      <h2>Your Pet Profiles</h2>
      {petProfiles.length > 0 ? (
        petProfiles.map(profile => (
          <div key={profile.id} className="pet-profile">
            {profile.imageUrl && <img src={profile.imageUrl} alt={profile.petName} className="pet-profile-image" />}
            <h3>{profile.petName}</h3>
            <p>{profile.petBio}</p>
            <p>Age: {profile.petAge}</p>
            <p>Breed: {profile.petBreed}</p>
          </div>
        ))
      ) : (
        <div>
          <p>You haven't created any pet profiles yet.</p>
          <PetProfileForm user={user} onProfileCreated={handleProfileCreated} />
        </div>
      )}
    </div>
  );
};

ProfilePage.propTypes = {
    user: PropTypes.shape({
        uid: PropTypes.string.isRequired,
    }),
};

export default ProfilePage;
