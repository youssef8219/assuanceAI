import { useEffect } from 'react';
import { trackEvent } from '@/components/MetaPixel';

export const useAITracking = () => {
  // Suivi lorsqu'une nouvelle demande est soumise via l'IA
  const trackNewAIDemand = (demandType: string, additionalData: Record<string, any> = {}) => {
    trackEvent('SubmitDemand', {
      content_name: `Demande ${demandType}`,
      content_category: 'AI_Interaction',
      content_type: 'demand',
      ...additionalData
    });
  };

  // Suivi lorsqu'un utilisateur interagit avec l'agent IA
  const trackAIAgentInteraction = (interactionType: string, details: Record<string, any> = {}) => {
    trackEvent('AIAgentInteraction', {
      interaction_type: interactionType,
      ...details
    });
  };

  // Suivi de la complétion d'une conversation avec l'IA
  const trackConversationComplete = (conversationData: {
    duration: number;
    messagesCount: number;
    demandType?: string;
    email?: string;
    name?: string;
    demand_id?: string;
  }) => {
    trackEvent('CompleteConversation', {
      ...conversationData,
      content_category: 'AI_Conversation'
    });
  };

  return {
    trackNewAIDemand,
    trackAIAgentInteraction,
    trackConversationComplete
  };
};

// Fonction utilitaire pour le suivi des pages
const usePageView = (pageName: string, additionalData: Record<string, any> = {}) => {
  useEffect(() => {
    trackEvent('PageView', {
      page_name: pageName,
      ...additionalData
    });
  }, [pageName, additionalData]);
};

export default usePageView;
