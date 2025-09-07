import React from 'react';
import QRGenerator from './components/QRGenerator';

function App() {
  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4">

        <h1 className="text-4xl font-bold text-center text-gray-800 mb-8">
          QR Code Generator
        </h1>

        <QRGenerator />

        <p className="mt-6 text-center text-s text-gray-500">
          made by <span className="font-bold">cyanLychee</span>
        </p>
      </div>
    </div>
  );
}

export default App;