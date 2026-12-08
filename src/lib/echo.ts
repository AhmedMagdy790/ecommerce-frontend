import  Echo from 'laravel-echo';
import Pusher from 'pusher-js';
import { useAuthStore } from '@/features/auth/model/store/useAuthStore';

// Define Pusher globally (required by Laravel Echo)

window.Pusher = Pusher;

console.log(`${import.meta.env.VITE_BASE_URL || ''}/broadcasting/auth`)
// Instantiate Laravel Echo with Reverb / Pusher
const reverbAppKey = import.meta.env.VITE_PUSHER_APP_KEY;

if (!reverbAppKey) {
  throw new Error("VITE_PUSHER_APP_KEY is missing");
}


const isSecure = import.meta.env.VITE_PUSHER_SCHEME === "https";
const wsPort = Number(import.meta.env.VITE_PUSHER_PORT || 8080);

const echo = new Echo({
  broadcaster: "reverb",
  key: reverbAppKey,

  wsHost: import.meta.env.VITE_PUSHER_HOST || "127.0.0.1",
  wsPort,
  wssPort: wsPort,

  forceTLS: isSecure,
  enabledTransports: isSecure ? ["wss"] : ["ws"],

  authEndpoint: `${import.meta.env.VITE_BASE_URL}/broadcasting/auth`,

  auth: {
    headers: {
      get Authorization() {
        const token = useAuthStore.getState().accessToken;
        return token ? `Bearer ${token}` : "";
      },
      Accept: "application/json",
    },
  },
});


window.Echo = echo;

export default echo;