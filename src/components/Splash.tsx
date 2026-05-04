export default function Splash() {
  return (
    <div className="fixed inset-0 bg-[#0b0b0b] flex flex-col items-center justify-center text-white z-50 overflow-hidden">
      <div className="absolute inset-0 opacity-20 flex justify-center items-center pointer-events-none">
        <div className="w-[500px] h-[500px] bg-brand-orange rounded-full blur-[150px]"></div>
      </div>
      
      <div className="relative z-10 flex flex-col items-center">
        <div className="text-6xl mb-4 animate-bounce">🍔</div>
        <h1 className="text-5xl md:text-6xl font-black italic tracking-tighter text-white mb-2 text-center uppercase drop-shadow-lg">
          Food <br/><span className="text-primary-600">Rush</span>
        </h1>
        <div className="flex items-center gap-4 w-full px-8 py-2">
          <div className="h-0.5 flex-1 bg-white"></div>
          <p className="text-white font-bold tracking-widest uppercase text-xl">Barabanki</p>
          <div className="h-0.5 flex-1 bg-white"></div>
        </div>
      </div>

      <div className="absolute bottom-10 flex flex-col items-center z-10 gap-2">
        <div className="flex items-center gap-2 text-primary-500 font-bold uppercase text-sm tracking-wider">
          <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse"></span>
          Fast delivery in your city
          <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse"></span>
        </div>
        <div className="text-xs font-medium text-gray-400">Built by Talib Ali</div>
      </div>
    </div>
  );
}
