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
    // Vérifier si on est en production
    if (process.env.NODE_ENV !== 'production') {
      console.log('Mode développement: Le Pixel Facebook ne sera pas initialisé');
      return;
    }

    // Vérifier si le script existe déjà
    if (window.fbq) {
      console.log('Facebook Pixel déjà initialisé');
      window.fbq('track', 'PageView');
      return;
    }

    try {
      // Initialisation simplifiée du Pixel Facebook
      const script = document.createElement('script');
      script.id = 'facebook-pixel';
      script.async = true;
      script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      
      // Initialisation de la queue fbq
      window.fbq = function() {
        window.fbq.callMethod ? 
          window.fbq.callMethod.apply(window.fbq, arguments) : 
          window.fbq.queue.push(arguments);
      } as any;
      
      if (!window._fbq) window._fbq = window.fbq;
      window.fbq.push = window.fbq;
      window.fbq.loaded = false;
      window.fbq.version = '2.0';
      window.fbq.queue = [];
      
      // Gestion du chargement du script
      script.onload = () => {
        if (window.fbq) {
          window.fbq.loaded = true;
          window.fbq('init', META_PIXEL_ID);
          window.fbq('track', 'PageView');
          console.log('Facebook Pixel initialisé avec succès');
        }
      };
      
      script.onerror = (error) => {
        console.error('Erreur lors du chargement du script Facebook Pixel:', error);
      };
      
      // Ajout du script au document
      document.head.appendChild(script);
      
      // Nettoyage
      return () => {
        const script = document.getElementById('facebook-pixel');
        if (script) {
          document.head.removeChild(script);
        }
      };
    } catch (error) {
      console.error('Erreur lors de l\'initialisation du Pixel Facebook:', error);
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
