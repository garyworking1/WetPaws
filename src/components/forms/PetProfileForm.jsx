import React from 'react';
import PropTypes from 'prop-types';
import { useState } from 'react';
import { collection, addDoc } from 'firebase/firestore';
import { db, storage } from '../../firebase/firebaseConfig';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import './PetProfileForm.css';

const PetProfileForm = ({ user, onProfileCreated }) => {
  const [petName, setPetName] = useState('');
  const [petBio, setPetBio] = useState('');
  const [petAge, setPetAge] = useState('');
  const [petBreed, setPetBreed] = useState('');
  const [petImage, setPetImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleImageChange = (e) => {
    if (e.target.files[0]) {
      const imageFile = e.target.files[0];
      setPetImage(imageFile);
      setImagePreview(URL.createObjectURL(imageFile));
    }
  };

  const handleCreateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    if (!petName) {
      setError('Please enter your pet\'s name.');
      setLoading(false);
      return;
    }

    try {
      let imageUrl = '';
      if (petImage) {
        const imageRef = ref(storage, `pet-profiles/${user.uid}/${petImage.name}`);
        await uploadBytes(imageRef, petImage);
        imageUrl = await getDownloadURL(imageRef);
      }

      const docRef = await addDoc(collection(db, 'petProfiles'), {
        userId: user.uid,
        petName,
        petBio,
        petAge,
        petBreed,
        imageUrl,
      });

      console.log('Pet profile created successfully!');
      setSuccess(true);
      
      if (onProfileCreated) {
        onProfileCreated({
          id: docRef.id,
          petName,
          petBio,
          petAge,
          petBreed,
          imageUrl,
        });
      }
    } catch (error) {
      console.error('Error creating pet profile:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleCreateProfile} className="pet-profile-form">
      <h2>Create Your Pet&apos;s Profile</h2>
      <input
        type="text"
        placeholder="Pet&apos;s Name"
        value={petName}
        onChange={(e) => setPetName(e.target.value)}
      />
      <textarea
        placeholder="Pet&apos;s Bio"
        value={petBio}
        onChange={(e) => setPetBio(e.target.value)}
      />
      <input
        type="number"
        placeholder="Pet&apos;s Age"
        value={petAge}
        onChange={(e) => setPetAge(e.target.value)}
      />
      <input
        type="text"
        placeholder="Pet&apos;s Breed"
        value={petBreed}
        onChange={(e) => setPetBreed(e.target.value)}
      />
      <input
        type="file"
        onChange={handleImageChange}
      />
      {imagePreview && <img src={imagePreview} alt="Pet preview" className="pet-profile-image-preview" />}
      <button type="submit" disabled={loading}>
        {loading ? 'Creating Profile...' : 'Create Profile'}
      </button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {success && <p style={{ color: 'green' }}>Profile created successfully!</p>}
    </form>
  );
};

PetProfileForm.propTypes = {
  user: PropTypes.shape({
    uid: PropTypes.string.isRequired,
  }).isRequired,
  onProfileCreated: PropTypes.func.isRequired,
};

export default PetProfileForm;
