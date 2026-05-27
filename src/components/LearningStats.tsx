import './LearningStats.css';

interface LearningStatsProps {
  favoritesCount: number;
  viewedCount: number;
  totalCount: number;
}

export default function LearningStats({ favoritesCount, viewedCount, totalCount }: LearningStatsProps) {
  const progress = totalCount > 0 ? Math.round((viewedCount / totalCount) * 100) : 0;

  return (
    <div className="learning-stats">
      <div className="stat-item">
        <span className="stat-value">{favoritesCount}</span>
        <span className="stat-label">已收藏</span>
      </div>
      <div className="stat-divider" />
      <div className="stat-item">
        <span className="stat-value">{viewedCount}</span>
        <span className="stat-label">已查看</span>
      </div>
      <div className="stat-divider" />
      <div className="stat-item">
        <span className="stat-value">{progress}%</span>
        <span className="stat-label">学习进度</span>
      </div>
      <div className="stat-progress-bar">
        <div className="stat-progress-fill" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
