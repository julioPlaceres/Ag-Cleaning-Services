import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, auth } from '../config/firebase';
import { handleFirestoreError, OperationType } from './firestoreError';
import {
  SEED_PRICING_CONFIG,
  SEED_LOCATIONS,
  SEED_GALLERY,
  SEED_REVIEWS,
} from './seedData';

const listeners = new Set();

export function subscribeDataChanges(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notifyChange(scope) {
  for (const fn of listeners) {
    try {
      fn(scope);
    } catch (e) {
      console.error(e);
    }
  }
}

function clampString(val, maxLen) {
  return String(val ?? '').trim().slice(0, maxLen);
}

function toIsoDate(ts) {
  if (!ts) return new Date().toISOString();
  if (typeof ts === 'string') return ts;
  if (typeof ts?.toDate === 'function') return ts.toDate().toISOString();
  return new Date().toISOString();
}

// ============================================================================
// PRICING CONFIG (Public Read, Owner Write)
// ============================================================================
export async function getPricingConfig() {
  const path = 'settings/pricingConfig';
  try {
    const snap = await getDoc(doc(db, 'settings', 'pricingConfig'));
    if (snap.exists()) {
      const data = snap.data();
      return {
        regular: data.regular ?? SEED_PRICING_CONFIG.regular,
        deep: data.deep ?? SEED_PRICING_CONFIG.deep,
        declutter: data.declutter ?? SEED_PRICING_CONFIG.declutter,
        moveInOut: data.moveInOut ?? SEED_PRICING_CONFIG.moveInOut,
        afterConstruction: data.afterConstruction ?? SEED_PRICING_CONFIG.afterConstruction,
        airbnb: data.airbnb ?? SEED_PRICING_CONFIG.airbnb,
        commercial: data.commercial ?? SEED_PRICING_CONFIG.commercial,
      };
    }
    return structuredClone(SEED_PRICING_CONFIG);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function savePricingConfig(config) {
  const path = 'settings/pricingConfig';
  const payload = {
    regular: config.regular,
    deep: config.deep,
    declutter: config.declutter,
    moveInOut: config.moveInOut,
    afterConstruction: config.afterConstruction,
    airbnb: config.airbnb,
    commercial: config.commercial,
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'settings', 'pricingConfig'), payload);
    notifyChange('pricing');
    return config;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function resetPricingConfig() {
  return savePricingConfig(structuredClone(SEED_PRICING_CONFIG));
}

// ============================================================================
// LOCATIONS (Public Read, Owner Write)
// ============================================================================
/** @returns {Promise<Array<{ id: string; name: string; county?: string; zip?: string; lat: number; lng: number; notes?: string; createdAt?: string }>>} */
export async function getLocations() {
  const path = 'locations';
  try {
    const snap = await getDocs(query(collection(db, 'locations'), limit(100)));
    if (snap.empty) return SEED_LOCATIONS;
    return /** @type {any} */ (
      snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAt: toIsoDate(d.data().createdAt),
      }))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addLocation(location) {
  const path = 'locations';
  const record = {
    name: clampString(location.name, 80),
    county: clampString(location.county || 'Upstate NY', 80),
    zip: clampString(location.zip || '', 40),
    lat: Number(location.lat),
    lng: Number(location.lng),
    notes: clampString(
      location.notes || 'Residential and commercial cleaning & organizing available.',
      300
    ),
    createdAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, 'locations'), record);
    notifyChange('locations');
    return { id: docRef.id, ...record, createdAt: new Date().toISOString() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteLocation(locationId) {
  const path = `locations/${locationId}`;
  try {
    await deleteDoc(doc(db, 'locations', locationId));
    notifyChange('locations');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Free OpenStreetMap Nominatim lookup for Upstate NY cities.
 */
export async function lookupCityCoordinates(cityName) {
  const queryText = cityName.toLowerCase().includes('ny')
    ? cityName
    : `${cityName}, New York, USA`;
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
    queryText
  )}`;
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error('Coordinate lookup service is currently unavailable.');
  }
  const results = await res.json();
  if (!Array.isArray(results) || results.length === 0) {
    throw new Error(`No coordinates found for "${cityName}". Enter latitude & longitude manually.`);
  }
  return {
    lat: Number(parseFloat(results[0].lat).toFixed(4)),
    lng: Number(parseFloat(results[0].lon).toFixed(4)),
    displayName: results[0].display_name,
  };
}

// ============================================================================
// GALLERY (Public Read, Owner Write)
// ============================================================================
/** @returns {Promise<Array<{ id: string; url: string; caption: string; category?: string; createdAt?: string }>>} */
export async function getGalleryImages() {
  const path = 'gallery';
  try {
    const snap = await getDocs(query(collection(db, 'gallery'), limit(60)));
    if (snap.empty) return SEED_GALLERY;
    return /** @type {any} */ (
      snap.docs
        .map((d) => ({
          id: d.id,
          ...d.data(),
          createdAt: toIsoDate(d.data().createdAt),
        }))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * @param {{ file?: File | null, url?: string, caption?: string, category?: string }} params
 */
export async function addGalleryImage({
  file = null,
  url = '',
  caption = '',
  category = 'Deep Cleaning',
}) {
  const path = 'gallery';
  let finalUrl = clampString(url, 2048);

  if (file) {
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const storageRef = ref(storage, `gallery/${Date.now()}_${safeName}`);
      await uploadBytes(storageRef, file);
      finalUrl = clampString(await getDownloadURL(storageRef), 2048);
    } catch (err) {
      console.error('Firebase Storage upload error:', err);
      throw new Error(
        'File upload requires Firebase Storage to be enabled in your Firebase Console, or you can paste an image URL instead.'
      );
    }
  }

  if (!finalUrl) {
    throw new Error('Please upload an image file or provide an image URL.');
  }

  const record = {
    url: finalUrl,
    caption: clampString(caption || 'AG Organizing & Cleaning project', 240),
    category: clampString(category || 'Deep Cleaning', 80),
    createdAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, 'gallery'), record);
    notifyChange('gallery');
    return { id: docRef.id, ...record, createdAt: new Date().toISOString() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteGalleryImage(imageId) {
  const path = `gallery/${imageId}`;
  try {
    await deleteDoc(doc(db, 'gallery', imageId));
    notifyChange('gallery');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ============================================================================
// REVIEWS (Public Read, Owner Write)
// ============================================================================
/** @returns {Promise<Array<{ id: string; author: string; location?: string; rating: number; service?: string; comment: string; date: string; createdAt?: string }>>} */
export async function getReviews() {
  const path = 'reviews';
  try {
    const snap = await getDocs(query(collection(db, 'reviews'), limit(60)));
    if (snap.empty) return SEED_REVIEWS;
    return /** @type {any} */ (
      snap.docs
        .map((d) => ({
          id: d.id,
          ...d.data(),
          createdAt: toIsoDate(d.data().createdAt),
        }))
        .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addReview(review) {
  const path = 'reviews';
  const dateStr = /^\d{4}-\d{2}-\d{2}$/.test(String(review.date || ''))
    ? review.date
    : new Date().toISOString().slice(0, 10);

  const record = {
    author: clampString(review.author, 100),
    location: clampString(review.location || 'Syracuse, NY', 80),
    rating: Math.max(1, Math.min(5, Number(review.rating) || 5)),
    service: clampString(review.service || 'Residential Cleaning', 80),
    comment: clampString(review.comment, 1000),
    date: dateStr,
    createdAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, 'reviews'), record);
    notifyChange('reviews');
    return { id: docRef.id, ...record, createdAt: new Date().toISOString() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteReview(reviewId) {
  const path = `reviews/${reviewId}`;
  try {
    await deleteDoc(doc(db, 'reviews', reviewId));
    notifyChange('reviews');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ============================================================================
// QUOTES (User-Scoped + Owner Full Access)
// ============================================================================
/** @returns {Promise<Array<{ id: string; userId: string; customerName: string; customerEmail: string; customerAddress: string; serviceId: string; serviceName: string; total: number; summaryText: string; status: 'draft' | 'submitted' | 'reviewed'; createdAt: string }>>} */
export async function getQuotesForUser(userId) {
  if (!userId || !auth.currentUser) return [];
  const path = 'quotes';
  try {
    const q = query(
      collection(db, 'quotes'),
      where('userId', '==', userId),
      limit(50)
    );
    const snap = await getDocs(q);
    return /** @type {any} */ (
      snap.docs
        .map((d) => ({
          id: d.id,
          ...d.data(),
          createdAt: toIsoDate(d.data().createdAt),
        }))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/** @returns {Promise<Array<{ id: string; userId: string; customerName: string; customerEmail: string; customerAddress: string; serviceId: string; serviceName: string; total: number; summaryText: string; status: 'draft' | 'submitted' | 'reviewed'; createdAt: string }>>} */
export async function getAllQuotes() {
  if (!auth.currentUser) return [];
  const path = 'quotes';
  try {
    const snap = await getDocs(query(collection(db, 'quotes'), limit(100)));
    return /** @type {any} */ (
      snap.docs
        .map((d) => ({
          id: d.id,
          ...d.data(),
          createdAt: toIsoDate(d.data().createdAt),
        }))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createQuote(quoteData) {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Please sign in with Google to save or submit a quote.');
  }
  const path = 'quotes';
  const breakdown = Array.isArray(quoteData.breakdown)
    ? quoteData.breakdown.slice(0, 30).map((item) => ({
        label: clampString(item.label, 120),
        amount: Number(item.amount) || 0,
      }))
    : [];

  const status = quoteData.status === 'submitted' ? 'submitted' : 'draft';

  const record = {
    userId: uid,
    customerName: clampString(quoteData.customerName || auth.currentUser?.displayName || 'Customer', 120),
    customerEmail: clampString(quoteData.customerEmail || auth.currentUser?.email || 'customer@example.com', 180),
    customerAddress: clampString(quoteData.customerAddress || '', 260),
    serviceId: quoteData.serviceId,
    serviceName: clampString(quoteData.serviceName, 80),
    total: Math.max(0, Math.min(100000, Number(quoteData.total) || 0)),
    summaryText: clampString(quoteData.summaryText || 'Standard package', 500),
    breakdown,
    status,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, 'quotes'), record);
    notifyChange('quotes');
    return {
      id: docRef.id,
      ...record,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateQuoteStatus(quoteId, status) {
  const path = `quotes/${quoteId}`;
  try {
    const refDoc = doc(db, 'quotes', quoteId);
    await updateDoc(refDoc, {
      status,
      updatedAt: serverTimestamp(),
    });
    notifyChange('quotes');
    return { id: quoteId, status };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteQuote(quoteId) {
  const path = `quotes/${quoteId}`;
  try {
    await deleteDoc(doc(db, 'quotes', quoteId));
    notifyChange('quotes');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ============================================================================
// CUSTOMERS & USER PROFILES (PII Restricted to Self or Owner)
// ============================================================================
/** @returns {Promise<Array<{ id: string; name: string; email: string; address: string; role?: string; createdAt?: string }>>} */
export async function getCustomers() {
  if (!auth.currentUser) return [];
  const path = 'users';
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(100)));
    return /** @type {any} */ (
      snap.docs
        .map((d) => ({
          id: d.id,
          ...d.data(),
          createdAt: toIsoDate(d.data().createdAt),
        }))
        .filter((u) => u.role !== 'owner')
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getUserProfile(userId) {
  if (!userId || !auth.currentUser) return null;
  const path = `users/${userId}`;
  try {
    const snap = await getDoc(doc(db, 'users', userId));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      id: snap.id,
      ...data,
      createdAt: toIsoDate(data.createdAt),
      updatedAt: toIsoDate(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function ensureUserProfile(userId, initialData) {
  const path = `users/${userId}`;
  const docRef = doc(db, 'users', userId);
  try {
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const existingData = snap.data();
      if (initialData.role === 'owner' && existingData.role !== 'owner') {
        await updateDoc(docRef, {
          role: 'owner',
          updatedAt: serverTimestamp(),
        });
        return { id: snap.id, ...existingData, role: 'owner' };
      }
      return { id: snap.id, ...existingData };
    }
    const payload = {
      name: clampString(initialData.name || 'Customer', 120),
      email: clampString(initialData.email || 'user@example.com', 180),
      address: clampString(initialData.address || '', 260),
      role: initialData.role === 'owner' ? 'owner' : 'customer',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(docRef, payload);
    notifyChange('customers');
    return {
      id: userId,
      ...payload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveUserProfile(userId, profileData) {
  const path = `users/${userId}`;
  const docRef = doc(db, 'users', userId);
  const clean = {
    name: clampString(profileData.name, 120),
    email: clampString(profileData.email, 180),
    address: clampString(profileData.address, 260),
    updatedAt: serverTimestamp(),
  };

  try {
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      await updateDoc(docRef, clean);
    } else {
      await setDoc(docRef, {
        ...clean,
        role: profileData.role === 'owner' ? 'owner' : 'customer',
        createdAt: serverTimestamp(),
      });
    }
    notifyChange('customers');
    return {
      id: userId,
      name: clean.name,
      email: clean.email,
      address: clean.address,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function addCustomerRecord(customer) {
  const path = 'users';
  const record = {
    name: clampString(customer.name, 120),
    email: clampString(customer.email, 180),
    address: clampString(customer.address, 260),
    role: 'customer',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, 'users'), record);
    notifyChange('customers');
    return {
      id: docRef.id,
      ...record,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCustomerRecord(customerId) {
  const path = `users/${customerId}`;
  try {
    await deleteDoc(doc(db, 'users', customerId));
    notifyChange('customers');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ============================================================================
// EXPLICIT OWNER-TRIGGERED CATALOG SEED (Guarded, never runs on mount)
// ============================================================================
export async function seedDefaultCatalog() {
  const batch = writeBatch(db);
  try {
    batch.set(doc(db, 'settings', 'pricingConfig'), {
      ...SEED_PRICING_CONFIG,
      updatedAt: serverTimestamp(),
    });

    for (const loc of SEED_LOCATIONS) {
      batch.set(doc(db, 'locations', loc.id), {
        name: clampString(loc.name, 80),
        county: clampString(loc.county, 80),
        zip: clampString(loc.zip, 40),
        lat: Number(loc.lat),
        lng: Number(loc.lng),
        notes: clampString(loc.notes, 300),
        createdAt: serverTimestamp(),
      });
    }

    for (const img of SEED_GALLERY) {
      batch.set(doc(db, 'gallery', img.id), {
        url: clampString(img.url, 2048),
        caption: clampString(img.caption, 240),
        category: clampString(img.category, 80),
        createdAt: serverTimestamp(),
      });
    }

    for (const rev of SEED_REVIEWS) {
      batch.set(doc(db, 'reviews', rev.id), {
        author: clampString(rev.author, 100),
        location: clampString(rev.location, 80),
        rating: Number(rev.rating),
        service: clampString(rev.service, 80),
        comment: clampString(rev.comment, 1000),
        date: rev.date,
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
    notifyChange('pricing');
    notifyChange('locations');
    notifyChange('gallery');
    notifyChange('reviews');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch/seedDefaultCatalog');
  }
}
