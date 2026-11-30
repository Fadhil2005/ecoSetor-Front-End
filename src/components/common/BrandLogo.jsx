import { useState } from 'react';
import { Leaf } from 'lucide-react';

export default function BrandLogo({ variant = 'dark' }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {!imgError ? (
        <img
          src="/images/logo-ecosetor.png"
          alt="Logo EcoSetor"
          className="w-8 h-8 rounded-lg object-contain"
          onError={() => setImgError(true)}
        />
      ) : (
        <div className="w-8 h-8 rounded-lg bg-eco-primary flex items-center justify-center text-white shadow-sm">
          <Leaf className="w-4 h-4" />
        </div>
      )}
      <span
        className={`font-bold text-lg tracking-tight ${
          variant === 'light' ? 'text-white' : 'text-gray-900'
        }`}
      >
        EcoSetor
      </span>
    </div>
  );
}