import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, collection, query, orderBy, addDoc, updateDoc, doc, Timestamp } from 'firebase/firestore';
import { CaseItem } from '../types';

let dbInstance: any = null;

export function initFirebase(config: {
  apiKey: string;
  projectId: string;
  appId: string;
  authDomain?: string;
  storageBucket?: string;
  messagingSenderId?: string;
}) {
  try {
    const apps = getApps();
    let app;
    if (apps.length === 0) {
      app = initializeApp({
        apiKey: config.apiKey || 'demo-api-key',
        projectId: config.projectId || 'demo-project',
        appId: config.appId || 'demo-app',
        authDomain: config.authDomain || `${config.projectId || 'demo'}.firebaseapp.com`,
        storageBucket: config.storageBucket || `${config.projectId || 'demo'}.appspot.com`,
        messagingSenderId: config.messagingSenderId || '123456789',
      });
    } else {
      app = apps[0];
    }
    dbInstance = getFirestore(app);
    return { success: true, db: dbInstance };
  } catch (error: any) {
    console.error('Firebase init error:', error);
    return { success: false, error: error.message };
  }
}

export function getDb() {
  return dbInstance;
}
