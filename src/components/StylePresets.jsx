import React from 'react';
import { stylePresets } from '../utils/qrUtils';

const StylePresets = ({ onStyleChange, currentStyle, isMobile = false }) => {
  if (isMobile) {
    // Mobile horizontal layout
    return (
      <div className="bg-white rounded-lg shadow-md p-4 w-full">
        <h3 className="text-sm font-medium text-gray-700 mb-3 text-center">Quick Styles</h3>
        <div className="flex justify-center space-x-2 overflow-x-auto pb-2">
          {stylePresets.map((preset) => (
            <button
              key={preset.id}
              onClick={() => onStyleChange(preset.options, preset.id)}
              className={`flex-shrink-0 w-12 h-12 border-2 rounded-lg flex items-center justify-center transition-all ${
                currentStyle === preset.id 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              title={preset.name}
            >
              {/* Mini QR representation */}
              <div className="w-8 h-8 grid grid-cols-3 gap-px">
                {[...Array(9)].map((_, i) => (
                  <div
                    key={i}
                    className={`bg-black ${
                      preset.id === 'rounded' ? 'rounded-sm' : 
                      preset.id === 'dots' ? 'rounded-full' :
                      preset.id === 'classy' || preset.id === 'classy-rounded' ? 'rounded-sm' : ''
                    } ${[0, 2, 6, 8].includes(i) ? 'opacity-100' : 'opacity-60'}`}
                  />
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Desktop vertical layout
  return (
    <div className="bg-white rounded-lg shadow-md p-4 w-20">
      <h3 className="text-sm font-medium text-gray-700 mb-3 text-center">Quick Styles</h3>
      <div className="space-y-2">
        {stylePresets.map((preset) => (
          <button
            key={preset.id}
            onClick={() => onStyleChange(preset.options, preset.id)}
            className={`w-12 h-12 border-2 rounded-lg flex items-center justify-center transition-all ${
              currentStyle === preset.id 
                ? 'border-blue-500 bg-blue-50' 
                : 'border-gray-200 hover:border-gray-300'
            }`}
            title={preset.name}
          >
            {/* Mini QR representation */}
            <div className="w-8 h-8 grid grid-cols-3 gap-px">
              {[...Array(9)].map((_, i) => (
                <div
                  key={i}
                  className={`bg-black ${
                    preset.id === 'rounded' ? 'rounded-sm' : 
                    preset.id === 'dots' ? 'rounded-full' :
                    preset.id === 'classy' || preset.id === 'classy-rounded' ? 'rounded-sm' : ''
                  } ${[0, 2, 6, 8].includes(i) ? 'opacity-100' : 'opacity-60'}`}
                />
              ))}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default StylePresets;