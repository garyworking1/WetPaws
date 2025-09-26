import React from 'react';
import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';
import { Link } from 'react-router-dom';
import Card from '../ui/Card';
import './HomePage.css';

const HomePage = () => {
  const [spots, setSpots] = useState([]);

  useEffect(() => {
    const q = query(collection(db, 'spots'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const spotsData = [];
      querySnapshot.forEach((doc) => {
        spotsData.push({ id: doc.id, ...doc.data() });
      });
      setSpots(spotsData);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="homepage">
      <h2>Latest Dog Spots</h2>
      <div className="spot-list">
        {spots.map((spot) => (
          <Link to={`/spot/${spot.id}`} key={spot.id}>
            <Card title={spot.spotName} content={spot.description} />
          </Link>
        ))}
      </div>
    </div>
  );
};

export default HomePage;