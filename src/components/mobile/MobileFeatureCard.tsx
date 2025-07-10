
import { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface MobileFeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  color: string;
}

const MobileFeatureCard = ({ icon: Icon, title, description, color }: MobileFeatureCardProps) => {
  return (
    <Card className="text-center h-full">
      <CardHeader className="pb-3">
        <div className={`mx-auto w-12 h-12 ${color} rounded-full flex items-center justify-center mb-3`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <h3 className="text-lg font-semibold">{title}</h3>
      </CardHeader>
      <CardContent className="px-4">
        <p className="text-sm text-gray-600 leading-relaxed">
          {description}
        </p>
      </CardContent>
    </Card>
  );
};

export default MobileFeatureCard;
