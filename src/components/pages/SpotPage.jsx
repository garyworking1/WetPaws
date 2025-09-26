import React from 'react';
import PropTypes from 'prop-types';
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, collection, query, where, getDocs, orderBy, onSnapshot, addDoc, serverTimestamp, deleteDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import './SpotPage.css';

// Using the logo URL as a fallback
const defaultSpotImage = 'https://firebasestorage.googleapis.com/v0/b/wetpaws-3aa97.firebasestorage.app/o/Wetpaws_Logo.jpg?alt=media&token=d4cd3a93-4e0d-4835-afbd-cf9694c08725';

const SpotPage = ({ user }) => {
  const { spotId } = useParams();
  const [spot, setSpot] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [dogProfile, setDogProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    const fetchSpot = async () => {
      try {
        const docRef = doc(db, 'spots', spotId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setSpot({ ...docSnap.data(), id: docSnap.id });
        }
      } catch (error) {
        setError('Error fetching spot data.');
        console.error('Error fetching spot:', error);
      }
      setLoading(false);
    };

    setCommentsLoading(true);
    const q = query(collection(db, 'spots', spotId, 'comments'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const commentsData = [];
      querySnapshot.forEach((doc) => {
        commentsData.push({ id: doc.id, ...doc.data() });
      });
      setComments(commentsData);
      setCommentsLoading(false);
    }, (error) => {
      setError('Error fetching comments.');
      console.error('Error fetching comments:', error);
      setCommentsLoading(false);
    });

    const fetchDogProfile = async () => {
      if (user) {
        try {
          const q = query(collection(db, 'dogProfiles'), where('userId', '==', user.uid));
          const querySnapshot = await getDocs(q);
          if (!querySnapshot.empty) {
            setDogProfile(querySnapshot.docs[0].data());
          }
        } catch (error) {
          console.error('Error fetching dog profile:', error);
        }
      }
    };

    fetchSpot();
    fetchDogProfile();
    return () => unsubscribe();
  }, [spotId, user]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      await addDoc(collection(db, 'spots', spotId, 'comments'), {
        userId: user.uid,
        dogName: dogProfile?.dogName || 'A user',
        comment: newComment,
        timestamp: serverTimestamp(),
      });
      setNewComment('');
    } catch (error) {
      setError('Error adding comment.');
      console.error('Error adding comment:', error);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await deleteDoc(doc(db, 'spots', spotId, 'comments', commentId));
    } catch (error) {
      setError('Error deleting comment.');
      console.error('Error deleting comment:', error);
    }
  };

  if (loading) {
    return <div className="loading-container">Loading Spot...</div>;
  }

  return (
    <div className="spot-page">
      {error && <p className="error-message">{error}</p>}
      {spot && (
        <div className="spot-details-container">
          <img src={spot.imageUrl || defaultSpotImage} alt={spot.spotName} className="spot-image" />
          <div className="spot-info">
            <h2>{spot.spotName}</h2>
            <p>{spot.description}</p>
            <p>Added by: <Link to={`/user/${spot.userId}`}>{spot.dogName}</Link></p>
            {spot.googleMapsUrl && (
              <a href={spot.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="google-maps-button">
                View on Google Maps
              </a>
            )}
          </div>
        </div>
      )}

      <div className="comments-section">
        <h3>Comments</h3>
        {user ? (
          <form onSubmit={handleAddComment}>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              required
            />
            <button type="submit">Post Comment</button>
          </form>
        ) : (
          <p>You must be logged in to comment.</p>
        )}

        <div className="comments-list">
          {commentsLoading ? (
            <p>Loading comments...</p>
          ) : comments.length > 0 ? (
            comments.map((comment) => (
              <div key={comment.id} className="comment">
                <p>
                  <Link to={`/user/${comment.userId}`}>{comment.dogName}</Link>: {comment.comment}
                </p>
                {user && user.uid === comment.userId && (
                  <button onClick={() => handleDeleteComment(comment.id)} className="delete-comment-button">Delete</button>
                )}
              </div>
            ))
          ) : (
            <p>No comments yet. Be the first to comment!</p>
          )}
        </div>
      </div>
    </div>
  );
};

SpotPage.propTypes = {
    user: PropTypes.shape({
        uid: PropTypes.string,
    }),
};

export default SpotPage;
