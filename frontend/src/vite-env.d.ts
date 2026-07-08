/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_FIREBASE_API_KEY: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN: string;
  readonly VITE_FIREBASE_PROJECT_ID: string;
  readonly VITE_YAPE_QR_URL: string;
  readonly VITE_YAPE_NUMERO: string;
  readonly VITE_WHATSAPP_NUMERO: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
