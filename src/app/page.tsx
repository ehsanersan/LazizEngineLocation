import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-indigo-800">
      <nav className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="text-white text-2xl font-bold">🍕 Laziz</div>
          <div className="flex gap-4">
            <Link 
              href="/about" 
              className="text-white/80 hover:text-white transition-colors"
            >
              درباره ما
            </Link>
            <Link 
              href="/login" 
              className="bg-white text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-blue-50 transition-colors"
            >
              ورود
            </Link>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-20">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-5xl font-bold text-white mb-6">
            سیستم مدیریت سفارشات لذیذ
          </h1>
          <p className="text-xl text-white/80 mb-10">
            مدیریت هوشمند سفارشات، شعب و گزارش‌ها در یک پنل یکپارچه
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/login"
              className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
            >
              شروع کنید
            </Link>
            <Link
              href="/about"
              className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors"
            >
              اطلاعات بیشتر
            </Link>
          </div>
        </div>

        <div className="mt-20 grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <FeatureCard
            icon="📦"
            title="مدیریت سفارشات"
            description="پیگیری و مدیریت آسان سفارشات در تمام مراحل"
          />
          <FeatureCard
            icon="🏪"
            title="مدیریت شعب"
            description="نمایش و مدیریت شعب روی نقشه"
          />
          <FeatureCard
            icon="📊"
            title="گزارش‌گیری پیشرفته"
            description="گزارش‌های جامع با امکان خروجی اکسل"
          />
        </div>
      </main>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center">
      <div className="text-4xl mb-4">{icon}</div>
      <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
      <p className="text-white/70">{description}</p>
    </div>
  );
}
