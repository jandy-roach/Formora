// src/services/firebaseService.js
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  arrayUnion,
  arrayRemove,
  increment,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase/config';

// Poll operations
export const createPoll = async (pollData, userId) => {
  try {
    const pollId = `poll_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const pollRef = doc(db, 'polls', pollId);
    
    const poll = {
      ...pollData,
      id: pollId,
      creatorId: userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      responses: [],
      totalVotes: 0,
      isActive: true
    };

    await setDoc(pollRef, poll);
    return pollId;
  } catch (error) {
    console.error('Error creating poll:', error);
    throw error;
  }
};

export const getPoll = async (pollId) => {
  try {
    const pollRef = doc(db, 'polls', pollId);
    const pollSnap = await getDoc(pollRef);
    
    if (pollSnap.exists()) {
      return { id: pollSnap.id, ...pollSnap.data() };
    } else {
      throw new Error('Poll not found');
    }
  } catch (error) {
    console.error('Error getting poll:', error);
    throw error;
  }
};

export const getUserPolls = async (userId) => {
  try {
    const pollsRef = collection(db, 'polls');
    const q = query(
      pollsRef, 
      where('creatorId', '==', userId), 
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const polls = [];
    
    querySnapshot.forEach((doc) => {
      polls.push({ id: doc.id, ...doc.data() });
    });
    
    return polls;
  } catch (error) {
    console.error('Error getting user polls:', error);
    throw error;
  }
};

export const votePoll = async (pollId, userId, optionIndex, userInfo = {}) => {
  try {
    const pollRef = doc(db, 'polls', pollId);
    const pollSnap = await getDoc(pollRef);
    
    if (!pollSnap.exists()) {
      throw new Error('Poll not found');
    }
    
    const pollData = pollSnap.data();
    
    // Check if poll is still active
    if (!pollData.isActive) {
      throw new Error('This poll is no longer accepting votes');
    }
    
    // Check deadline
    if (pollData.deadline && new Date() > pollData.deadline.toDate()) {
      throw new Error('Voting deadline has passed');
    }
    
    // Check if user already voted
    const existingVote = pollData.responses?.find(r => r.userId === userId);
    
    if (existingVote && !pollData.allowRevote) {
      throw new Error('You have already voted in this poll');
    }
    
    const voteData = {
      userId: userId,
      optionIndex: optionIndex,
      timestamp: serverTimestamp(),
      userInfo: pollData.anonymous ? {} : userInfo
    };
    
    if (existingVote) {
      // Update existing vote
      const updatedResponses = pollData.responses.map(r => 
        r.userId === userId ? voteData : r
      );
      
      await updateDoc(pollRef, {
        responses: updatedResponses,
        updatedAt: serverTimestamp()
      });
    } else {
      // Add new vote
      await updateDoc(pollRef, {
        responses: arrayUnion(voteData),
        totalVotes: increment(1),
        updatedAt: serverTimestamp()
      });
    }
    
    return true;
  } catch (error) {
    console.error('Error voting on poll:', error);
    throw error;
  }
};

// Form operations
export const createForm = async (formData, userId) => {
  try {
    const formId = `form_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const formRef = doc(db, 'forms', formId);
    
    const form = {
      ...formData,
      id: formId,
      creatorId: userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      responses: [],
      totalResponses: 0,
      isActive: true
    };

    await setDoc(formRef, form);
    return formId;
  } catch (error) {
    console.error('Error creating form:', error);
    throw error;
  }
};

export const getForm = async (formId) => {
  try {
    const formRef = doc(db, 'forms', formId);
    const formSnap = await getDoc(formRef);
    
    if (formSnap.exists()) {
      return { id: formSnap.id, ...formSnap.data() };
    } else {
      throw new Error('Form not found');
    }
  } catch (error) {
    console.error('Error getting form:', error);
    throw error;
  }
};

export const getUserForms = async (userId) => {
  try {
    const formsRef = collection(db, 'forms');
    const q = query(
      formsRef, 
      where('creatorId', '==', userId), 
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const forms = [];
    
    querySnapshot.forEach((doc) => {
      forms.push({ id: doc.id, ...doc.data() });
    });
    
    return forms;
  } catch (error) {
    console.error('Error getting user forms:', error);
    throw error;
  }
};

export const submitForm = async (formId, userId, responses, userInfo = {}) => {
  try {
    const formRef = doc(db, 'forms', formId);
    const formSnap = await getDoc(formRef);
    
    if (!formSnap.exists()) {
      throw new Error('Form not found');
    }
    
    const formData = formSnap.data();
    
    // Check if form is still active
    if (!formData.isActive) {
      throw new Error('This form is no longer accepting responses');
    }
    
    // Check deadline
    if (formData.deadline && new Date() > formData.deadline.toDate()) {
      throw new Error('Form submission deadline has passed');
    }
    
    // Check if user already submitted (if not allowing multiple submissions)
    if (!formData.allowMultipleSubmissions) {
      const existingResponse = formData.responses?.find(r => r.userId === userId);
      if (existingResponse) {
        throw new Error('You have already submitted this form');
      }
    }
    
    const submissionData = {
      userId: userId,
      responses: responses,
      timestamp: serverTimestamp(),
      userInfo: formData.anonymous ? {} : userInfo
    };
    
    await updateDoc(formRef, {
      responses: arrayUnion(submissionData),
      totalResponses: increment(1),
      updatedAt: serverTimestamp()
    });
    
    return true;
  } catch (error) {
    console.error('Error submitting form:', error);
    throw error;
  }
};

// Update poll/form settings
export const updatePollSettings = async (pollId, userId, settings) => {
  try {
    const pollRef = doc(db, 'polls', pollId);
    const pollSnap = await getDoc(pollRef);
    
    if (!pollSnap.exists()) {
      throw new Error('Poll not found');
    }
    
    const pollData = pollSnap.data();
    
    if (pollData.creatorId !== userId) {
      throw new Error('Unauthorized to update this poll');
    }
    
    await updateDoc(pollRef, {
      ...settings,
      updatedAt: serverTimestamp()
    });
    
    return true;
  } catch (error) {
    console.error('Error updating poll settings:', error);
    throw error;
  }
};

export const updateFormSettings = async (formId, userId, settings) => {
  try {
    const formRef = doc(db, 'forms', formId);
    const formSnap = await getDoc(formRef);
    
    if (!formSnap.exists()) {
      throw new Error('Form not found');
    }
    
    const formData = formSnap.data();
    
    if (formData.creatorId !== userId) {
      throw new Error('Unauthorized to update this form');
    }
    
    await updateDoc(formRef, {
      ...settings,
      updatedAt: serverTimestamp()
    });
    
    return true;
  } catch (error) {
    console.error('Error updating form settings:', error);
    throw error;
  }
};

// Delete poll/form
export const deletePoll = async (pollId, userId) => {
  try {
    const pollRef = doc(db, 'polls', pollId);
    const pollSnap = await getDoc(pollRef);
    
    if (!pollSnap.exists()) {
      throw new Error('Poll not found');
    }
    
    const pollData = pollSnap.data();
    
    if (pollData.creatorId !== userId) {
      throw new Error('Unauthorized to delete this poll');
    }
    
    await deleteDoc(pollRef);
    return true;
  } catch (error) {
    console.error('Error deleting poll:', error);
    throw error;
  }
};

export const deleteForm = async (formId, userId) => {
  try {
    const formRef = doc(db, 'forms', formId);
    const formSnap = await getDoc(formRef);
    
    if (!formSnap.exists()) {
      throw new Error('Form not found');
    }
    
    const formData = formSnap.data();
    
    if (formData.creatorId !== userId) {
      throw new Error('Unauthorized to delete this form');
    }
    
    await deleteDoc(formRef);
    return true;
  } catch (error) {
    console.error('Error deleting form:', error);
    throw error;
  }
};