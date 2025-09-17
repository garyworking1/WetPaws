import React from 'react';
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import Card from '../ui/Card';
import './UserProfilePage.css';

// Use the official logo as the default profile picture
const defaultProfilePic = 'https://firebasestorage.googleapis.com/v0/b/wetpaws-3aa97.firebasestorage.app/o/Wetpaws_Logo.jpg?alt=media&token=d4cd3a93-4e0d-4835-afbd-cf9694c08725';

const UserProfilePage = () => {
  const { userId } = useParams();
  const [dogProfile, setDogProfile] = useState(null);
  const [spots, setSpots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch dog profile
        const profileQuery = query(collection(db, 'dogProfiles'), where('userId', '==', userId));
        const profileSnapshot = await getDocs(profileQuery);

        if (!profileSnapshot.empty) {
          setDogProfile(profileSnapshot.docs[0].data());
        } else {
          throw new Error('User profile not found.');
        }

        // Fetch user spots
        const spotsQuery = query(collection(db, 'spots'), where('userId', '==', userId));
        const spotsSnapshot = await getDocs(spotsQuery);
        const spotsData = [];
        spotsSnapshot.forEach((doc) => {
          spotsData.push({ id: doc.id, ...doc.data() });
        });
        setSpots(spotsData);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId]);

  if (loading) {
    return <div className="loading-container">Loading profile...</div>;
  }

  if (error) {
    return <div className="error-container">Error: {error}</div>;
  }

  return (
    <div className="user-profile-page">
      {dogProfile && (
        <div className="dog-profile">
          <img 
            src={dogProfile.dogImage || defaultProfilePic} 
            alt={`${dogProfile.dogName}&apos;s profile`}
            className="dog-profile-image"
          />
          <div className="dog-profile-info">
            <h2>{dogProfile.dogName}&apos;s Profile</h2>
            <p><strong>Breed:</strong> {dogProfile.dogBreed}</p>
            <p><strong>Age:</strong> {dogProfile.dogAge}</p>
            <p><em>{dogProfile.dogBio}</em></p>
          </div>
        </div>
      )}

      <div className="user-spots">
        <h3>{dogProfile.dogName}&apos;s Spots</h3>
        {spots.length > 0 ? (
          <div className="spot-list">
            {spots.map((spot) => (
              <Link to={`/spot/${spot.id}`} key={spot.id}>
                <Card 
                  title={spot.spotName} 
                  content={spot.description} 
                  imageUrl={spot.imageUrl} // Pass imageUrl to Card if it exists
                />
              </Link>
            ))}
          </div>
        ) : (
          <p>This user has not created any spots yet.</p>
        )}
      </div>
    </div>
  );
};

export default UserProfilePage;
