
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
