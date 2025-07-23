import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

const META_PIXEL_ID = '726238137002168';

export const trackEvent = (eventName: string, eventData: Record<string, any> = {}) => {
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', eventName, eventData);
  } else {
    console.warn('Facebook Pixel not initialized');
  }
};

// Déclaration du type pour fbq
declare global {
  interface Window {
    fbq: {
      (command: 'init', id: string): void;
      (command: 'track', event: string, params?: Record<string, any>): void;
      (command: 'trackCustom', event: string, params?: Record<string, any>): void;
      loaded: boolean;
      version: string;
      queue: any[];
      push: (...args: any[]) => void;
      callMethod?: (...args: any[]) => void;
    };
    _fbq?: any;
  }
}

export const MetaPixel = () => {
  useEffect(() => {
    // Fonction pour initialiser le Pixel
    const initPixel = () => {
      // Vérifier si le script existe déjà
      if (window.fbq) {
        console.log('Facebook Pixel déjà initialisé');
        window.fbq('track', 'PageView');
        return true;
      }

      // Définir le type de la fonction fbq
      const fbqFunction = function(this: any) {
        console.log('Facebook Pixel - Appel de fbq avec les arguments:', arguments);
        // @ts-ignore
        window.fbq.callMethod ? window.fbq.callMethod.apply(window.fbq, arguments) : window.fbq.queue.push(arguments);
      } as unknown as Window['fbq'];
      
      // Initialiser la queue fbq
      window.fbq = fbqFunction;
      
      // Initialiser les propriétés de fbq
      if (!window._fbq) window._fbq = window.fbq;
      window.fbq.push = window.fbq;
      window.fbq.loaded = false;
      window.fbq.version = '2.0';
      window.fbq.queue = [];

      // Créer et ajouter le script
      const script = document.createElement('script');
      script.id = 'facebook-pixel';
      script.async = true;
      script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      
      script.onload = () => {
        console.log('Facebook Pixel - Script chargé avec succès');
        // S'assurer que fbq est bien défini après le chargement
        if (window.fbq) {
          console.log('Facebook Pixel - Initialisation avec ID:', META_PIXEL_ID);
          window.fbq.loaded = true;
          window.fbq('init', META_PIXEL_ID);
          window.fbq('track', 'PageView');
          console.log('Facebook Pixel - PageView envoyé');
        }
      };
      
      script.onerror = (error) => {
        console.error('Erreur lors du chargement du script Facebook Pixel:', error);
      };
      
      document.head.appendChild(script);
      console.log('Facebook Pixel - Script ajouté au DOM');
      return true;
    };

    // Initialisation du Pixel
    const isPixelInitialized = initPixel();
    
    if (isPixelInitialized) {
      // Vérification périodique que le Pixel est bien chargé
      const checkPixelLoaded = setInterval(() => {
        if (window.fbq && window.fbq.loaded) {
          console.log('Facebook Pixel - Vérification: Pixel correctement chargé');
          clearInterval(checkPixelLoaded);
        } else {
          console.log('Facebook Pixel - En attente du chargement du Pixel...');
        }
      }, 1000);

      // Nettoyage
      return () => {
        clearInterval(checkPixelLoaded);
        const script = document.getElementById('facebook-pixel');
        if (script) {
          document.head.removeChild(script);
        }
        // Ne supprimez pas window.fbq car il pourrait être utilisé par d'autres composants
      };
    }
  }, []);

  return (
    <Helmet>
      <meta name="facebook-domain-verification" content="your-verification-hash" />
      <noscript>
        {`
          <img
            height="1"
            width="1"
            style="display:none"
            src="https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1"
            alt="Facebook Pixel"
          />
        `}
      </noscript>
    </Helmet>
  );
};
