// Firebase Configuration
// Note: You need to set up Firebase project first

// Import Firebase SDK in your HTML first:
// <script src="https://www.gstatic.com/firebasejs/9.6.0/firebase-app.js"></script>
// <script src="https://www.gstatic.com/firebasejs/9.6.0/firebase-database.js"></script>

class FirebaseDB {
    constructor() {
        // Your web app's Firebase configuration
        const firebaseConfig = {
            apiKey: "YOUR_API_KEY",
            authDomain: "YOUR_AUTH_DOMAIN",
            databaseURL: "YOUR_DATABASE_URL",
            projectId: "YOUR_PROJECT_ID",
            storageBucket: "YOUR_STORAGE_BUCKET",
            messagingSenderId: "YOUR_SENDER_ID",
            appId: "YOUR_APP_ID"
        };

        // Initialize Firebase
        firebase.initializeApp(firebaseConfig);
        this.database = firebase.database();
    }

    async saveFeedback(data) {
        try {
            const feedbackRef = this.database.ref('feedbacks');
            const newFeedbackRef = feedbackRef.push();
            
            await newFeedbackRef.set({
                ...data,
                createdAt: firebase.database.ServerValue.TIMESTAMP
            });
            
            return { success: true, id: newFeedbackRef.key };
        } catch (error) {
            console.error('Error saving to Firebase:', error);
            return { success: false, error: error.message };
        }
    }
}

// Usage in main script:
// const firebaseDB = new FirebaseDB();
// await firebaseDB.saveFeedback(feedbackData);