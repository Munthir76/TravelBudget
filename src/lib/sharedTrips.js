import { arrayUnion, collection, deleteDoc, doc, onSnapshot, query, setDoc, updateDoc, where } from 'firebase/firestore';
import { db } from './firebase';

const COLLECTION = 'sharedTrips';

// Only these fields of a trip are written when a member edits it
const pick = t => ({
  name: t.name,
  destination: t.destination,
  start: t.start,
  end: t.end,
  budget: t.budget,
  currency: t.currency,
  expenses: t.expenses,
});

// Live list of the trips that include this email address
export function watchSharedTrips(email, onTrips, onError) {
  if (!db) return () => {};
  const q = query(collection(db, COLLECTION), where('members', 'array-contains', email.toLowerCase()));
  return onSnapshot(q, snap => onTrips(snap.docs.map(d => ({ ...d.data(), id: d.id }))), onError);
}

// Turns a private trip into a shared one with its first friend
export function createSharedTrip(trip, owner, friendEmail) {
  const ownerEmail = owner.email.toLowerCase();
  return setDoc(doc(db, COLLECTION, trip.id), {
    ...pick(trip),
    ownerUid: owner.uid,
    ownerEmail,
    members: [ownerEmail, friendEmail],
  });
}

export const addMember = (tripId, email) => updateDoc(doc(db, COLLECTION, tripId), { members: arrayUnion(email) });
export const updateSharedTrip = trip => updateDoc(doc(db, COLLECTION, trip.id), pick(trip));
export const deleteSharedTrip = tripId => deleteDoc(doc(db, COLLECTION, tripId));
