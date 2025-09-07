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

  // BUG FIX 3: Force re-render QR code when options or text change
  useEffect(() => {
    if (qrCodeRef.current) {
      const updatedOptions = {
        ...qrOptions,
        data: inputText || 'https://example.com'
      };
      qrCodeRef.current.update(updatedOptions);
      
      // Force re-render to canvas to ensure it's always up to date
      if (canvasRef.current) {
        // Clear canvas first
        canvasRef.current.innerHTML = '';
        // Re-append to ensure fresh render
        setTimeout(() => {
          qrCodeRef.current.append(canvasRef.current);
        }, 100);
      }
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

  const handleStylePresetChange = (presetOptions, styleId) => {
    const newOptions = { ...qrOptions };
    Object.assign(newOptions.dotsOptions, presetOptions.dotsOptions);
    Object.assign(newOptions.cornersSquareOptions, presetOptions.cornersSquareOptions);
    Object.assign(newOptions.cornersDotOptions, presetOptions.cornersDotOptions);
    
    // BUG FIX 1: Ensure corner dots color matches corner squares color
    if (newOptions.cornersSquareOptions.color) {
      newOptions.cornersDotOptions = { 
        ...newOptions.cornersDotOptions, 
        color: newOptions.cornersSquareOptions.color 
      };
    }
    
    setQrOptions(newOptions);
    setCurrentStyleId(styleId);
  };

  const handleOptionsChange = (newOptions) => {
    setQrOptions(newOptions);
  };

  // BUG FIX 3: Improved download function that ensures latest QR code
  const handleDownload = () => {
    if (qrCodeRef.current) {
      // Ensure the QR code is up to date before downloading
      const updatedOptions = {
        ...qrOptions,
        data: inputText || 'https://example.com'
      };
      qrCodeRef.current.update(updatedOptions);
      
      // Small delay to ensure update is complete
      setTimeout(() => {
        downloadQR(qrCodeRef.current, 'qrcode');
      }, 200);
    }
  };

  // BUG FIX 3 & 4: Improved copy function with iOS Safari support
  const handleCopy = async () => {
    try {
      if (qrCodeRef.current) {
        // Ensure the QR code is up to date before copying
        const updatedOptions = {
          ...qrOptions,
          data: inputText || 'https://example.com'
        };
        qrCodeRef.current.update(updatedOptions);
        
        // Small delay to ensure update is complete
        await new Promise(resolve => setTimeout(resolve, 200));
        
        // Try multiple methods for better iOS Safari compatibility
        try {
          // Method 1: Modern Clipboard API with blob
          const blob = await qrCodeRef.current.getRawData('png');
          
          // Check if ClipboardItem is available (not on older browsers)
          if (typeof ClipboardItem !== 'undefined') {
            const item = new ClipboardItem({ 'image/png': blob });
            await navigator.clipboard.write([item]);
          } else {
            throw new Error('ClipboardItem not supported');
          }
          
          setCopySuccess(true);
          setTimeout(() => setCopySuccess(false), 2000);
        } catch (clipboardError) {
          console.log('Clipboard API failed, trying alternative method:', clipboardError);
          
          // Method 2: Fallback - Create canvas and try to copy
          try {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = 300;
            canvas.height = 300;
            
            // Get image data URL
            const dataUrl = await new Promise((resolve) => {
              qrCodeRef.current.getRawData('png').then(blob => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.readAsDataURL(blob);
              });
            });
            
            // For iOS Safari, we'll show a message instead of trying to copy
            if (/iPad|iPhone|iPod/.test(navigator.userAgent)) {
              // Create a temporary image element to show
              const img = new Image();
              img.src = dataUrl;
              img.style.maxWidth = '300px';
              img.style.maxHeight = '300px';
              
              // Create a new window/tab to show the image that user can manually save
              const newWindow = window.open('', '_blank');
              if (newWindow) {
                newWindow.document.write(`
                  <html>
                    <head><title>QR Code - Long press to save</title></head>
                    <body style="display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;flex-direction:column;font-family:Arial,sans-serif;">
                      <h2>Long press the QR code below to save it</h2>
                      <img src="${dataUrl}" style="max-width:90vw;max-height:70vh;" alt="QR Code"/>
                      <p style="margin-top:20px;text-align:center;color:#666;">On iOS: Long press the image above and select "Save to Photos"</p>
                    </body>
                  </html>
                `);
                newWindow.document.close();
              }
              
              setCopySuccess(true);
              setTimeout(() => setCopySuccess(false), 3000);
            } else {
              throw new Error('Copy not supported on this device');
            }
          } catch (fallbackError) {
            console.error('All copy methods failed:', fallbackError);
            
            // Last resort: Download instead of copy
            handleDownload();
            
            // Show a different message
            alert('Copy to clipboard is not supported on this device. The QR code has been downloaded instead.');
          }
        }
      }
    } catch (err) {
      console.error('Failed to copy QR code:', err);
      alert('Failed to copy QR code. Please try downloading instead.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-4 sm:p-8">
        {/* Input Section */}
        <div className="mb-6 sm:mb-8">
          <label htmlFor="qr-input" className="block text-lg font-medium text-gray-700 mb-3">
            Enter text or URL:
          </label>
          <input
            id="qr-input"
            type="text"
            value={inputText}
            onChange={handleInputChange}
            className="w-full px-4 py-3 text-base sm:text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter text or URL to generate QR code..."
          />
        </div>

        {/* QR Code Display and Controls */}
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
          {/* QR Code Canvas */}
          <div className="flex-1 flex flex-col items-center w-full">
            <div className="bg-gray-50 p-4 sm:p-8 rounded-lg border-2 border-dashed border-gray-200 mb-4 sm:mb-6 w-full max-w-sm">
              <div ref={canvasRef} className="flex justify-center items-center w-full" style={{ minHeight: '250px', minWidth: '250px' }} />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2 sm:gap-4 justify-center w-full max-w-sm">
              <button
                onClick={handleDownload}
                className="flex items-center px-4 sm:px-6 py-2 sm:py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-sm sm:text-base"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download
              </button>

              <button
                onClick={handleCopy}
                className={`flex items-center px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-medium transition-colors text-sm sm:text-base ${
                  copySuccess 
                    ? 'bg-green-600 text-white' 
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                className="flex items-center px-4 sm:px-6 py-2 sm:py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium text-sm sm:text-base"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v1m0 0h10a2 2 0 012 2v11a4 4 0 01-4 4H7z" />
                </svg>
                Style
              </button>
            </div>

            {/* Mobile Style Presets - Show below QR code on mobile */}
            <div className="block lg:hidden mt-6 w-full max-w-sm">
              <StylePresets 
                onStyleChange={handleStylePresetChange}
                currentStyle={currentStyleId}
                isMobile={true}
              />
            </div>
          </div>

          {/* Desktop Style Presets Sidebar - Hidden on mobile */}
          <div className="hidden lg:block">
            <StylePresets 
              onStyleChange={handleStylePresetChange}
              currentStyle={currentStyleId}
              isMobile={false}
            />
          </div>
        </div>

        {/* Style Modal */}
        <StyleModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          qrOptions={qrOptions}
          onOptionsChange={handleOptionsChange}
          inputText={inputText}
        />
      </div>
    </div>
  );
};

export default QRGenerator;