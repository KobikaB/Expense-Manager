import * as firebase from "firebase";

const config = {
apiKey: "AIzaSyD8Ajr70Sszu8ROz5RgAfZqmz9VOH07GxE",
  authDomain: "kopro-d3ddf.firebaseapp.com",
  databaseURL: "https://kopro-d3ddf-default-rtdb.firebaseio.com",
  projectId: "kopro-d3ddf",
  storageBucket: "kopro-d3ddf.firebasestorage.app",
  messagingSenderId: "197411444342",
  appId: "1:197411444342:web:4c39dade477499cff33157"
};

if (!firebase.apps.length) {
    firebase.initializeApp(config);
}

const db = firebase.database();
const auth = firebase.auth();

export { auth, db };
