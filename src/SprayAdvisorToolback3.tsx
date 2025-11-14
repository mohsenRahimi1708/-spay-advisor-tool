import React, { useState } from 'react';
import { AlertTriangle, CheckCircle, TrendingUp, TrendingDown, Calculator } from 'lucide-react';

// Interface for history entries
interface HistoryEntry { 
  time: string; 
  fuel: number; 
  sp1: number; 
  sp2: number; 
  spray: number; 
  action: string; 
}

const SprayAdvisorTool: React.FC = () => {
  const [boilerLoad, setBoilerLoad] = useState(200);
  const [fuelFlow, setFuelFlow] = useState(38);
  const [sp1Temp, setSp1Temp] = useState(355);
  const [sp2Temp, setSp2Temp] = useState(412);
  const [currentSpray, setCurrentSpray] = useState(85);
  const [lastFuelFlow, setLastFuelFlow] = useState(38);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  // Dummy calculations - improved in next steps with real formulas
  const recommendedSpray = currentSpray;
  const sprayChange = 0;
  const prediction = { sp1: 'ثابت', sp2: 'ثابت' };
  const advice = { action: 'نگه‌داری', description: 'دما در محدوده ایمن است (۳۵۰-۴۰۰ درجه برای بار پایین)' };
  const StatusIcon = CheckCircle;

  const addToHistory = () => {
    const now = new Date();
    const entry: HistoryEntry = { 
      time: now.toLocaleTimeString('fa-IR'), 
      fuel: fuelFlow, 
      sp1: sp1Temp, 
      sp2: sp2Temp, 
      spray: currentSpray, 
      action: advice.action 
    };
    setHistory([entry, ...history.slice(0,9)]);  // Keep last 10 entries
  };

  return (
    <div className="p-6 bg-gray-800 text-white rounded-lg shadow-lg max-w-4xl mx-auto">
      <h2 className="text-xl font-bold mb-4 text-center">
        Spray Advisor Tool - کنترل اسپری سوپرهیتر پلاتن (بار پایین ۲۰۰ تن/ساعت، فشار ۳۵-۴۵ بار)
      </h2>
      
      {/* Input Section - برای شبیه‌سازی تغییرات عملیاتی بویلر */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium mb-2">بار بویلر (تن/ساعت)</label>
          <input 
            type="number" 
            value={boilerLoad} 
            onChange={(e) => setBoilerLoad(Number(e.target.value))} 
            className="w-full p-2 bg-gray-700 border border-gray-600 rounded text-white" 
            min="0" max="1000"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">جریان سوخت (kg/s)</label>
          <input 
            type="number" 
            value={fuelFlow} 
            onChange={(e) => {
              setFuelFlow(Number(e.target.value));
              setLastFuelFlow(fuelFlow);  // Update last for delta calc later
            }} 
            className="w-full p-2 bg-gray-700 border border-gray-600 rounded text-white" 
            min="0" step="0.1"
          />
        </div>
      </div>

      {/* Display Section - نمایش پارامترهای کلیدی سوپرهیتر */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-700 p-4 rounded text-center">
          <label className="block text-sm mb-2">SP1 Temp (°C)</label>
          <span className="text-2xl font-bold text-green-400">{sp1Temp}</span>
        </div>
        <div className="bg-gray-700 p-4 rounded text-center">
          <label className="block text-sm mb-2">SP2 Temp (°C)</label>
          <span className="text-2xl font-bold text-yellow-400">{sp2Temp}</span>
        </div>
        <div className="bg-gray-700 p-4 rounded text-center">
          <label className="block text-sm mb-2">اسپری فعلی (kg/h)</label>
          <span className="text-2xl font-bold text-blue-400">{currentSpray}</span>
        </div>
      </div>

      {/* Advice & Prediction Section - پیشنهاد مهندسی برای اسپری */}
      <div className="bg-gray-700 p-4 rounded mb-4">
        <div className="flex items-center justify-center mb-2">
          <StatusIcon className="w-6 h-6 mr-2 text-green-400" />
          <span className="text-lg font-medium">{advice.action}</span>
        </div>
        <p className="text-center text-sm">{advice.description}</p>
        <p className="text-center text-xs mt-1">پیش‌بینی: SP1 {prediction.sp1} | SP2 {prediction.sp2}</p>
      </div>

      <button 
        onClick={addToHistory} 
        className="w-full bg-blue-600 hover:bg-blue-700 p-2 rounded font-medium transition-colors"
      >
        اضافه به تاریخچه (لاگ عملیات)
      </button>

      {/* History Placeholder - in next step, show table */}
      {history.length > 0 && (
        <div className="mt-4 text-sm text-gray-300">
          تاریخچه: {history.length} ورودی (جدول کامل در قدم بعدی)
        </div>
      )}

      {/* Original placeholder - remove after full review */}
      <div className="mt-4 p-2 bg-yellow-900 text-yellow-200 rounded text-center text-sm">
        Fixed copy: Changes applied for SprayAdvisorTool. Ready for production rename.
      </div>
    </div>
  );
};

export default SprayAdvisorTool;