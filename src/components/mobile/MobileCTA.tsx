
import { CheckCircle } from "lucide-react";

const MobileCTA = () => {
  return (
    <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl p-6 text-center mx-4 mb-6">
      <h2 className="text-xl font-bold mb-3">
        Prêt à commencer ?
      </h2>
      <p className="text-sm mb-4 opacity-90 leading-relaxed">
        Utilisez le menu pour accéder à votre conseiller spécialisé
      </p>
      <div className="space-y-2">
        <div className="flex items-center justify-center gap-2 text-sm">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          <span>Gratuit et sans engagement</span>
        </div>
        <div className="flex items-center justify-center gap-2 text-sm">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          <span>Devis en 5 minutes</span>
        </div>
        <div className="flex items-center justify-center gap-2 text-sm">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          <span>Conseils personnalisés</span>
        </div>
      </div>
    </div>
  );
};

export default MobileCTA;
