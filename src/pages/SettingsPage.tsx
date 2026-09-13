import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Settings, Moon, Globe, Tv, ShieldAlert, Check, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import toast from 'react-hot-toast';

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings } = useApp();

  const [theme, setTheme] = useState(settings.theme);
  const [language, setLanguage] = useState(settings.language);
  const [preferredProviders, setPreferredProviders] = useState<string[]>(settings.preferredProviders);
  const [isDangerModalOpen, setIsDangerModalOpen] = useState(false);

  const ALL_PROVIDERS = ['Netflix', 'HBO Max', 'Prime Video', 'Apple TV', 'Disney+', 'Paramount+', 'Hulu', 'Peacock'];

  const toggleProvider = (p: string) => {
    setPreferredProviders((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]
    );
  };

  const handleSave = () => {
    updateSettings({
      theme,
      language,
      preferredProviders
    });
  };

  const handleClearAllData = () => {
    localStorage.clear();
    setIsDangerModalOpen(false);
    toast.success('Local application data reset. Refreshing...');
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="space-y-8 pb-12 max-w-4xl mx-auto"
    >
      {/* Header */}
      <div className="border-b border-slate-800 pb-6 flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2 text-amber-400">
            <Settings className="w-6 h-6" />
            <h1 className="text-3xl font-extrabold text-slate-100">Preferences & Settings</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Customize theme aesthetics, streaming service availability, and AI behavior.
          </p>
        </div>

        <Button variant="primary" size="md" icon={<Save className="w-4 h-4" />} onClick={handleSave}>
          Save Settings
        </Button>
      </div>

      {/* Theme Section */}
      <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-4">
        <div className="flex items-center space-x-2 text-slate-200 font-bold">
          <Moon className="w-5 h-5 text-amber-400" />
          <h3>Cinematic Dark Theme Mode</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { id: 'cinematic-dark', name: 'Cinematic Dark (Default)', desc: 'Slate dark canvas with gold accents' },
            { id: 'midnight-blue', name: 'Midnight Blue', desc: 'Deep cosmic blue tint' },
            { id: 'deep-black', name: 'Deep OLED Black', desc: 'True black contrast for OLED displays' }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTheme(t.id as any)}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                theme === t.id
                  ? 'bg-amber-500/10 border-amber-500 text-amber-300 font-semibold shadow-md'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold">{t.name}</span>
                {theme === t.id && <Check className="w-4 h-4 text-amber-400" />}
              </div>
              <p className="text-[11px] text-slate-500">{t.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Preferred Streaming Services */}
      <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-4">
        <div className="flex items-center space-x-2 text-slate-200 font-bold">
          <Tv className="w-5 h-5 text-amber-400" />
          <h3>Preferred OTT Streaming Services</h3>
        </div>
        <p className="text-xs text-slate-400">
          CineAI will prioritize streaming badge availability and filter recommendations based on your subscriptions.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {ALL_PROVIDERS.map((p) => {
            const isSelected = preferredProviders.includes(p);
            return (
              <button
                key={p}
                onClick={() => toggleProvider(p)}
                className={`p-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <span>{p}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-amber-400" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Regional Language */}
      <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-4">
        <div className="flex items-center space-x-2 text-slate-200 font-bold">
          <Globe className="w-5 h-5 text-amber-400" />
          <h3>Regional & Language Settings</h3>
        </div>

        <div className="max-w-xs space-y-1">
          <label className="block text-xs text-slate-400 font-semibold">Metadata Language</label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
          >
            <option value="English (US)">English (US)</option>
            <option value="English (UK)">English (UK)</option>
            <option value="Spanish (ES)">Spanish (Español)</option>
            <option value="French (FR)">French (Français)</option>
            <option value="German (DE)">German (Deutsch)</option>
            <option value="Japanese (JP)">Japanese (日本語)</option>
          </select>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="p-6 bg-red-950/20 border border-red-500/30 rounded-2xl space-y-4">
        <div className="flex items-center space-x-2 text-red-400 font-bold">
          <ShieldAlert className="w-5 h-5" />
          <h3>Danger Zone</h3>
        </div>
        <p className="text-xs text-slate-400">
          Reset local storage cache, search history, and saved watchlist items.
        </p>

        <Button variant="danger" size="sm" onClick={() => setIsDangerModalOpen(true)}>
          Clear Local Application Data
        </Button>
      </div>

      {/* Danger Confirmation Modal */}
      <Modal isOpen={isDangerModalOpen} onClose={() => setIsDangerModalOpen(false)} maxWidth="md" title="Reset Application Data?">
        <div className="space-y-4">
          <p className="text-sm text-slate-300">
            This will clear your local watchlist, favorites, and search history entries. Are you sure?
          </p>
          <div className="flex justify-end space-x-3 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setIsDangerModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleClearAllData}>
              Yes, Reset Everything
            </Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
};

export default SettingsPage;
