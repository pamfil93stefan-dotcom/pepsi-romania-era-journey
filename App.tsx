
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { AppStep, Era } from './types';
import { ERAS } from './constants';
import { transformUserImage, generateEraDescription } from './services/geminiService';

// --- Sub-components ---

const Header: React.FC = () => (
  <header className="p-8 flex flex-col items-center">
    <div className="w-24 h-24 mb-6 drop-shadow-[0_0_25px_rgba(255,255,255,0.3)]">
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
            <circle cx="50" cy="50" r="48" fill="#FFFFFF"/>
            <path d="M50 2 C23.5 2 2 23.5 2 50 C2 52.5 2.2 55 2.6 57.5 C15.5 50.5 31.5 46.5 50 46.5 C68.5 46.5 84.5 50.5 97.4 57.5 C97.8 55 98 52.5 98 50 C98 23.5 76.5 2 50 2 Z" fill="#E31837"/>
            <path d="M50 98 C76.5 98 98 76.5 98 50 C98 47.5 97.8 45 97.4 42.5 C84.5 49.5 68.5 53.5 50 53.5 C31.5 53.5 15.5 49.5 2.6 42.5 C2.2 45 2 47.5 2 50 C2 76.5 23.5 98 50 98 Z" fill="#004B93"/>
        </svg>
    </div>
    <h1 className="text-6xl font-black italic tracking-tighter uppercase text-white mb-2">PEPSI ROMÂNIA</h1>
    <div className="h-1.5 w-32 bg-red-600 rounded-full"></div>
    <p className="mt-4 text-[10px] uppercase tracking-[0.5em] font-bold text-blue-200">Călătoria Generațiilor</p>
  </header>
);

const Footer: React.FC = () => (
  <footer className="p-8 text-center text-[10px] opacity-40 uppercase tracking-[0.3em] font-bold">
    © PepsiCo România • Arhiva Istorică AI
  </footer>
);

export default function App() {
  const [step, setStep] = useState<AppStep>('SELECTION');
  const [selectedEra, setSelectedEra] = useState<Era | null>(null);
  const [animatingEra, setAnimatingEra] = useState<Era | null>(null);
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [resultText, setResultText] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [customCanImages, setCustomCanImages] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem('pepsi_custom_cans_v2');
    return saved ? JSON.parse(saved) : {};
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingForEra, setUploadingForEra] = useState<Era | null>(null);

  useEffect(() => {
    localStorage.setItem('pepsi_custom_cans_v2', JSON.stringify(customCanImages));
  }, [customCanImages]);

  const handleEraSelect = (era: Era) => {
    if (animatingEra) return;
    setAnimatingEra(era);
    
    // Play sound if we had one, otherwise just visual delay
    setTimeout(() => {
        setSelectedEra(era);
        setStep('CAMERA');
        startCamera();
        setAnimatingEra(null);
    }, 700);
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' }, 
        audio: false 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error:", err);
      setError("Te rugăm să permiți accesul la cameră.");
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.85);
        setUserPhoto(dataUrl);
        
        const stream = videoRef.current.srcObject as MediaStream;
        if (stream) stream.getTracks().forEach(track => track.stop());
        
        handleProcess(dataUrl);
      }
    }
  };

  const handleProcess = async (photo: string) => {
    if (!selectedEra) return;
    setStep('PROCESSING');
    setIsProcessing(true);
    setError(null);

    try {
      const [transformedUrl, description] = await Promise.all([
        transformUserImage(photo, selectedEra),
        generateEraDescription(selectedEra)
      ]);
      
      setResultImage(transformedUrl);
      setResultText(description);
      setStep('RESULT');
    } catch (err) {
      setError("AI-ul întâmpină dificultăți tehnice. Încearcă din nou.");
      setStep('CAMERA');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && uploadingForEra) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCustomCanImages(prev => ({ ...prev, [uploadingForEra]: reader.result as string }));
        setUploadingForEra(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerUpload = (e: React.MouseEvent, era: Era) => {
    e.stopPropagation();
    setUploadingForEra(era);
    fileInputRef.current?.click();
  };

  const reset = () => {
    setStep('SELECTION');
    setSelectedEra(null);
    setAnimatingEra(null);
    setUserPhoto(null);
    setResultImage(null);
    setResultText('');
    setError(null);
  };

  const getEraImage = (era: Era) => {
    return customCanImages[era] || ERAS.find(e => e.year === era)?.imageUrl;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 min-h-screen flex flex-col selection:bg-red-600">
      <Header />

      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />

      <main className="flex-grow flex flex-col items-center justify-center py-8">
        
        {step === 'SELECTION' && (
          <div className="w-full animate-in fade-in slide-in-from-bottom-6 duration-700">
            <h2 className="text-4xl font-black mb-2 text-center uppercase italic tracking-tighter">Alege Doza Istorică</h2>
            <p className="text-center text-blue-200/50 text-xs uppercase mb-16 tracking-widest font-bold">Descoperă evoluția designului Pepsi</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8 px-4">
              {ERAS.map((era) => {
                const img = getEraImage(era.year);
                const isAnimating = animatingEra === era.year;
                const someoneElseIsAnimating = animatingEra && animatingEra !== era.year;

                return (
                  <div key={era.year} className={`group relative transition-all duration-500 ${someoneElseIsAnimating ? 'opacity-20 scale-90 grayscale blur-[2px]' : ''}`}>
                    <button
                        onClick={() => handleEraSelect(era.year)}
                        disabled={!!animatingEra}
                        className={`w-full flex flex-col items-center p-8 rounded-[2.5rem] bg-gradient-to-b from-white/10 to-transparent border border-white/5 hover:border-white/30 transition-all duration-500 hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)] overflow-hidden group 
                        ${isAnimating ? 'ring-4 ring-white shadow-[0_0_100px_rgba(255,255,255,0.4)] scale-110 !border-white/60 bg-white/20' : ''}`}
                    >
                        <div className={`absolute inset-0 bg-blue-600 transition-opacity duration-300 ${isAnimating ? 'opacity-30' : 'opacity-0 group-hover:opacity-10'}`}></div>
                        
                        <div className={`relative w-full aspect-[3/4] mb-8 transition-all duration-700 ease-out flex items-center justify-center 
                        ${isAnimating ? 'scale-125 rotate-0' : 'transform group-hover:scale-110 group-hover:-rotate-2'}`}>
                            <img 
                            src={img} 
                            alt={`Pepsi ${era.year}`} 
                            className={`w-full h-full object-contain transition-all duration-500 ${isAnimating ? 'drop-shadow-[0_0_40px_rgba(255,255,255,0.8)]' : 'drop-shadow-[0_25px_30px_rgba(0,0,0,0.6)]'}`}
                            />
                            
                            {/* Fizzy Sparkles Overlay */}
                            {isAnimating && (
                                <div className="absolute inset-0 pointer-events-none">
                                    <div className="absolute top-0 left-1/2 w-2 h-2 bg-white rounded-full animate-ping opacity-75"></div>
                                    <div className="absolute bottom-1/4 right-0 w-3 h-3 bg-blue-200 rounded-full animate-pulse"></div>
                                    <div className="absolute top-1/2 left-0 w-1.5 h-1.5 bg-red-400 rounded-full animate-bounce"></div>
                                </div>
                            )}
                        </div>
                        
                        <div className="text-center relative z-10 transition-transform duration-500">
                            <span className={`block text-5xl font-black italic text-white mb-2 transition-all ${isAnimating ? 'scale-110 text-red-500' : ''}`}>{era.year}</span>
                            <span className={`block text-[9px] uppercase tracking-[0.3em] font-bold transition-opacity text-blue-100 ${isAnimating ? 'opacity-100 animate-pulse' : 'opacity-40 group-hover:opacity-100'}`}>
                                {isAnimating ? 'Se activează portalul...' : 'Călătorește'}
                            </span>
                        </div>
                    </button>

                    {!animatingEra && (
                      <button 
                        onClick={(e) => triggerUpload(e, era.year)}
                        className="absolute -top-2 -right-2 z-20 w-10 h-10 rounded-full bg-white text-blue-900 flex items-center justify-center shadow-xl hover:bg-red-600 hover:text-white transition-all transform hover:scale-110 active:scale-90"
                        title="Schimbă poza dozei"
                      >
                        <i className="fas fa-sync-alt text-sm"></i>
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {step === 'CAMERA' && (
          <div className="w-full max-w-xl flex flex-col items-center animate-in zoom-in-95 duration-500 px-6">
            <h2 className="text-4xl font-black mb-10 uppercase italic text-center tracking-tighter">Zâmbește ca în {selectedEra}!</h2>
            <div className="relative w-full aspect-[4/5] rounded-[4rem] overflow-hidden border-[12px] border-white shadow-[0_0_100px_rgba(255,255,255,0.1)] bg-black">
              <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover scale-x-[-1]" />
              <canvas ref={canvasRef} className="hidden" />
              <div className="absolute inset-0 border-[2px] border-white/20 m-4 rounded-[3rem] pointer-events-none"></div>
            </div>
            
            <div className="flex flex-col items-center gap-8 mt-12">
                <button
                onClick={capturePhoto}
                className="bg-white text-blue-900 w-28 h-28 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-transform active:scale-95 border-[10px] border-blue-900/10"
                >
                <i className="fas fa-camera text-5xl"></i>
                </button>
                
                <button onClick={reset} className="text-[10px] opacity-40 hover:opacity-100 uppercase font-black tracking-[0.3em] transition-all">
                  ← Înapoi la selecție
                </button>
            </div>
          </div>
        )}

        {step === 'PROCESSING' && (
          <div className="flex flex-col items-center animate-in fade-in duration-700">
            <div className="relative w-56 h-56 mb-16">
               <div className="absolute inset-0 border-[12px] border-white/10 rounded-full"></div>
               <div className="absolute inset-0 border-[12px] border-white border-t-red-600 rounded-full animate-spin"></div>
               <div className="absolute inset-0 flex items-center justify-center">
                 <span className="text-6xl font-black italic text-white animate-pulse">{selectedEra}</span>
               </div>
            </div>
            <h2 className="text-4xl font-black uppercase italic tracking-tighter mb-4">Te transformăm...</h2>
            <p className="opacity-40 text-center max-w-xs uppercase text-[10px] font-bold tracking-[0.3em] leading-loose">
              AI-ul analizează trăsăturile tale pentru a te integra în atmosfera anilor {selectedEra}.
            </p>
          </div>
        )}

        {step === 'RESULT' && resultImage && (
          <div className="w-full flex flex-col lg:flex-row gap-20 items-center animate-in fade-in slide-in-from-bottom-12 duration-1000 max-w-6xl px-4">
            <div className="w-full max-w-lg relative group">
                <div className="absolute -inset-8 bg-blue-600/20 rounded-[4rem] blur-3xl group-hover:bg-blue-600/30 transition-all"></div>
                <div className="relative overflow-hidden rounded-[3rem] border-[16px] border-white shadow-2xl transform -rotate-1 hover:rotate-0 transition-transform duration-1000">
                    <img src={resultImage} alt="Transformation" className="w-full aspect-[4/5] object-cover" />
                    <div className="absolute bottom-8 left-8 right-8 p-6 bg-blue-900/80 backdrop-blur-xl rounded-3xl border border-white/20">
                        <p className="text-[11px] font-black uppercase italic text-white tracking-widest">Amintiri Pepsi • România {selectedEra}</p>
                    </div>
                </div>
                
                <div className="absolute -top-12 -right-12 w-44 h-44 transform rotate-12 drop-shadow-2xl hover:scale-110 transition-transform duration-500">
                    <img src={getEraImage(selectedEra as Era)} alt="Can" className="w-full h-full object-contain" />
                </div>
            </div>

            <div className="flex-1 flex flex-col justify-center text-center lg:text-left">
              <span className="text-sm font-black text-red-500 uppercase tracking-[0.5em] mb-6">Rezultat Final</span>
              <h2 className="text-6xl md:text-8xl font-black italic mb-10 leading-[0.85] tracking-tighter uppercase text-white">
                STILUL<br/>{selectedEra}
              </h2>
              
              <p className="text-2xl md:text-3xl leading-relaxed font-medium text-blue-50 italic mb-12 opacity-90 border-l-4 border-red-600 pl-8">
                "{resultText}"
              </p>
              
              <div className="flex flex-wrap gap-6 justify-center lg:justify-start">
                <button 
                  onClick={() => window.print()}
                  className="bg-white text-blue-900 px-12 py-6 rounded-full font-black uppercase italic tracking-tighter hover:bg-red-600 hover:text-white transition-all shadow-2xl hover:scale-105 active:scale-95 text-lg"
                >
                  Descarcă Posterul
                </button>
                <button 
                  onClick={reset}
                  className="bg-transparent text-white px-12 py-6 rounded-full font-black uppercase italic tracking-tighter hover:bg-white/10 transition-all border-2 border-white/30 text-lg"
                >
                  Încearcă Altă Eră
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
}
