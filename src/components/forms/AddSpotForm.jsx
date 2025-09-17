import React from 'react';
import { useState } from 'react';
import PropTypes from 'prop-types';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, storage } from '../../firebase/firebaseConfig';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import './AddSpotForm.css';

const AddSpotForm = ({ user, dogProfile, onSpotAdded, lat, lng }) => {
  const [spotName, setSpotName] = useState('');
  const [description, setDescription] = useState('');
  const [spotImage, setSpotImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [googleMapsUrl, setGoogleMapsUrl] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleImageChange = (e) => {
    if (e.target.files[0]) {
      const imageFile = e.target.files[0];
      setSpotImage(imageFile);
      setImagePreview(URL.createObjectURL(imageFile));
    }
  };
  
  const handleUseMyLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          onLocationSelect({ lat: position.coords.latitude, lng: position.coords.longitude });
        },
        (error) => {
          setError('Error getting location: ' + error.message);
        }
      );
    } else {
      setError('Geolocation is not supported by this browser.');
    }
  };


  const handleAddSpot = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    if (!spotName) {
      setError('Please enter a name for the spot.');
      setLoading(false);
      return;
    }

    if (!description) {
      setError('Please enter a description for the spot.');
      setLoading(false);
      return;
    }

    try {
      let imageUrl = '';
      if (spotImage) {
        const imageRef = ref(storage, `spot-images/${user.uid}/${spotImage.name}`);
        await uploadBytes(imageRef, spotImage);
        imageUrl = await getDownloadURL(imageRef);
      }

      await addDoc(collection(db, 'spots'), {
        userId: user.uid,
        dogName: dogProfile.dogName,
        spotName,
        description,
        lat,
        lng,
        imageUrl,
        googleMapsUrl, // Add Google Maps URL to the document
        timestamp: serverTimestamp(),
      });

      setSpotName('');
      setDescription('');
      setSpotImage(null);
      setImagePreview('');
      setGoogleMapsUrl('');
      setSuccess(true);

      console.log('Spot added successfully!');
      if (onSpotAdded) {
        onSpotAdded();
      }
    } catch (error) {
      console.error('Error adding spot:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleAddSpot} className="add-spot-form">
      <h2>Add a New Spot</h2>
      <button type="button" onClick={handleUseMyLocation}>
        Use My Location
      </button>
      <input
        type="text"
        placeholder="Spot Name"
        value={spotName}
        onChange={(e) => setSpotName(e.target.value)}
      />
      <textarea
        placeholder="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <input
        type="url" // Using type='url' for better semantics
        placeholder="Google Maps URL (optional)"
        value={googleMapsUrl}
        onChange={(e) => setGoogleMapsUrl(e.target.value)}
      />
      <p>Upload an image for the spot:</p>
      <input
        type="file"
        onChange={handleImageChange}
      />
      {imagePreview && <img src={imagePreview} alt="Spot preview" className="spot-image-preview" />}
      <button type="submit" disabled={loading}>
        {loading ? 'Adding Spot...' : 'Add Spot'}
      </button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {success && <p style={{ color: 'green' }}>Spot added successfully!</p>}
    </form>
  );
};

AddSpotForm.propTypes = {
  user: PropTypes.shape({
    uid: PropTypes.string.isRequired,
  }).isRequired,
  dogProfile: PropTypes.shape({
    dogName: PropTypes.string.isRequired,
  }).isRequired,
  onSpotAdded: PropTypes.func.isRequired,
  lat: PropTypes.number.isRequired,
  lng: PropTypes.number.isRequired,
   onLocationSelect: PropTypes.func.isRequired,
};

export default AddSpotForm;
