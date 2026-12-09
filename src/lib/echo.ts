import Echo from 'laravel-echo';
import Pusher from 'pusher-js';
import { useAuthStore } from '@/features/auth/model/store/useAuthStore';

window.Pusher = Pusher;

const reverbAppKey = import.meta.env.VITE_REVERB_APP_KEY;
const reverbHost = import.meta.env.VITE_REVERB_HOST;
const reverbPort = Number(import.meta.env.VITE_REVERB_PORT || 443);
const isSecure = import.meta.env.VITE_REVERB_SCHEME === 'https';
const apiBaseUrl = import.meta.env.VITE_BASE_URL;

if (!reverbAppKey || !reverbHost || !apiBaseUrl) {
  throw new Error('Reverb or API environment variables are missing');
}

const echo = new Echo({
  broadcaster: 'reverb',
  key: reverbAppKey,

  wsHost: reverbHost,
  wsPort: reverbPort,
  wssPort: reverbPort,

  forceTLS: isSecure,
  enabledTransports: ['ws', 'wss'],

  authEndpoint: `${apiBaseUrl}/broadcasting/auth`,

  auth: {
    headers: {
      get Authorization() {
        const { accessToken, isAuthenticated } =
          useAuthStore.getState();

        if (!isAuthenticated || !accessToken) {
          return '';
        }

        return `Bearer ${accessToken}`;
      },
      Accept: 'application/json',
    },
  },
});

echo.connector.pusher.connection.bind(
  'state_change',
  (states: { previous: string; current: string }) => {
    console.log('[Reverb] Connection:', states.current);
  },
);

echo.connector.pusher.connection.bind('error', (error: unknown) => {
  console.error('[Reverb] Connection Error:', error);
});

window.Echo = echo;

export default echo;