import React, { useState, useEffect } from 'react';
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
  const [sp1Temp, setSp1Temp] = useState(355);  // حالا editable
  const [sp2Temp, setSp2Temp] = useState(412);  // حالا editable
  const [currentSpray, setCurrentSpray] = useState(85);
  const [lastFuelFlow, setLastFuelFlow] = useState(38);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  // Computed values
  const [recommendedSpray, setRecommendedSpray] = useState(85);
  const [sprayChange, setSprayChange] = useState(0);
  const [prediction, setPrediction] = useState({ sp1: 'ثابت', sp2: 'ثابت' });
  const [advice, setAdvice] = useState({ action: 'نگه‌داری', description: 'دما در محدوده ایمن است (۳۵۰-۴۰۰ درجه برای بار پایین)' });
  const [StatusIcon, setStatusIcon] = useState<React.ComponentType<{ className?: string }>>(CheckCircle);

  // محاسبه real-time (شبیه‌سازی گرادیان حرارتی در سوپرهیتر پلاتن)
  useEffect(() => {
    const deltaFuel = fuelFlow - lastFuelFlow;
    let newSp1 = sp1Temp;
    let newSp2 = sp2Temp;
    let newSpray = currentSpray;
    let newPrediction = { sp1: 'ثابت', sp2: 'ثابت' };
    let newAdvice = { action: 'نگه‌داری', description: 'دما در محدوده ایمن است' };
    let newIcon: React.ComponentType<{ className?: string }> = CheckCircle;
    let newChange = 0;

    // اگر بار < ۲۵۰، حساسیت بالاتر (راه‌اندازی بویلر)
    if (boilerLoad < 250) {
      // افزایش سوخت → افزایش دما (فرمول ساده: ΔT ≈ 0.2 * Δfuel برای SP2)
      if (deltaFuel > 5) {
        newSp2 += Math.min(10, deltaFuel * 0.2);
        newPrediction.sp2 = 'افزایش';
        newAdvice.action = 'افزایش اسپری';
        newAdvice.description = 'افزایش سوخت باعث گرادیان دمایی شده - اسپری را تنظیم کنید';
        newIcon = TrendingUp;
        newChange = Math.round(newSpray * 0.1);
        newSpray += newChange;
      } else if (deltaFuel < -5) {
        newSp2 -= Math.min(5, Math.abs(deltaFuel) * 0.2);
        newPrediction.sp2 = 'کاهش';
        newAdvice.action = 'کاهش اسپری';
        newAdvice.description = 'کاهش سوخت - اسپری را کم کنید تا رطوبت بیش از حد جلوگیری شود';
        newIcon = TrendingDown;
        newChange = Math.round(newSpray * -0.05);
        newSpray += newChange;
      }

      // هشدار اگر SP2 > ۴۲۰ (خطر thermal shock در فشار ۳۵-۴۵ بار) - حالا با set point جدید چک می‌شه
      if (newSp2 > 420) {
        newAdvice.action = 'هشدار: افزایش فوری اسپری';
        newAdvice.description = 'دمای SP2 بیش از حد - ۲۰% اسپری اضافه کنید تا از آسیب لوله جلوگیری شود';
        newIcon = AlertTriangle;
        newChange = Math.round(newSpray * 0.2);
        newSpray += newChange;
      } else if (newSp2 < 350) {
        newAdvice.action = 'هشدار: کاهش اسپری';
        newAdvice.description = 'دمای پایین - اسپری را کم کنید تا راندمان حفظ شود';
        newIcon = AlertTriangle;
        newChange = Math.round(newSpray * -0.1);
        newSpray += newChange;
      }
    }

    // آپدیت stateها
    setSp1Temp(newSp1);
    setSp2Temp(newSp2);
    setRecommendedSpray(newSpray);
    setSprayChange(newChange);
    setPrediction(newPrediction);
    setAdvice(newAdvice);
    setStatusIcon(newIcon);
  }, [fuelFlow, boilerLoad, lastFuelFlow, sp1Temp, sp2Temp, currentSpray]);  // حالا SP1/SP2 هم dependency هستن

  const addToHistory = () => {
    const now = new Date();
    const entry: HistoryEntry = { 
      time: now.toLocaleTimeString('fa-IR'), 
      fuel: fuelFlow, 
      sp1: sp1Temp, 
      sp2: sp2Temp, 
      spray: recommendedSpray, 
      action: advice.action 
    };
    setHistory([entry, ...history.slice(0,9)]);
  };

  const updateFuelFlow = (newFuel: number) => {
    setLastFuelFlow(fuelFlow);
    setFuelFlow(newFuel);
  };

  return (
    <div className="p-6 bg-gray-800 text-white rounded-lg shadow-lg max-w-4xl mx-auto">
      <h2 className="text-xl font-bold mb-4 text-center">
        Spray Advisor Tool - کنترل اسپری سوپرهیتر پلاتن (بار پایین ۲۰۰ تن/ساعت، فشار ۳۵-۴۵ بار)
      </h2>
      
      {/* Input Section - اضافه: Input برای SP1/SP2 Set Points */}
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
            onChange={(e) => updateFuelFlow(Number(e.target.value))} 
            className="w-full p-2 bg-gray-700 border border-gray-600 rounded text-white" 
            min="0" step="0.1"
          />
        </div>
        {/* جدید: Input برای Set Points */}
        <div>
          <label className="block text-sm font-medium mb-2">Set Point SP1 Temp (°C)</label>
          <input 
            type="number" 
            value={sp1Temp} 
            onChange={(e) => setSp1Temp(Number(e.target.value))}  // Fix: Editable
            className="w-full p-2 bg-gray-700 border border-gray-600 rounded text-white" 
            min="300" max="500" step="1"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Set Point SP2 Temp (°C)</label>
          <input 
            type="number" 
            value={sp2Temp} 
            onChange={(e) => setSp2Temp(Number(e.target.value))}  // Fix: Editable
            className="w-full p-2 bg-gray-700 border border-gray-600 rounded text-white" 
            min="300" max="500" step="1"
          />
        </div>
      </div>

      {/* Display Section - حالا با لینک به inputها */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-700 p-4 rounded text-center">
          <label className="block text-sm mb-2">SP1 Temp (°C)</label>
          <span className={`text-2xl font-bold ${prediction.sp1 === 'افزایش' ? 'text-red-400' : 'text-green-400'}`}>
            {sp1Temp}
          </span>
        </div>
        <div className="bg-gray-700 p-4 rounded text-center">
          <label className="block text-sm mb-2">SP2 Temp (°C)</label>
          <span className={`text-2xl font-bold ${prediction.sp2 === 'افزایش' ? 'text-red-400' : 'text-yellow-400'}`}>
            {sp2Temp}
          </span>
        </div>
        <div className="bg-gray-700 p-4 rounded text-center">
          <label className="block text-sm mb-2">اسپری پیشنهادی (kg/h)</label>
          <span className="text-2xl font-bold text-blue-400">{recommendedSpray}</span>
          {sprayChange !== 0 && (
            <p className="text-xs text-gray-300">تغییر: {sprayChange > 0 ? '+' : ''}{sprayChange}</p>
          )}
        </div>
      </div>

      {/* Advice Section */}
      <div className="bg-gray-700 p-4 rounded mb-4">
        <div className="flex items-center justify-center mb-2">
          <StatusIcon className={`w-6 h-6 mr-2 ${advice.action.includes('هشدار') ? 'text-red-400' : 'text-green-400'}`} />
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

      {/* History Preview */}
      {history.length > 0 && (
        <div className="mt-4 text-sm text-gray-300">
          تاریخچه: {history.length} ورودی (جدول کامل در قدم ۳)
        </div>
      )}

      {/* Placeholder */}
      <div className="mt-4 p-2 bg-yellow-900 text-yellow-200 rounded text-center text-sm">
        Input fix applied: SP1/SP2 now editable. Test overrides for platen superheater set points!
      </div>
    </div>
  );
};

export default SprayAdvisorTool;