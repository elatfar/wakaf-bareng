import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { hcWithType } from 'server/client';
import CampaignCard from '../components/CampaignCard';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:3000";
const client = hcWithType(SERVER_URL);

const Home: React.FC = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['campaigns'],
    queryFn: async () => {
      const res = await client.api.campaigns.$get();
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    }
  });

  return (
    <div>
      <section className="hero-section">
        <div className="container">
          <h1 className="hero-title">Tebar Kebaikan Bersama</h1>
          <p className="hero-subtitle">
            Platform tepercaya untuk menyalurkan Wakaf, Zakat, dan Sedekah Anda. 
            Bersama membangun umat yang lebih berdaya.
          </p>
          <button className="btn-primary" onClick={() => window.scrollTo({ top: 500, behavior: 'smooth' })}>
            Mulai Berdonasi
          </button>
        </div>
      </section>

      <section className="section container">
        <h2>Program Pilihan</h2>
        
        {isLoading && <p>Memuat program donasi...</p>}
        {isError && <p>Gagal memuat data program.</p>}
        
        <div className="campaigns-grid">
          {data?.data?.map((campaign: any) => (
            <CampaignCard key={campaign.id} campaign={campaign} />
          ))}
          {data?.data?.length === 0 && (
            <p>Belum ada program yang aktif saat ini.</p>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
