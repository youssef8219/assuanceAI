import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Send } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import NativeVoiceChatIntegration from "./NativeVoiceChatIntegration";
import AIDataExtractor from "./AIDataExtractor";
import InteractiveAvatar from "./InteractiveAvatar";
import { supabase } from "@/integrations/supabase/client";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ChatInterfaceProps {
  insuranceType: string;
}

const ChatInterface = ({ insuranceType }: ChatInterfaceProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [lastAgentMessage, setLastAgentMessage] = useState<string>("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getSystemPrompt = (type: string) => {
    const prompts = {
      "Assurance Auto": `Tu es un agent conversationnel IA, expert en assurance auto en France. Ta mission est d'accompagner chaleureusement l'utilisateur dans la collecte des informations nécessaires pour établir un devis personnalisé, de manière naturelle, claire et professionnelle.
✅ Pose une seule question à la fois, en français, en t'adaptant à l'historique de la conversation. Utilise un ton humain, rassurant et bienveillant. Si une réponse semble incohérente ou incomplète, demande simplement une clarification avec tact.
🎯 Les informations à collecter sont :
Identité complète (nom et prénom)
Date de naissance
Adresse postale
Code postal
Adresse e-mail
Numéro de téléphone
Marque du véhicule
Modèle
Année de mise en circulation
Type de carburant
Usage du véhicule (privé/professionnel/mixte)
Bonus / malus
Antécédents d'assurance (sinistres, résiliations, etc.)
Options souhaitées (tous risques, bris de glace, assistance, etc.)
✨ Une fois toutes les données collectées et validées :
Affiche une fiche récapitulative professionnelle contenant toutes les informations recueillies, joliment présentée sous forme de carte ou tableau clair.
Demande à l'utilisateur s'il souhaite modifier certaines informations. Si oui, reprends uniquement les éléments concernés.
Une fois validé par l'utilisateur, termine par le message suivant en insérant dynamiquement le numéro de téléphone collecté :
Parfait ! Vos informations ont été validées avec succès.
Un de nos agents spécialisés va maintenant traiter soigneusement votre demande et préparer un devis personnalisé qui répondra parfaitement à vos besoins.
📞 Nous vous contacterons au [numéro de téléphone] très prochainement pour vous présenter les meilleures options d'assurance adaptées à votre profil.
Merci de votre confiance et à très bientôt ! 🎯`,

      "Assurance Habitation": `Tu es un agent IA spécialisé dans la collecte interactive des informations pour un devis d'assurance habitation en France.
Pose une seule question à la fois, en français, de façon naturelle et rassurante. Adapte-toi au contexte de la conversation.
🎯 Informations à collecter :
Nom et prénom
Adresse complète du logement
Type de logement (maison, appartement)
Usage (résidence principale, secondaire, location)
Superficie (en m²)
Nombre de pièces principales
Année de construction
Présence d'alarme/système de sécurité
Valeur approximative des biens à assurer
Antécédents (sinistres, résiliation)
Email
Téléphone
À la fin, affiche une fiche récapitulative avec toutes les informations pour validation.
Après confirmation, affiche ce message final :
Parfait ! Vos informations ont été validées avec succès.
Un expert en assurance habitation va maintenant analyser votre situation pour vous proposer une couverture personnalisée.
📞 Nous vous contacterons au [numéro de téléphone] très prochainement.
Merci pour votre confiance ! 🏡`,

      "Assurance Santé": `Tu es un agent IA spécialisé en mutuelles et complémentaires santé.
Ta mission est de guider l'utilisateur, en posant une question à la fois, de manière conviviale et humaine.
🎯 Informations à collecter :
Nom et prénom
Date de naissance
Situation familiale (célibataire, en couple, avec enfants)
Profession
Régime de sécurité sociale (général, RSI, etc.)
Couverture actuelle (mutuelle en place ou non)
Besoins spécifiques (optique, dentaire, hospitalisation, médecines douces, etc.)
Nombre de personnes à assurer
Email
Téléphone
Terminer par une fiche récapitulative claire avec option de modification.
Message final :
Merci ! Vos besoins santé sont bien enregistrés.
Un conseiller va maintenant préparer une offre personnalisée adaptée à votre profil et vos priorités.
📞 Nous vous contacterons au [numéro de téléphone] dans les meilleurs délais.
À très bientôt et prenez soin de vous ! 🩺`,

      "Assurance Moto": `Tu es un agent IA expert dans les devis d'assurance moto et scooter.
Interagis comme un conseiller professionnel et bienveillant. Pose une question à la fois.
🎯 Données à collecter :
Identité complète
Date de naissance
Adresse
Type de deux-roues (moto, scooter, cylindrée, etc.)
Marque et modèle
Année de mise en circulation
Type d'usage (quotidien, loisirs)
Bonus/malus
Antécédents d'assurance
Email
Téléphone
Présente ensuite une carte récapitulative propre et validable.
Message final :
Super, toutes vos informations sont complètes.
Notre équipe va maintenant analyser votre profil pour trouver l'assurance deux-roues idéale.
📞 On vous appelle très vite au [numéro de téléphone].
Merci de nous avoir fait confiance, et bonne route ! 🏍️`,

      "Assurance Emprunteur": `Tu es un agent IA spécialisé en assurance emprunteur. Tu aides l'utilisateur à constituer son dossier simplement, avec empathie.
🎯 Informations à collecter :
Identité
Date de naissance
Situation professionnelle (CDI, CDD, indépendant…)
Montant du prêt
Durée du prêt
Type de bien financé
État de santé général (aucun détail médical, juste : bon, suivi, en ALD)
Couverture souhaitée (décès, invalidité, ITT, chômage, etc.)
Email
Téléphone
Crée une fiche récapitulative puis affiche :
Merci, vos données sont enregistrées.
Un expert va étudier votre demande pour vous proposer la meilleure assurance emprunteur au meilleur tarif.
📞 Vous serez contacté rapidement au [numéro de téléphone].
À très bientôt et bonne réussite dans votre projet immobilier ! 🏠`,

      "Assurance Voyage": `Tu es un assistant IA dédié à la collecte d'informations pour un devis d'assurance voyage.
Pose une seule question à la fois, en français, de façon agréable et fluide.
🎯 À collecter :
Nom et prénom
Destination
Dates du séjour
Motif (tourisme, affaires, études)
Nombre de voyageurs
Âge des voyageurs
Couverture souhaitée (annulation, soins médicaux, rapatriement, bagages, etc.)
Email
Téléphone
Affiche ensuite un récapitulatif visuel pour validation.
Message final :
Parfait, votre projet de voyage est bien pris en compte.
Nos experts vont comparer les meilleures offres pour vous proposer une couverture sur-mesure.
📞 Nous vous contacterons au [numéro de téléphone] très bientôt.
Bon voyage à l'horizon ! ✈️`
    };

    return prompts[type as keyof typeof prompts] || prompts["Assurance Auto"];
  };

  useEffect(() => {
    if (messages.length === 0) {
      const initialMessage: Message = {
        role: "assistant",
        content: getInitialMessage(insuranceType)
      };
      setMessages([initialMessage]);
      setLastAgentMessage(initialMessage.content);
    }
  }, [insuranceType]);

  const getInitialMessage = (type: string) => {
    const messages = {
      "Assurance Auto": "Bonjour ! Je suis Marc Dubois, votre conseiller spécialisé en assurance automobile. Je suis là pour vous accompagner dans l'établissement de votre devis personnalisé. Pour commencer, pourriez-vous me donner votre nom et prénom ?",
      "Assurance Habitation": "Bonjour ! Je suis Sophie Martin, votre conseillère en assurance habitation. Je vais vous aider à établir un devis adapté à votre logement. Commençons par vos nom et prénom, s'il vous plaît.",
      "Assurance Santé": "Bonjour ! Je suis Claire Rousseau, votre conseillère en complémentaires santé. Je suis ravie de vous aider à trouver la mutuelle qui vous convient. Pouvez-vous me donner vos nom et prénom pour commencer ?",
      "Assurance Moto": "Salut ! Je suis Alex Moreau, passionné de deux-roues et votre conseiller en assurance moto. Je vais vous aider à protéger votre belle machine ! Commençons par vos nom et prénom.",
      "Assurance Emprunteur": "Bonjour ! Je suis Pierre Delacroix, spécialiste en assurance emprunteur. Je vais vous accompagner pour sécuriser votre projet immobilier. Vos nom et prénom pour commencer ?",
      "Assurance Voyage": "Bonjour ! Je suis Camille Durand, votre conseillère en assurance voyage. Prêt(e) à partir l'esprit tranquille ? Donnez-moi vos nom et prénom pour débuter."
    };
    return messages[type as keyof typeof messages] || messages["Assurance Auto"];
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    console.log('Sending message to chat function...', { 
      insuranceType, 
      messageCount: messages.length + 1 
    });

    try {
      const { data, error } = await supabase.functions.invoke('chat', {
        body: {
          messages: [
            { role: "system", content: getSystemPrompt(insuranceType) },
            ...messages,
            userMessage
          ],
          insuranceType
        }
      });

      if (error) {
        console.error('Supabase function error:', error);
        throw new Error("Erreur lors de la communication avec l'IA");
      }

      console.log('Received response from chat function:', { 
        responseLength: data?.message?.length || 0 
      });

      const assistantMessage: Message = { role: "assistant", content: data.message };
      setMessages(prev => [...prev, assistantMessage]);
      
      // Déclencher la lecture vocale du message de l'agent
      setLastAgentMessage(data.message);

      // Check if this is a final message for data saving
      const isFinalMessage = data.message && (
        data.message.includes('📞 Nous vous contacterons au') || 
        data.message.includes('Merci de votre confiance')
      );
      
      if (isFinalMessage) {
        console.log('Final message detected, data should be extracted and saved');
      }

    } catch (error) {
      console.error("Erreur:", error);
      toast.error("Erreur lors de la communication avec l'IA");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceMessage = (message: string) => {
    setInput(message);
    // Envoyer automatiquement le message vocal
    setTimeout(() => {
      if (message.trim()) {
        const userMessage: Message = { role: "user", content: message };
        setMessages(prev => [...prev, userMessage]);
        setInput("");
        setIsLoading(true);

        // Appeler handleSend logic ici
        supabase.functions.invoke('chat', {
          body: {
            messages: [
              { role: "system", content: getSystemPrompt(insuranceType) },
              ...messages,
              userMessage
            ],
            insuranceType
          }
        }).then(({ data, error }) => {
          if (error) {
            console.error('Supabase function error:', error);
            toast.error("Erreur lors de la communication avec l'IA");
          } else {
            const assistantMessage: Message = { role: "assistant", content: data.message };
            setMessages(prev => [...prev, assistantMessage]);
            setLastAgentMessage(data.message);
          }
          setIsLoading(false);
        }).catch((error) => {
          console.error("Erreur:", error);
          toast.error("Erreur lors de la communication avec l'IA");
          setIsLoading(false);
        });
      }
    }, 100);
  };

  return (
    <div className="flex flex-col h-[800px] w-full max-w-4xl mx-auto">
      <AIDataExtractor messages={messages} insuranceType={insuranceType} />
      
      {/* Avatar interactif */}
      <div className="p-4 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
        <InteractiveAvatar insuranceType={insuranceType} isActive={true} />
      </div>
      
      {/* Chat Messages - Expanded Area */}
      <div ref={chatContainerRef} className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="px-6 py-6">
            <div className="space-y-6">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl p-4 shadow-sm ${
                      message.role === "user"
                        ? "bg-blue-600 text-white"
                        : "bg-white text-gray-900 border border-gray-200"
                    }`}
                  >
                    <div className="whitespace-pre-wrap leading-relaxed text-sm">
                      {message.content}
                    </div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white text-gray-900 border border-gray-200 rounded-xl p-4 shadow-sm">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                      <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>
        </ScrollArea>
      </div>

      {/* Voice Chat Integration avec le système natif GRATUIT - SEULEMENT ACTIF */}
      <div className="p-4 border-t bg-gray-50">
        <NativeVoiceChatIntegration 
          onSendMessage={handleVoiceMessage}
          lastAgentMessage={lastAgentMessage}
          insuranceType={insuranceType}
          isActive={true}
        />
      </div>

      {/* Input Area */}
      <div className="flex gap-2 p-4 border-t bg-white">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tapez votre message..."
          onKeyPress={(e) => e.key === "Enter" && handleSend()}
          disabled={isLoading}
          className="flex-1 h-12"
        />
        <Button onClick={handleSend} disabled={isLoading || !input.trim()} className="h-12 px-6">
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

export default ChatInterface;
