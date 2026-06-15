import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { hcWithType } from 'server/client';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:3000";
const client = hcWithType(SERVER_URL);

const CampaignDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [amount, setAmount] = useState<string>('');
  const [donorName, setDonorName] = useState<string>('');
  
  const { data: campaignData, isLoading } = useQuery({
    queryKey: ['campaign', id],
    queryFn: async () => {
      const res = await client.api.campaigns[':id'].$get({ param: { id: id! } });
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
    enabled: !!id
  });

  const donationMutation = useMutation({
    mutationFn: async (donationData: any) => {
      const res = await client.api.donations.$post({ json: donationData });
      if (!res.ok) throw new Error("Failed to donate");
      return res.json();
    },
    onSuccess: () => {
      alert("Niat donasi tercatat! Silakan lakukan transfer manual.");
      setAmount('');
      setDonorName('');
    },
    onError: () => {
      alert("Terjadi kesalahan. Coba lagi.");
    }
  });

  const handleDonate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount) return;
    
    donationMutation.mutate({
      campaignId: Number(id),
      amount: Number(amount),
      donorName: donorName || 'Hamba Allah',
      paymentMethod: 'Transfer Manual'
    });
  };

  if (isLoading) return <div className="container section">Memuat...</div>;
  if (!campaignData?.data) return <div className="container section">Program tidak ditemukan</div>;

  const campaign = campaignData.data;
  const percentage = Math.min(100, Math.round((campaign.currentAmount / campaign.targetAmount) * 100));

  return (
    <div className="container section">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '3rem' }}>
        
        {/* Left Col - Details */}
        <div>
          <img 
            src={campaign.coverImage || 'https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&q=80&w=1200'} 
            alt={campaign.title}
            style={{ width: '100%', borderRadius: 'var(--radius-lg)', marginBottom: '2rem', height: '400px', objectFit: 'cover' }}
          />
          <span className={`badge badge-${campaign.category.toLowerCase()}`} style={{ marginBottom: '1rem' }}>
            {campaign.category}
          </span>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{campaign.title}</h1>
          <div style={{ color: 'var(--text-muted)', lineHeight: '1.8' }}>
            <p>{campaign.description}</p>
          </div>
        </div>

        {/* Right Col - Donation Box */}
        <div>
          <div className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', position: 'sticky', top: '100px' }}>
            <h3 style={{ marginBottom: '1rem' }}>Progres Donasi</h3>
            <div className="progress-bar-bg" style={{ height: '12px', marginBottom: '1rem' }}>
              <div className="progress-bar-fill" style={{ width: `${percentage}%` }}></div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
              <div>
                <p className="stat-label">Terkumpul</p>
                <p className="stat-value" style={{ fontSize: '1.25rem' }}>Rp {campaign.currentAmount.toLocaleString('id-ID')}</p>
              </div>
              <div className="text-right">
                <p className="stat-label">Target</p>
                <p className="stat-value" style={{ fontSize: '1.25rem' }}>Rp {campaign.targetAmount.toLocaleString('id-ID')}</p>
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '2rem 0' }} />

            <h3 style={{ marginBottom: '1.5rem' }}>Mulai Berdonasi</h3>
            <form onSubmit={handleDonate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>Nama (Opsional)</label>
                <input 
                  type="text" 
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  placeholder="Hamba Allah"
                  style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>Nominal Donasi (Rp) *</label>
                <input 
                  type="number" 
                  required
                  min="10000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Contoh: 50000"
                  style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}
                />
              </div>
              <button 
                type="submit" 
                className="btn-primary" 
                style={{ marginTop: '1rem' }}
                disabled={donationMutation.isPending}
              >
                {donationMutation.isPending ? 'Memproses...' : 'Lanjutkan Donasi'}
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
};

export default CampaignDetail;
