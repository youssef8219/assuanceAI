
import { MessageCircle, Clock, Shield } from "lucide-react";
import MobileHeroSection from "./MobileHeroSection";
import MobileFeatureCard from "./MobileFeatureCard";
import MobileServiceCard from "./MobileServiceCard";
import MobileStepCard from "./MobileStepCard";
import MobileCTA from "./MobileCTA";

const MobileHomePage = () => {
  const features = [
    {
      icon: MessageCircle,
      title: "Chat Intelligent",
      description: "Discutez avec nos conseillers IA spécialisés pour obtenir des conseils personnalisés.",
      color: "bg-blue-600"
    },
    {
      icon: Clock,
      title: "24h/24",
      description: "Obtenez votre devis à tout moment, nos conseillers IA sont toujours disponibles.",
      color: "bg-green-600"
    },
    {
      icon: Shield,
      title: "Sécurisé",
      description: "Vos données sont protégées avec le plus haut niveau de sécurité.",
      color: "bg-purple-600"
    }
  ];

  const services = [
    { title: "Assurance Auto", description: "Protégez votre véhicule", color: "bg-blue-50 border-blue-200" },
    { title: "Assurance Habitation", description: "Sécurisez votre logement", color: "bg-green-50 border-green-200" },
    { title: "Assurance Santé", description: "Complémentaire santé sur-mesure", color: "bg-red-50 border-red-200" },
    { title: "Assurance Moto", description: "Protection complète", color: "bg-orange-50 border-orange-200" },
    { title: "Assurance Emprunteur", description: "Sécurisez votre crédit", color: "bg-purple-50 border-purple-200" },
    { title: "Assurance Voyage", description: "Voyagez en sérénité", color: "bg-teal-50 border-teal-200" }
  ];

  const steps = [
    { step: "1", title: "Choisissez", description: "Sélectionnez dans le menu" },
    { step: "2", title: "Discutez", description: "Échangez avec l'IA" },
    { step: "3", title: "Personnalisez", description: "Adaptez à vos besoins" },
    { step: "4", title: "Obtenez", description: "Recevez votre devis" }
  ];

  return (
    <div className="min-h-screen bg-white">
      <MobileHeroSection 
        title="Votre Conseiller Assurance IA"
        description="Découvrez une nouvelle façon d'obtenir vos devis d'assurance grâce à l'IA. Rapide, personnalisé et disponible 24h/24."
      />

      {/* Features */}
      <div className="px-4 py-8">
        <div className="grid grid-cols-1 gap-4 mb-8">
          {features.map((feature, index) => (
            <MobileFeatureCard
              key={index}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
              color={feature.color}
            />
          ))}
        </div>

        {/* Quick Access to AI Agents */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 shadow-lg mb-6">
          <h2 className="text-xl font-bold text-center text-gray-900 mb-4">
            🤖 Accès Rapide aux Agents IA
          </h2>
          <p className="text-center text-gray-600 mb-4 text-sm">
            Lancez directement une conversation avec nos agents spécialisés
          </p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { name: "Auto", icon: "🚗", type: "auto" },
              { name: "Habitation", icon: "🏠", type: "habitation" },
              { name: "Santé", icon: "🏥", type: "sante" },
              { name: "Moto", icon: "🏍️", type: "moto" },
              { name: "Emprunteur", icon: "🏦", type: "emprunteur" },
              { name: "Voyage", icon: "✈️", type: "voyage" }
            ].map((agent, index) => (
              <button
                key={index}
                onClick={() => window.location.href = `/prospect?insurance=${agent.type}&chat=true`}
                className="bg-white rounded-lg p-3 shadow-md hover:shadow-lg transition-all duration-200 hover:scale-105 border border-blue-100"
              >
                <div className="text-2xl mb-1">{agent.icon}</div>
                <div className="text-sm font-medium text-gray-800">{agent.name}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Voice Chat Feature */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 shadow-lg mb-6">
          <h2 className="text-xl font-bold text-center text-gray-900 mb-4">
            🎤 Parlez avec l'IA
          </h2>
          <div className="space-y-3">
            <div className="bg-white rounded-lg p-3 border border-green-100">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-lg">🎙️</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-800 text-sm">Reconnaissance vocale</h3>
                  <p className="text-gray-600 text-xs">Parlez naturellement, l'IA vous comprend</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg p-3 border border-green-100">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-lg">🔊</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-800 text-sm">Réponse vocale</h3>
                  <p className="text-gray-600 text-xs">L'agent vous répond à voix haute</p>
                </div>
              </div>
            </div>
            
            <div className="text-center mt-3">
              <p className="text-xs text-gray-500">
                💡 Appuyez sur le micro dans le chat pour commencer
              </p>
            </div>
          </div>
        </div>

        {/* Services */}
        <div className="bg-white rounded-lg p-4 shadow-lg mb-8">
          <h2 className="text-xl font-bold text-center text-gray-900 mb-6">
            Nos Services d'Assurance
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {services.map((service, index) => (
              <MobileServiceCard
                key={index}
                title={service.title}
                description={service.description}
                color={service.color}
              />
            ))}
          </div>
        </div>

        {/* How it works */}
        <div className="text-center mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            Comment ça fonctionne ?
          </h2>
          <div className="grid grid-cols-2 gap-4">
            {steps.map((item, index) => (
              <MobileStepCard
                key={index}
                step={item.step}
                title={item.title}
                description={item.description}
              />
            ))}
          </div>
        </div>
      </div>

      <MobileCTA />
    </div>
  );
};

export default MobileHomePage;
