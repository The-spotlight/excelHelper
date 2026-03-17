import { Sparkles, ArrowRight } from 'lucide-react';
import { ExcelFunction } from '../types';
import './LearningRecommendation.css';

interface LearningRecommendationProps {
  recommendedFunction: ExcelFunction | null;
  onSelectFunction: (func: ExcelFunction) => void;
}

export default function LearningRecommendation({
  recommendedFunction,
  onSelectFunction
}: LearningRecommendationProps) {
  if (!recommendedFunction) {
    return null;
  }

  return (
    <div className="learning-recommendation">
      <div className="recommendation-header">
        <Sparkles size={18} className="sparkle-icon" />
        <span>推荐学习</span>
      </div>
      <div className="recommendation-content">
        <div className="recommended-function">
          <h4>{recommendedFunction.name}</h4>
          <p>{recommendedFunction.description}</p>
        </div>
        <button 
          className="start-learning-btn"
          onClick={() => onSelectFunction(recommendedFunction)}
        >
          开始学习
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
