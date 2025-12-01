import { useState, useEffect } from 'react';
import { siteSettingsAPI } from '../services/api';
import { FiX, FiVolume2 } from 'react-icons/fi';

const AdsBanner = () => {
  const [ads, setAds] = useState([]);
  const [dismissedAds, setDismissedAds] = useState([]);

  useEffect(() => {
    loadAds();
  }, []);

  const loadAds = async () => {
    try {
      const response = await siteSettingsAPI.get();
      const siteAds = response.data?.ads || [];
      setAds(siteAds);
    } catch (error) {
      console.error('Failed to load ads:', error);
    }
  };

  const handleDismiss = (adIndex) => {
    setDismissedAds([...dismissedAds, adIndex]);
  };

  if (ads.length === 0) return null;

  // Show the most recent ad that hasn't been dismissed
  const visibleAd = ads
    .slice()
    .reverse()
    .find((_, index) => !dismissedAds.includes(ads.length - 1 - index));

  if (!visibleAd) return null;

  return (
    <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-4 rounded-lg shadow-lg mb-6 relative">
      <button
        onClick={() => handleDismiss(ads.indexOf(visibleAd))}
        className="absolute top-2 right-2 text-white hover:text-gray-200 transition"
        aria-label="Dismiss"
      >
        <FiX className="w-5 h-5" />
      </button>
      <div className="flex items-start space-x-3">
        <FiVolume2 className="w-6 h-6 mt-1 flex-shrink-0" />
        <div className="flex-1">
          <h3 className="font-semibold text-lg mb-1">{visibleAd.title || 'Announcement'}</h3>
          <p className="text-blue-100">{visibleAd.message}</p>
        </div>
      </div>
    </div>
  );
};

export default AdsBanner;

