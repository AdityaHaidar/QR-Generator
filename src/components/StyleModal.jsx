import React, { useState } from 'react';
import { stylePresets } from '../utils/qrUtils';

const StyleModal = ({ isOpen, onClose, qrOptions, onOptionsChange }) => {
  const [activeTab, setActiveTab] = useState('style');

  if (!isOpen) return null;

  const handleStyleChange = (styleType, value) => {
    const newOptions = { ...qrOptions };
    
    if (styleType === 'dotsType') {
      newOptions.dotsOptions = { ...newOptions.dotsOptions, type: value };
    } else if (styleType === 'dotsColor') {
      newOptions.dotsOptions = { ...newOptions.dotsOptions, color: value };
    } else if (styleType === 'backgroundColor') {
      newOptions.backgroundOptions = { ...newOptions.backgroundOptions, color: value };
    } else if (styleType === 'cornersSquareType') {
      newOptions.cornersSquareOptions = { ...newOptions.cornersSquareOptions, type: value };
    } else if (styleType === 'cornersSquareColor') {
      newOptions.cornersSquareOptions = { ...newOptions.cornersSquareOptions, color: value };
    } else if (styleType === 'cornersDotType') {
      newOptions.cornersDotOptions = { ...newOptions.cornersDotOptions, type: value };
    } else if (styleType === 'cornersDotColor') {
      newOptions.cornersDotOptions = { ...newOptions.cornersDotOptions, color: value };
    }
    
    onOptionsChange(newOptions);
  };

  const applyPreset = (preset) => {
    const newOptions = { ...qrOptions };
    Object.assign(newOptions.dotsOptions, preset.options.dotsOptions);
    Object.assign(newOptions.cornersSquareOptions, preset.options.cornersSquareOptions);
    Object.assign(newOptions.cornersDotOptions, preset.options.cornersDotOptions);
    onOptionsChange(newOptions);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-800">Customize QR Code</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
          >
            ×
          </button>
        </div>

        <div className="p-6">
          {/* Style Presets */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Style Presets</h3>
            <div className="grid grid-cols-5 gap-4">
              {stylePresets.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => applyPreset(preset)}
                  className="flex flex-col items-center p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 transition-colors"
                >
                  <div className="w-16 h-16 border border-gray-300 rounded mb-2 flex items-center justify-center">
                    {/* Mini QR representation */}
                    <div className="w-12 h-12 grid grid-cols-5 gap-px">
                      {[...Array(25)].map((_, i) => (
                        <div
                          key={i}
                          className={`bg-black ${
                            preset.id === 'rounded' ? 'rounded-sm' : 
                            preset.id === 'dots' ? 'rounded-full' :
                            preset.id === 'classy' || preset.id === 'classy-rounded' ? 'rounded-sm' : ''
                          } ${
                            [0, 1, 2, 3, 4, 5, 9, 10, 14, 15, 19, 20, 21, 22, 23, 24].includes(i) 
                              ? 'opacity-100' 
                              : Math.random() > 0.5 ? 'opacity-100' : 'opacity-0'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="text-sm text-gray-600">{preset.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Color Customization */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Colors</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Foreground Color */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Foreground Color
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="color"
                    value={qrOptions.dotsOptions.color}
                    onChange={(e) => handleStyleChange('dotsColor', e.target.value)}
                    className="w-12 h-10 rounded border border-gray-300"
                  />
                  <input
                    type="text"
                    value={qrOptions.dotsOptions.color}
                    onChange={(e) => handleStyleChange('dotsColor', e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="#000000"
                  />
                </div>
              </div>

              {/* Background Color */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Background Color
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="color"
                    value={qrOptions.backgroundOptions.color}
                    onChange={(e) => handleStyleChange('backgroundColor', e.target.value)}
                    className="w-12 h-10 rounded border border-gray-300"
                  />
                  <input
                    type="text"
                    value={qrOptions.backgroundOptions.color}
                    onChange={(e) => handleStyleChange('backgroundColor', e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="#ffffff"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Shape Customization */}
          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Shapes</h3>
            <div className="space-y-4">
              {/* Dots Style */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Data Dots Style
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {['square', 'rounded', 'dots', 'classy', 'classy-rounded'].map((type) => (
                    <button
                      key={type}
                      onClick={() => handleStyleChange('dotsType', type)}
                      className={`px-3 py-2 text-sm rounded border ${
                        qrOptions.dotsOptions.type === type
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Corner Squares Style */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Corner Squares Style
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {['square', 'extra-rounded', 'dot'].map((type) => (
                    <button
                      key={type}
                      onClick={() => handleStyleChange('cornersSquareType', type)}
                      className={`px-3 py-2 text-sm rounded border ${
                        qrOptions.cornersSquareOptions.type === type
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1).replace('-', ' ')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-4 p-6 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="px-6 py-2 text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default StyleModal;