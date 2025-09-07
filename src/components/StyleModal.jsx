import React, { useState, useEffect, useRef } from 'react';
import QRCodeStyling from 'qr-code-styling';
import { stylePresets } from '../utils/qrUtils';

const StyleModal = ({ isOpen, onClose, qrOptions, onOptionsChange, inputText }) => {
  const [activeTab, setActiveTab] = useState('style');
  const [previewOptions, setPreviewOptions] = useState(qrOptions);
  const previewRef = useRef(null);
  const previewCanvasRef = useRef(null);

  // Initialize preview QR code
  useEffect(() => {
    if (isOpen && !previewRef.current) {
      previewRef.current = new QRCodeStyling({
        ...previewOptions,
        width: 200,
        height: 200,
        data: inputText || 'https://example.com'
      });
    }
  }, [isOpen, inputText]);

  // Update preview when options change
  useEffect(() => {
    if (previewRef.current && isOpen) {
      const updatedOptions = {
        ...previewOptions,
        width: 200,
        height: 200,
        data: inputText || 'https://example.com'
      };
      previewRef.current.update(updatedOptions);
    }
  }, [previewOptions, inputText, isOpen]);

  // Render preview QR code
  useEffect(() => {
    if (previewRef.current && previewCanvasRef.current && isOpen) {
      // Clear previous content
      previewCanvasRef.current.innerHTML = '';
      previewRef.current.append(previewCanvasRef.current);
    }
  }, [previewOptions, isOpen]);

  // Sync preview with main options when modal opens
  useEffect(() => {
    if (isOpen) {
      setPreviewOptions(qrOptions);
    }
  }, [isOpen, qrOptions]);

  if (!isOpen) return null;

  const handleStyleChange = (styleType, value) => {
    const newOptions = { ...previewOptions };
    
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
      // BUG FIX 1: Auto update corner dots color when corner squares color changes
      newOptions.cornersDotOptions = { ...newOptions.cornersDotOptions, color: value };
    } else if (styleType === 'cornersDotType') {
      newOptions.cornersDotOptions = { ...newOptions.cornersDotOptions, type: value };
    } else if (styleType === 'cornersDotColor') {
      newOptions.cornersDotOptions = { ...newOptions.cornersDotOptions, color: value };
    }
    
    setPreviewOptions(newOptions);
  };

  const applyPreset = (preset) => {
    const newOptions = { ...previewOptions };
    Object.assign(newOptions.dotsOptions, preset.options.dotsOptions);
    Object.assign(newOptions.cornersSquareOptions, preset.options.cornersSquareOptions);
    Object.assign(newOptions.cornersDotOptions, preset.options.cornersDotOptions);
    
    // Ensure corner dots color matches corner squares color
    if (newOptions.cornersSquareOptions.color) {
      newOptions.cornersDotOptions = { 
        ...newOptions.cornersDotOptions, 
        color: newOptions.cornersSquareOptions.color 
      };
    }
    
    setPreviewOptions(newOptions);
  };

  const handleApply = () => {
    onOptionsChange(previewOptions);
    onClose();
  };

  // BUG FIX 2: Helper function to check if background is transparent
  const isTransparent = previewOptions.backgroundOptions.color === 'transparent';

  // BUG FIX 2: Function to toggle transparent background
  const toggleTransparent = () => {
    if (isTransparent) {
      // If currently transparent, set to white
      handleStyleChange('backgroundColor', '#ffffff');
    } else {
      // If not transparent, make it transparent
      handleStyleChange('backgroundColor', 'transparent');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-800">Customize QR Code</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
          >
            ×
          </button>
        </div>

        <div className="flex flex-col lg:flex-row">
          {/* Preview Section */}
          <div className="lg:w-1/3 p-6 border-b lg:border-b-0 lg:border-r bg-gray-50">
            <h3 className="text-lg font-semibold text-gray-700 mb-4 text-center">Preview</h3>
            <div className="flex justify-center mb-4">
              <div className="bg-white p-4 rounded-lg shadow-sm border">
                <div ref={previewCanvasRef} className="flex justify-center items-center" style={{ width: '200px', height: '200px' }} />
              </div>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-4">Real-time preview</p>
              <button
                onClick={handleApply}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Apply Changes
              </button>
            </div>
          </div>

          {/* Settings Section */}
          <div className="lg:w-2/3 p-6">
            {/* Style Presets */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">Style Presets</h3>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-4">
                {stylePresets.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => applyPreset(preset)}
                    className="flex flex-col items-center p-3 border-2 border-gray-200 rounded-lg hover:border-blue-500 transition-colors"
                  >
                    <div className="w-12 h-12 border border-gray-300 rounded mb-2 flex items-center justify-center">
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
                    </div>
                    <span className="text-xs text-gray-600 text-center">{preset.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Color Customization */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">Colors</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {/* Foreground Color */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Foreground Color (Data Dots)
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      value={previewOptions.dotsOptions.color}
                      onChange={(e) => handleStyleChange('dotsColor', e.target.value)}
                      className="w-12 h-10 rounded border border-gray-300"
                    />
                    <input
                      type="text"
                      value={previewOptions.dotsOptions.color}
                      onChange={(e) => handleStyleChange('dotsColor', e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      placeholder="#000000"
                    />
                  </div>
                </div>

                {/* Background Color - BUG FIX 2: Improved transparent handling */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Background Color
                  </label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={isTransparent ? '#ffffff' : previewOptions.backgroundOptions.color}
                        onChange={(e) => handleStyleChange('backgroundColor', e.target.value)}
                        className="w-12 h-10 rounded border border-gray-300"
                        disabled={isTransparent}
                      />
                      <input
                        type="text"
                        value={previewOptions.backgroundOptions.color}
                        onChange={(e) => handleStyleChange('backgroundColor', e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        placeholder="#ffffff"
                        disabled={isTransparent}
                      />
                    </div>
                    <button
                      onClick={toggleTransparent}
                      className={`w-full px-3 py-2 text-sm rounded border transition-colors ${
                        isTransparent
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-300 hover:border-gray-400 text-gray-700'
                      }`}
                    >
                      {isTransparent ? '✓ Transparent (Click to add color)' : 'Make Transparent'}
                    </button>
                  </div>
                </div>

                {/* Corner Squares & Dots Color */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Corner Squares & Dots Color
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      value={previewOptions.cornersSquareOptions.color}
                      onChange={(e) => handleStyleChange('cornersSquareColor', e.target.value)}
                      className="w-12 h-10 rounded border border-gray-300"
                    />
                    <input
                      type="text"
                      value={previewOptions.cornersSquareOptions.color}
                      onChange={(e) => handleStyleChange('cornersSquareColor', e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      placeholder="#000000"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">This affects both corner squares and corner dots</p>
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
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {['square', 'rounded', 'dots', 'classy', 'classy-rounded'].map((type) => (
                      <button
                        key={type}
                        onClick={() => handleStyleChange('dotsType', type)}
                        className={`px-3 py-2 text-sm rounded border ${
                          previewOptions.dotsOptions.type === type
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        {type.charAt(0).toUpperCase() + type.slice(1).replace('-', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Corner Squares Style */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Corner Squares Style
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['square', 'extra-rounded', 'dot'].map((type) => (
                      <button
                        key={type}
                        onClick={() => handleStyleChange('cornersSquareType', type)}
                        className={`px-3 py-2 text-sm rounded border ${
                          previewOptions.cornersSquareOptions.type === type
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        {type.charAt(0).toUpperCase() + type.slice(1).replace('-', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Corner Dots Style */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Corner Dots Style
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['square', 'dot'].map((type) => (
                      <button
                        key={type}
                        onClick={() => handleStyleChange('cornersDotType', type)}
                        className={`px-3 py-2 text-sm rounded border ${
                          previewOptions.cornersDotOptions.type === type
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-4 p-6 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="px-6 py-2 text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Apply Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default StyleModal;