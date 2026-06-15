import React from 'react';
import { Link } from 'react-router-dom';
import type { Campaign } from 'shared';

interface CampaignCardProps {
  campaign: Campaign;
}

const CampaignCard: React.FC<CampaignCardProps> = ({ campaign }) => {
  const percentage = Math.min(100, Math.round((campaign.currentAmount / campaign.targetAmount) * 100));
  
  return (
    <Link to={`/campaign/${campaign.id}`} className="campaign-card">
      <div className="card-image-container">
        <img 
          src={campaign.coverImage || 'https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&q=80&w=800'} 
          alt={campaign.title} 
          className="card-image"
        />
        <div className="card-badge">
          <span className={`badge badge-${campaign.category.toLowerCase()}`}>
            {campaign.category}
          </span>
        </div>
      </div>
      
      <div className="card-content">
        <h3 className="card-title">{campaign.title}</h3>
        
        <div className="progress-section">
          <div className="progress-bar-bg">
            <div 
              className="progress-bar-fill" 
              style={{ width: `${percentage}%` }}
            ></div>
          </div>
          
          <div className="progress-stats">
            <div className="stat">
              <span className="stat-label">Terkumpul</span>
              <span className="stat-value">Rp {campaign.currentAmount.toLocaleString('id-ID')}</span>
            </div>
            <div className="stat text-right">
              <span className="stat-label">Target</span>
              <span className="stat-value">Rp {campaign.targetAmount.toLocaleString('id-ID')}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default CampaignCard;
