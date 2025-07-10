
import { MessageCircle } from "lucide-react";

interface MobileHeroSectionProps {
  title: string;
  description: string;
}

const MobileHeroSection = ({ title, description }: MobileHeroSectionProps) => {
  return (
    <div className="text-center px-4 py-8 bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
        <MessageCircle className="w-8 h-8 text-blue-600" />
      </div>
      <h1 className="text-2xl font-bold text-gray-900 mb-4 leading-tight">
        {title}
      </h1>
      <p className="text-base text-gray-600 leading-relaxed max-w-sm mx-auto">
        {description}
      </p>
    </div>
  );
};

export default MobileHeroSection;
