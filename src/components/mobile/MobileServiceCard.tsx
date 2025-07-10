
interface MobileServiceCardProps {
  title: string;
  description: string;
  color: string;
}

const MobileServiceCard = ({ title, description, color }: MobileServiceCardProps) => {
  return (
    <div className={`p-4 rounded-lg border-2 ${color} h-full`}>
      <h3 className="font-semibold text-base mb-2">{title}</h3>
      <p className="text-gray-600 text-sm leading-relaxed">{description}</p>
    </div>
  );
};

export default MobileServiceCard;
