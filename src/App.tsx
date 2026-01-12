import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import SearchBar from './components/SearchBar';
import DrugDetails from './components/DrugDetails';
import SavedAndRecent from './components/SavedAndRecent';
import { DrugLabel } from './types/fda';

export default function App() {
  const [selectedDrug, setSelectedDrug] = useState<DrugLabel | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [recentlyViewed, setRecentlyViewed] = useState<DrugLabel[]>([]);
  const [savedDrugs, setSavedDrugs] = useState<DrugLabel[]>([]);

  useEffect(() => {
    // Load from localStorage
    const recent = localStorage.getItem('recentlyViewed');
    const saved = localStorage.getItem('savedDrugs');

    if (recent) {
      setRecentlyViewed(JSON.parse(recent));
      setHasSearched(true);
    }
    if (saved) {
      setSavedDrugs(JSON.parse(saved));
    }
  }, []);

  const handleDrugSelect = (drug: DrugLabel) => {
    setSelectedDrug(drug);

    // Add to recently viewed (max 10 items)
    const updated = [
      drug,
      ...recentlyViewed.filter(d => d.id !== drug.id)
    ].slice(0, 10);

    setRecentlyViewed(updated);
    localStorage.setItem('recentlyViewed', JSON.stringify(updated));
    setHasSearched(true);
  };

  const handleSaveDrug = (drug: DrugLabel) => {
    const isAlreadySaved = savedDrugs.some(d => d.id === drug.id);

    let updated;
    if (isAlreadySaved) {
      updated = savedDrugs.filter(d => d.id !== drug.id);
    } else {
      updated = [drug, ...savedDrugs];
    }

    setSavedDrugs(updated);
    localStorage.setItem('savedDrugs', JSON.stringify(updated));
  };

  const isSaved = (drugId?: string): boolean => {
    if (!drugId) return false;
    return savedDrugs.some(d => d.id === drugId);
  };

  const handleBackToHome = () => {
    setSelectedDrug(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1
              className="text-2xl font-bold text-blue-600 cursor-pointer"
              onClick={handleBackToHome}
            >
              Drug Cards
            </h1>
            <p className="text-sm text-gray-500">For Medical Students</p>
          </div>

          {/* Search Bar */}
          <SearchBar onDrugSelect={handleDrugSelect} />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {selectedDrug ? (
          <DrugDetails
            drug={selectedDrug}
            onBack={handleBackToHome}
            onSave={handleSaveDrug}
            isSaved={isSaved(selectedDrug.id)}
          />
        ) : (
          <>
            {!hasSearched ? (
              <div className="text-center py-20">
                <Search className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                <h2 className="text-xl font-semibold text-gray-700 mb-2">
                  Search for a drug
                </h2>
                <p className="text-gray-500">
                  Enter generic name, brand name, or other relevant drug name
                </p>
              </div>
            ) : (
              <SavedAndRecent
                recentlyViewed={recentlyViewed}
                savedDrugs={savedDrugs}
                onDrugSelect={handleDrugSelect}
                onRemoveSaved={(drug) => handleSaveDrug(drug)}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
