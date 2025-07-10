
interface MobileStepCardProps {
  step: string;
  title: string;
  description: string;
}

const MobileStepCard = ({ step, title, description }: MobileStepCardProps) => {
  return (
    <div className="flex flex-col items-center text-center px-2">
      <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold mb-3 text-sm">
        {step}
      </div>
      <h3 className="font-semibold text-sm mb-2">{title}</h3>
      <p className="text-gray-600 text-xs leading-relaxed">{description}</p>
    </div>
  );
};

export default MobileStepCard;
