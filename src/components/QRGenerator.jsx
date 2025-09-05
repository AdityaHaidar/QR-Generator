import React, { useState, useEffect, useRef } from 'react';
import QRCodeStyling from 'qr-code-styling';
import StyleModal from './StyleModal';
import StylePresets from './StylePresets';
import { defaultQROptions, downloadQR, copyToClipboard } from '../utils/qrUtils';

const QRGenerator = () => {
  const [inputText, setInputText] = useState('https://example.com');
  const [qrOptions, setQrOptions] = useState(defaultQROptions);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentStyleId, setCurrentStyleId] = useState('classic');
  const [copySuccess, setCopySuccess] = useState(false);
  
  const qrCodeRef = useRef(null);
  const canvasRef = useRef(null);

  // Initialize QR code
  useEffect(() => {
    if (!qrCodeRef.current) {
      qrCodeRef.current = new QRCodeStyling(qrOptions);
    }
  }, []);

  // Update QR code when options or text change
  useEffect(() => {
    if (qrCodeRef.current) {
      const updatedOptions = {
        ...qrOptions,
        data: inputText || 'https://example.com'
      };
      qrCodeRef.current.update(updatedOptions);
    }
  }, [inputText, qrOptions]);

  // Render QR code to canvas
  useEffect(() => {
    if (qrCodeRef.current && canvasRef.current) {
      qrCodeRef.current.append(canvasRef.current);
    }
  }, [qrOptions]);

  const handleInputChange = (e) => {
    setInputText(e.target.value);
  };

  const handleStylePresetChange = (presetOptions) => {
    const newOptions = { ...qrOptions };
    Object.assign(newOptions.dotsOptions, presetOptions.dotsOptions);
    Object.assign(newOptions.cornersSquareOptions, presetOptions.cornersSquareOptions);
    Object.assign(newOptions.cornersDotOptions, presetOptions.cornersDotOptions);
    setQrOptions(newOptions);
  };

  const handleOptionsChange = (newOptions) => {
    setQrOptions(newOptions);
  };

  const handleDownload = () => {
    downloadQR(qrCodeRef.current, 'qrcode');
  };

  const handleCopy = async () => {
    try {
      if (qrCodeRef.current) {
        const blob = await qrCodeRef.current.getRawData('png');
        const item = new ClipboardItem({ 'image/png': blob });
        await navigator.clipboard.write([item]);
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      }
    } catch (err) {
      console.error('Failed to copy QR code:', err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-8">
        {/* Input Section */}
        <div className="mb-8">
          <label htmlFor="qr-input" className="block text-lg font-medium text-gray-700 mb-3">
            Enter text or URL:
          </label>
          <input
            id="qr-input"
            type="text"
            value={inputText}
            onChange={handleInputChange}
            className="w-full px-4 py-3 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter text or URL to generate QR code..."
          />
        </div>

        {/* QR Code Display and Controls */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* QR Code Canvas */}
          <div className="flex-1 flex flex-col items-center">
            <div className="bg-gray-50 p-8 rounded-lg border-2 border-dashed border-gray-200 mb-6">
              <div ref={canvasRef} className="flex justify-center items-center min-h-[300px] min-w-[300px]" />
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4">
              <button
                onClick={handleDownload}
                className="flex items-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download
              </button>

              <button
                onClick={handleCopy}
                className={`flex items-center px-6 py-3 rounded-lg font-medium transition-colors ${
                  copySuccess 
                    ? 'bg-green-600 text-white' 
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {copySuccess ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  )}
                </svg>
                {copySuccess ? 'Copied!' : 'Copy'}
              </button>

              <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v1m0 0h10a2 2 0 012 2v11a4 4 0 01-4 4H7z" />
                </svg>
                Style
              </button>
            </div>
          </div>

          {/* Style Presets Sidebar */}
          <StylePresets 
            onStyleChange={handleStylePresetChange}
            currentStyle={currentStyleId}
          />
        </div>

        {/* Style Modal */}
        <StyleModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          qrOptions={qrOptions}
          onOptionsChange={handleOptionsChange}
        />
      </div>
    </div>
  );
};

export default QRGenerator;