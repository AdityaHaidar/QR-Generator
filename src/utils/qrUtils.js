// Default QR code options
export const defaultQROptions = {
  width: 300,
  height: 300,
  type: "svg",
  data: "https://example.com",
  image: "",
  margin: 10,
  qrOptions: {
    typeNumber: 0,
    mode: "Byte",
    errorCorrectionLevel: "Q"
  },
  imageOptions: {
    hideBackgroundDots: true,
    imageSize: 0.4,
    margin: 20,
    crossOrigin: "anonymous"
  },
  dotsOptions: {
    color: "#000000",
    type: "square"
  },
  backgroundOptions: {
    color: "#ffffff"
  },
  cornersSquareOptions: {
    color: "#000000",
    type: "square"
  },
  cornersDotOptions: {
    color: "#000000",
    type: "square"
  }
};

// QR style presets
export const stylePresets = [
  {
    id: 'classic',
    name: 'Classic',
    options: {
      dotsOptions: { type: "square" },
      cornersSquareOptions: { type: "square" },
      cornersDotOptions: { type: "square" }
    }
  },
  {
    id: 'rounded',
    name: 'Rounded',
    options: {
      dotsOptions: { type: "rounded" },
      cornersSquareOptions: { type: "extra-rounded" },
      cornersDotOptions: { type: "dot" }
    }
  },
  {
    id: 'dots',
    name: 'Dots',
    options: {
      dotsOptions: { type: "dots" },
      cornersSquareOptions: { type: "dot" },
      cornersDotOptions: { type: "dot" }
    }
  },
  {
    id: 'classy',
    name: 'Classy',
    options: {
      dotsOptions: { type: "classy" },
      cornersSquareOptions: { type: "extra-rounded" },
      cornersDotOptions: { type: "dot" }
    }
  },
  {
    id: 'classy-rounded',
    name: 'Classy Rounded',
    options: {
      dotsOptions: { type: "classy-rounded" },
      cornersSquareOptions: { type: "extra-rounded" },
      cornersDotOptions: { type: "dot" }
    }
  }
];

// Download QR code as image
export const downloadQR = (qrCode, filename = 'qrcode') => {
  if (!qrCode) return;
  
  qrCode.download({
    name: filename,
    extension: 'png'
  });
};

// Copy QR code to clipboard
export const copyToClipboard = async (qrCode) => {
  if (!qrCode) return false;
  
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    // Get QR code as data URL
    qrCode.getRawData('png').then(blob => {
      const item = new ClipboardItem({ 'image/png': blob });
      navigator.clipboard.write([item]);
    });
    
    return true;
  } catch (err) {
    console.error('Failed to copy: ', err);
    return false;
  }
};