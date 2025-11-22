'use client';

export default function DroneFilter({ 
  selectedEnergy, 
  selectedCycles, 
  onEnergyChange, 
  onCyclesChange 
}) {

  const energyOptions = [
    '80-100%',
    '60-79%',
    '40-59%',
    'Less than 40%'
  ];

  const batteryCyclesOptions = [
    'Under 100 cycles',
    '100-300 cycles',
    '300-500 cycles',
    '500-700 cycles',
    'Over 700 cycles'
  ];

  const toggleFilter = (value, filterType) => {
    if (filterType === 'energy') {
      onEnergyChange(selectedEnergy === value ? null : value);
    } else if (filterType === 'cycles') {
      onCyclesChange(selectedCycles === value ? null : value);
    }
  };

  return (
    <div className="w-full max-w-[320px] bg-white p-6 rounded-lg">
      {/* Header */}
      <h2 className="text-2xl font-bold text-[#2F2F2F] mb-6">Filters</h2>

      {/* Energy Section */}
      <div className="mb-8">
        <h3 className="text-base font-semibold text-[#2F2F2F] mb-4">Energy</h3>
        <div className="grid grid-cols-2 gap-2">
          {energyOptions.map((option, index) => (
            <button
              key={index}
              onClick={() => toggleFilter(option, 'energy')}
              className={`px-4 py-3 rounded-lg text-sm font-normal transition-colors ${
                selectedEnergy === option
                  ? 'bg-[#2763DA] text-white'
                  : 'bg-[#F3F4F6] text-[#2F2F2F] hover:bg-[#E5E7EB]'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {/* Battery Cycles Section */}
      <div>
        <h3 className="text-base font-semibold text-[#2F2F2F] mb-4">
          Battery Cycles
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {batteryCyclesOptions.map((option, index) => (
            <button
              key={index}
              onClick={() => toggleFilter(option, 'cycles')}
              className={`px-4 py-3 rounded-lg text-sm font-normal transition-colors ${
                selectedCycles === option
                  ? 'bg-[#2763DA] text-white'
                  : 'bg-[#F3F4F6] text-[#2F2F2F] hover:bg-[#E5E7EB]'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {/* Debug: Show selected filters */}
      {(selectedEnergy !== null || selectedCycles !== null) && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <p className="text-xs font-semibold text-gray-600 mb-2">Selected Filters:</p>
          {selectedEnergy !== null && (
            <div className="mb-2">
              <p className="text-xs text-gray-500">Energy: {selectedEnergy}</p>
            </div>
          )}
          {selectedCycles !== null && (
            <div>
              <p className="text-xs text-gray-500">Cycles: {selectedCycles}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}