import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-2xl font-bold text-blue-600">🍕 Laziz</Link>
            <Link 
              href="/login" 
              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              ورود
            </Link>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-12">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl font-bold text-slate-900 mb-6">درباره لذیذ</h1>
          
          <div className="bg-white rounded-xl shadow-sm p-8 mb-8">
            <p className="text-lg text-slate-600 leading-relaxed mb-6">
              لذیذ یک سیستم جامع مدیریت سفارشات است که برای رستوران‌ها و کسب‌وکارهای غذایی 
              طراحی شده است. با استفاده از این سیستم می‌توانید تمام فرآیندهای مربوط به 
              سفارش‌گیری، مدیریت شعب و گزارش‌گیری را به صورت متمرکز انجام دهید.
            </p>
            
            <h2 className="text-2xl font-semibold text-slate-800 mb-4">امکانات اصلی</h2>
            <ul className="space-y-3 text-slate-600">
              <li className="flex items-start">
                <span className="text-green-500 ml-2">✓</span>
                مدیریت کامل سفارشات از دریافت تا تحویل
              </li>
              <li className="flex items-start">
                <span className="text-green-500 ml-2">✓</span>
                پنل مدیریت شعب با نمایش روی نقشه
              </li>
              <li className="flex items-start">
                <span className="text-green-500 ml-2">✓</span>
                مدیریت کاربران و سطوح دسترسی
              </li>
              <li className="flex items-start">
                <span className="text-green-500 ml-2">✓</span>
                گزارش‌های تحلیلی با امکان فیلتر و خروجی
              </li>
              <li className="flex items-start">
                <span className="text-green-500 ml-2">✓</span>
                تنظیمات پیشرفته سیستم
              </li>
            </ul>
          </div>

          <div className="bg-blue-50 rounded-xl p-8">
            <h2 className="text-xl font-semibold text-blue-900 mb-3">تماس با ما</h2>
            <p className="text-blue-700">
              برای اطلاعات بیشتر و درخواست دمو با ما تماس بگیرید.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
