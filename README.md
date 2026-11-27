# وب‌سایت ستایش رحمانی

وب‌سایتی فارسی و راست‌چین برای معرفی فعالیت‌های علمی و پژوهشی، انتشار مقاله، ارتباط با مخاطبان و مدیریت محتوای سایت. بخش آزمون آموزشی نیز به‌صورت یکپارچه در همین برنامه ارائه می‌شود.

## بخش‌های سایت

- `/` صفحه‌ی اصلی
- `/about` معرفی و سوابق
- `/research` فهرست مقالات و `/research/:slug` جزئیات مقاله
- `/contact` فرم تماس و بازخورد
- `/quiz` انتخاب درس و `/quiz/:subject` آزمون آنلاین
- `/admin/login` ورود مدیر و `/admin` مدیریت محتوا

مقاله‌ها، اطلاعات پروفایل، فعالیت‌ها، افتخارات و پیام‌ها با Supabase کار می‌کنند. محتوای سؤال‌های آزمون فعلاً در `src/lib/quiz-data.ts` نگهداری می‌شود و نتیجه‌ی آزمون در پایگاه داده ذخیره نمی‌شود.

## فناوری و ساختار

- React، TypeScript، TanStack Start/Router و Tailwind CSS
- Supabase برای پایگاه داده، ورود مدیر و فضای ذخیره‌سازی
- Cloudflare Workers برای اجرای نسخه‌ی SSR
- `src/routes/`: مسیرهای سایت؛ `src/routeTree.gen.ts` خودکار ساخته می‌شود و نباید دستی ویرایش شود.
- `src/components/`: اجزای مشترک سایت، مدیریت و رابط کاربری
- `src/lib/`: منطق داده، اعتبارسنجی، پروفایل و آزمون
- `src/integrations/supabase/`: اتصال Supabase و احراز هویت
- `drizzle/migrations/`: تغییرات SQL پایگاه داده؛ migrationها را به‌ترتیب شماره اجرا کنید.

## اجرای محلی

پیش‌نیاز: Node.js نسخه‌ی ۲۴ یا جدیدتر و npm. فایل `.env` را از روی `.env.example` بسازید و مقدارهای پروژه‌ی Supabase را وارد کنید. فایل `.env` در Git نادیده گرفته می‌شود.

```powershell
npm install --no-package-lock
npm run dev
```

Vite آدرس محلی را در ترمینال نمایش می‌دهد. برای اعمال migrationها، فایل‌های SQL پوشه‌ی `drizzle/migrations` را به‌ترتیب در پایگاه داده‌ی Supabase اجرا کنید.

## متغیرهای محیطی

- `VITE_SUPABASE_URL`: آدرس پروژه؛ هنگام Build در دسترس مرورگر قرار می‌گیرد.
- `VITE_SUPABASE_PUBLISHABLE_KEY`: کلید عمومی Supabase برای مرورگر.
- `SUPABASE_URL`: آدرس پروژه برای پردازش سمت سرور.
- `SUPABASE_PUBLISHABLE_KEY`: کلید عمومی موردنیاز middleware سمت سرور.
- `LOVABLE_DB_MIGRATION_URL`: فقط برای اجرای ابزار Drizzle Kit؛ شامل اطلاعات اتصال محرمانه است و نباید در کد یا مخزن ثبت شود.

در Cloudflare، دو مقدار `VITE_...` را به‌عنوان Build variables و `SUPABASE_URL` و `SUPABASE_PUBLISHABLE_KEY` را در تنظیمات محیط Worker قرار دهید. کلید publishable عمومی است؛ هیچ کلید مدیریتی یا رمز پایگاه داده را با پیشوند `VITE_` تعریف نکنید.

## Build و انتشار

```powershell
npm run build
```

برای دیدن سایت در زمان توسعه، از `npm run dev` استفاده کنید. Build نهایی برای Cloudflare Workers ساخته می‌شود.

برای استقرار Build موفق روی Cloudflare Workers:

```powershell
npx wrangler login
npx nitro deploy --prebuilt
```

## بررسی کیفیت

```powershell
npm run lint
npm test
```
