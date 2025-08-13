import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const PollVote = () => {
  const { pollId } = useParams();
  const [poll, setPoll] = useState(null);

  useEffect(() => {
    axios.get(`http://localhost:5000/api/poll/${pollId}`)
      .then(res => setPoll(res.data))
      .catch(err => console.error('Failed to fetch poll', err));
  }, [pollId]);

  if (!poll) return <div>Loading poll...</div>;

  return (
    <div>
      <h1>{poll.title}</h1>
      {/* Render poll options and voting UI here */}
    </div>
  );
};

export default PollVote;
