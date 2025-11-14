import React from 'react';
import './App.css';  // اگر فایل CSS داری
import SprayAdvisorTool from './SprayAdvisorTool';  // نام فایل رو چک کن – بدون _fixed اگر تغییر دادی

function App() {
  return (
    <div className="App min-h-screen bg-gray-900">  {/* Tailwind تست: پس‌زمینه تیره */}
      <header className="App-header p-4 text-center">
        <h1 className="text-2xl font-bold text-white mb-4">Spray Advisor Tool - بویلر ۱۰۰۰ تن/ساعت</h1>
        <SprayAdvisorTool />  {/* کامپوننت اصلی رو رندر کن */}
      </header>
    </div>
  );
}

export default App;