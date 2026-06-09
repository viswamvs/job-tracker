# Job Tracker Dashboard

A simple React + Vite job application dashboard with Firebase Firestore persistence and Firebase Hosting deployment.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a Firebase project in the Firebase console.
3. Enable Firestore in native mode.
4. Add a Web app in Firebase and copy the config values.
5. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```
6. Open `.env` and replace the placeholder values with your Firebase config.

Example `.env` values:
```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=your-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=your-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=1:...:web:...
```

7. Run the app locally:
   ```bash
   npm run dev
   ```

## Firebase Hosting Deployment

1. Install Firebase CLI if you haven't already:
   ```bash
   npm install -g firebase-tools
   ```

2. Log in and initialize hosting:
   ```bash
   firebase login
   firebase init hosting
   ```

3. Choose your Firebase project, use `dist` as the public directory, and configure as a single-page app.
4. Build and deploy:
   ```bash
   npm run build
   firebase deploy
   ```

## Notes

- Data is stored in Firestore under the `applications` collection.
- This starter app includes create and read functionality.
- For production, tighten Firestore security rules and secure your Firebase config accordingly.
