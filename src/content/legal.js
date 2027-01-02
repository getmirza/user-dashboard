export const legalContent = {
  privacy: {
    label: 'حریم خصوصی',
    title: 'سیاست حفظ حریم خصوصی',
    intro:
      'در میرزا، حفظ حریم خصوصی شما بخشی از تجربه‌ای است که می‌سازیم. این سیاست توضیح می‌دهد چه اطلاعاتی را دریافت می‌کنیم، چرا به آن‌ها نیاز داریم و چگونه از آن‌ها محافظت می‌کنیم.',
    updatedAt: 'آخرین به‌روزرسانی: ۱۰ دی ۱۴۰۵',
    related: [
      {
        label: 'سیاست حریم خصوصی برنامهٔ «کیبرد صوتی میرزا»',
        href: '/privacy/keyboard',
      },
    ],
    sections: [
      {
        title: 'اطلاعاتی که دریافت می‌کنیم',
        paragraphs: [
          'برای ساخت حساب و ارائه سرویس، ممکن است اطلاعاتی مانند نام، نشانی ایمیل، اطلاعات ورود و تنظیمات حساب شما را دریافت کنیم.',
          'وقتی فایل صوتی یا ویدئویی را برای پردازش ارسال می‌کنید، محتوای فایل و خروجی تولیدشده برای انجام همان درخواست پردازش می‌شود.',
        ],
      },
      // Checked in the code of mirza-bot 0.4.2 and agent 0.7.1 on 2026-12-31, with LEARN_WANTS=off; turning that on needs a new line here.
      {
        title: 'گفت‌وگو با میرزا',
        paragraphs: [
          'وقتی در بات یا سایت با جمله از میرزا کاری می‌خواهید، پیام شما، جواب میرزا و فایل‌هایی که می‌سازد روی سرورهای میرزا ذخیره می‌شود تا بتوانید گفت‌وگو را ادامه بدهید.',
          'میرزا برای جواب‌دادن، فهرست فایل‌های کتابخانه‌تان و متن فایل‌های مرتبط با درخواست را می‌خواند. پیام شما، بخشی از گفت‌وگوی قبلی، چیزهایی که به یاد سپرده‌اید و بخش‌های لازم از این متن‌ها به یک سرویس مدل زبانی بیرونی فرستاده می‌شود. اگر جست‌وجو در اینترنت لازم باشد، عبارت جست‌وجو هم به سرویس جست‌وجو می‌رود.',
          'چیزهایی که می‌گویید «یادت باشد» ذخیره می‌شود. با «همه‌چیز را فراموش کن» و تأیید شما پاک می‌شود، ولی متن گفت‌وگوها می‌ماند.',
          'گفت‌وگوها هنوز حذف خودکار ندارند. فایلی که حذف می‌کنید از کتابخانه کنار می‌رود، ولی نسخه‌ی آن روی سرور می‌ماند. برای حذف کامل گفت‌وگوها یا فایل‌ها به support@getmirza.ir ایمیل بدهید.',
        ],
      },
      {
        title: 'نحوه استفاده از اطلاعات',
        paragraphs: [
          'از اطلاعات شما برای ارائه، نگهداری و بهبود سرویس، پاسخ‌گویی به درخواست‌های پشتیبانی و اطلاع‌رسانی درباره تغییرات مهم استفاده می‌کنیم.',
          'اطلاعات شما برای تبلیغات شخص ثالث فروخته نمی‌شود. دسترسی به داده‌ها فقط در حدی انجام می‌شود که برای ارائه سرویس یا انجام تعهدات قانونی لازم باشد.',
        ],
      },
      {
        title: 'نگهداری و امنیت داده‌ها',
        paragraphs: [
          'ما اقدامات فنی و سازمانی متناسبی برای محافظت از اطلاعات در برابر دسترسی غیرمجاز، تغییر یا افشای ناخواسته به کار می‌گیریم.',
          'برای پیدا کردن و رفع خطا، نتیجه‌ی هر دیکته (زمان، مدت، موفق یا ناموفق بودن و علت خطا) را بدون متن و صدا تا ۳۰ روز همراه حساب شما نگه می‌داریم.',
          'مدت نگهداری اطلاعات به نوع داده و نیاز سرویس بستگی دارد. می‌توانید برای پرسش درباره داده‌های حساب خود با ما تماس بگیرید.',
        ],
      },
      {
        title: 'حقوق شما',
        paragraphs: [
          'شما می‌توانید درباره اطلاعات مرتبط با حساب خود درخواست دسترسی، اصلاح یا حذف ثبت کنید. برای این درخواست‌ها با پشتیبانی میرزا تماس بگیرید.',
        ],
      },
    ],
  },
  // Voice Keyboard («کیبرد صوتی میرزا», app.getmirza.keyboard). Every claim was checked in the app and
  // server code on 2026-11-13; change a claim only together with the code it describes.
  keyboardPrivacy: {
    lang: 'fa',
    dir: 'rtl',
    label: 'حریم خصوصی',
    title: 'سیاست حفظ حریم خصوصی کیبرد صوتی میرزا',
    intro:
      'این صفحه فقط درباره‌ی برنامه‌ی «کیبرد صوتی میرزا» است. می‌گوید برنامه چه چیزی از شما می‌گیرد، چرا، به کجا می‌فرستد، تا کی نگه می‌دارد و شما چه کنترلی دارید. چیزهایی را که هنوز مشخص نکرده‌ایم هم صریح نوشته‌ایم.',
    updatedAt: 'آخرین به‌روزرسانی: ۱۲ دی ۱۴۰۵',
    related: [
      { label: 'سیاست حریم خصوصی کلی میرزا', href: '/privacy' },
      { label: 'English', href: '/privacy/keyboard/en' },
    ],
    sections: [
      {
        topic: 'what it does',
        title: 'برنامه چه کار می‌کند',
        paragraphs: [
          'کیبرد صوتی میرزا یک صفحه‌کلید است. با آن تایپ می‌کنید یا حرف می‌زنید و برنامه حرفتان را به متن فارسی می‌نویسد. برای دیکته دو روش دارد: «آنلاین» با حساب میرزا و «آفلاین» روی خود گوشی.',
        ],
      },
      {
        topic: 'what we collect',
        title: 'چه اطلاعاتی می‌گیریم و چرا',
        paragraphs: [
          'صدا: فقط وقتی دیکته را شروع می‌کنید ضبط می‌شود. برای تبدیل حرف شما به متن لازم است.',
          'متن دیکته: متنی که از صدای شما ساخته می‌شود و نسخه‌ی مرتب‌شده‌ی آن. اگر در حساب‌تان واژه‌های شخصی ثبت کرده باشید، آن واژه‌ها هم برای درست‌نوشتن نام‌ها و اصطلاحات استفاده می‌شوند.',
          'حساب: در حالت آنلاین با حساب میرزا وارد می‌شوید؛ ورود با تلگرام یا گوگل هم ممکن است. حساب میرزا اطلاعاتی را که برای ورود می‌دهید نگه می‌دارد، و شناسه‌ی حساب شما همراه درخواست‌ها می‌رود تا اعتبار و نوشته‌هایتان به حساب خودتان برسد.',
          'گزارش خطا: اگر برنامه به مشکل بخورد، گزارش فنی به سرور خودمان می‌رود. در آن نسخه‌ی برنامه، اطلاعات فنی دستگاه مثل نسخه‌ی اندروید، نام صفحه‌ای که باز بود و شناسه‌ی حساب شما هست. توکن ورود، ایمیل و شماره‌ی موبایل پیش از ارسال از متن گزارش پاک می‌شوند. عکس صفحه، متن دیکته و صدا در گزارش نمی‌رود.',
          'شمارش استفاده: رویدادهای ساده مثل «برنامه باز شد» یا «دیکته شروع شد»، فقط با نام رویداد، شمارش و مدت. این رویدادها با یک شناسه‌ی ناشناس که برای همین نصب ساخته می‌شود فرستاده می‌شوند و اگر وارد شده باشید، شناسه‌ی حساب هم کنارشان است. متن و صدا در آن‌ها نیست. بعضی از این رویدادها نام برنامه‌ای را که در آن می‌نویسید هم دارند. برای دیدن این است که کاربران کجا گیر می‌کنند.',
          'آمار کیفیت تایپ (کیبورد کامل، فقط برای واردشده‌ها): چند عدد ساده از تایپ شما، مثل تعداد حرف‌های تایپ‌شده، تعداد پاک‌کردن‌ها، مدت تایپ، و اینکه پاک‌کردن بعد از چه کاری بود (حرف، فاصله، سوایپ، کلمه‌ی پیشنهادی، دیکته یا چسباندن). هیچ حرف، کلمه، متن، نام برنامه‌ی مقصد یا صدایی در آن نیست و در کادر رمز و کادرهای حساس ثبت نمی‌شود. از نسخه‌ی ۱.۲.۵ برای واردشده‌ها به‌صورت پیش‌فرض روشن است و از «حریم خصوصی» در تنظیمات کیبورد خاموش می‌شود. برای دیدن این است که تایپ کجا برای شما سخت است.',
          'واژه‌ها برای بهتر شدن پیشنهادها (کیبورد کامل): واژه‌ای که تایپ کردید، واژه‌ای که کیبورد پیشنهاد داد و واژه‌ای که نگه داشتید، با یک شناسه‌ی جدا از حساب شما به سرور میرزا فرستاده می‌شود. در این بخش متن کامل و جمله‌ها نمی‌رود. کادر رمز، کد یک‌بارمصرف، شماره‌ی کارت و شبا، واژه‌ی دارای عدد، حالت خصوصی و متن چسبانده‌شده هرگز فرستاده نمی‌شود. از نسخه‌ی ۱.۲.۹ پیش‌فرض روشن است؛ با «مخالفم» بالای تنظیمات یا از «حریم خصوصی» خاموش می‌شود و می‌توانید پاک شدن داده‌هایتان را بخواهید. حداکثر یک سال نگه داشته می‌شود.',
          'جاهایی که کیبورد کمکتان نکرد (کیبورد کامل، فقط اگر «موافقم» را بزنید): واژه‌ای که کیبورد پیشنهاد نکرد یا دیر پیشنهاد کرد، همراه واژه‌هایی که نوار پیشنهاد نشان می‌داد؛ واژه‌ای که با کشیدن انگشت نوشتید و کیبورد اشتباه نوشت، همراه حدس‌های دیگرش، واژه‌ای که به جایش گذاشتید و مسیر انگشت روی کلیدها؛ و تکه‌ای از متن دیکته که بعد با کلیدها عوضش کردید، پیش و پس از تغییر. این تکه می‌تواند چند جمله باشد. اگر دیکته چیزی ننوشت، آنچه خودتان به جایش نوشتید هم تا ۲۰۰ حرف فرستاده می‌شود. دیکته‌ی آفلاین هم همین‌طور است. زمان، زبان و نسخه‌ی کیبورد هم همراهش می‌رود. نام، شماره و حساب شما به این داده وصل نمی‌شود و فقط همان شناسه‌ی تصادفی بخش «واژه‌ها» را دارد؛ ولی اگر در خود متن نامی نوشته باشید، با متن می‌رود. رقم‌های متن دیکته پوشانده می‌شوند و تکه‌ای که ایمیل یا نشانی سایت دارد فرستاده نمی‌شود. در حالت خصوصی و در کادرهایی که کیبورد رمز، کد، کارت، تلفن، نشانی یا ایمیل تشخیص بدهد چیزی برداشته نمی‌شود. صدا فرستاده نمی‌شود. از «حریم خصوصی» در کیبورد خاموش می‌شود و می‌توانید پاک شدن داده‌هایتان را بخواهید. حداکثر ۹۰ روز نگه داشته می‌شود.',
          'کمک به بهبود کیفیت میرزا، به‌صورت ناشناس (اختیاری، کیبورد کامل): از نسخه‌ی ۱.۲.۶ در شروع کار پرسیده می‌شود و روشن است؛ با یک کلید در «حریم خصوصی» خاموش می‌شود. آمار استفاده و خطاها و ردپای تایپ، یعنی محل لمس کلیدها و عبارت‌های کوتاهی که اصلاح می‌کنید، بی‌نام فرستاده می‌شود. در کادر رمز، ایمیل و شماره و حالت خصوصی هیچ چیز ثبت نمی‌شود.',
          'چیزهایی که نمی‌گیریم: برنامه اجازه‌ی دسترسی به مکان و پیامک را ندارد. مخاطبان را فقط در نسخه‌های بازار و مایکت و فقط وقتی خودتان «نام مخاطبین در پیشنهادها» را روشن کنید می‌خواند؛ فقط نام‌ها روی گوشی خوانده می‌شوند و جایی فرستاده نمی‌شوند. عکس‌ها را هم فقط وقتی خودتان در صفحه‌ی کلیپ‌بورد اجازه بدهید می‌خواند، تا اسکرین‌شات‌ها را همان‌جا نشان بدهد؛ این عکس‌ها فقط روی گوشی می‌مانند و جایی فرستاده نمی‌شوند.',
          'رمزها و مشخصات (از نسخه‌ی ۱.۲.۱۰): کیبورد فقط وقتی خودتان دکمه‌ی «ذخیره» را بزنید رمز یک برنامه و نام کاربری آن، ایمیل، شماره‌ی موبایل یا کد ملی را نگه می‌دارد. این‌ها رمزشده روی گوشی می‌مانند. رمز فقط در کادر رمز خود برنامه‌ها پیشنهاد می‌شود، نه در صفحه‌های وب، و اگر گوشی قفل داشته باشد، پیش از پر شدن، قفل یا اثر انگشت خواسته می‌شود.',
          'پشتیبان رمزها: اگر وارد حساب باشید، با اولین چیزی که ذخیره می‌کنید پشتیبان خودش روشن می‌شود. نسخه‌ای که به حساب می‌رود پیش از رفتن، روی گوشی شما با کلیدی قفل می‌شود که از «عبارت بازیابی» ساخته می‌شود. این عبارت فقط روی گوشی شما می‌ماند و سرور ما نمی‌تواند آن نسخه را باز کند. اگر گوشی و عبارت هر دو گم شوند، ما هم نمی‌توانیم رمزها را برگردانیم. پشتیبان را می‌توانید خاموش کنید.',
          'تنظیمات کیبورد: وقتی وارد حساب شده‌اید، چیدمان، اندازه‌ها، کلیدهای روشن و خاموش و زبان‌ها روی حساب نگه داشته می‌شود تا روی گوشی تازه هم همان باشد. متن شما، واژه‌هایی که کیبورد یاد گرفته و سابقه‌ی کلیپ‌بورد در آن نیست. متن‌های سنجاق‌شده‌ی کلیپ‌بورد و شکلک‌های سنجاق‌شده هم به حساب می‌رود، مگر همگام‌سازی آن‌ها را خاموش کنید.',
          'هشدارهای امنیتی: کیبورد روی خود گوشی بررسی می‌کند برنامه‌ای که در آن می‌نویسید مرورگر است یا بیرون از فروشگاه نصب شده است. برنامه‌های دیگر گوشی را بررسی نمی‌کند. چیزی فرستاده نمی‌شود جز شمارش اینکه هشدار نشان داده شد. هشداری که ببندید دیگر تکرار نمی‌شود.',
          'مشخصات نصب (از نسخه‌ی ۱.۲.۱۰، وقتی وارد حساب شده‌اید): مدل گوشی، نسخه‌ی اندروید، نسخه‌ی برنامه، محل نصب برنامه، زبان، اندازه‌ی صفحه، حافظه و یک شناسه‌ی نصب با حساب شما فرستاده می‌شود تا در پشتیبانی بدانیم مشکل روی کدام گوشی و نسخه است. متن شما در آن نیست.',
        ],
      },
      {
        topic: 'where it goes',
        title: 'اطلاعات به کجا می‌رود (حالت آنلاین)',
        paragraphs: [
          'همه‌ی درخواست‌های برنامه به سرورهای میرزا (getmirza.ir) می‌رود.',
          'تبدیل صدا به متن: با موتور تشخیص گفتار خودمان و یک سرویس تشخیص گفتار بیرونی به نام Soniox انجام می‌شود. صدای شما برای همین کار به آن‌ها فرستاده می‌شود. گاهی هر دو را هم‌زمان به کار می‌گیریم و جوابی را که زودتر برسد برمی‌داریم.',
          'مرتب‌کردن متن: متن دیکته، و واژه‌های شخصی شما اگر ثبت کرده باشید، به یک سرویس مدل زبانی بیرونی فرستاده می‌شود. چند سرویس از این نوع داریم و بر اساس در دسترس بودن و هزینه یکی را انتخاب می‌کنیم. صدا به این سرویس‌ها نمی‌رسد.',
          'اطلاعات شما را نمی‌فروشیم و برای تبلیغات به کسی نمی‌دهیم. برنامه تبلیغات ندارد و ردیاب تبلیغاتی در آن نیست.',
          'بازنویسی، ترجمه و لحن: فقط وقتی خودتان دکمه‌اش را بزنید، متن انتخاب‌شده (یا اگر چیزی انتخاب نشده، کل متن کادر) به سرور میرزا و از آن‌جا به یک سرویس مدل زبانی بیرونی می‌رود. در «مثل خودم» یک توصیف کوتاه از لحن شما هم همراه آن است؛ نوشته‌های قبلی شما در آن نیست.',
        ],
      },
      {
        topic: 'offline',
        title: 'حالت آفلاین',
        paragraphs: [
          'در حالت آفلاین موتور تشخیص روی خود گوشی کار می‌کند و صدا برای تبدیل به متن از گوشی بیرون نمی‌رود.',
          'برای روشن‌کردن این حالت، یک بار فایل‌های موتور دانلود می‌شوند. آن‌ها را از سرور میرزا می‌گیریم و اگر نشد، از سایت huggingface.co. هنگام دانلود، آن سرور نشانی اینترنتی (IP) شما را می‌بیند.',
          'حتی در حالت آفلاین ممکن است گزارش خطا و شمارش ناشناس استفاده فرستاده شود. این‌ها متن و صدا ندارند.',
        ],
      },
      {
        topic: 'on your phone',
        title: 'روی گوشی شما',
        paragraphs: [
          'هنگام دیکته، صدا موقتاً روی گوشی نگه داشته می‌شود تا اگر برنامه بسته شد یا اینترنت قطع شد، از دست نرود. بعد از تحویل متن پاک می‌شود. اگر کسی سراغش نیامد، بعد از ۷ روز پاک می‌شود.',
          'توکن ورود روی گوشی می‌ماند تا هر بار مجبور به ورود دوباره نباشید.',
          'برای گذاشتن متن در بعضی برنامه‌ها، متن دیکته‌شده روی کلیپ‌بورد گوشی کپی می‌شود تا بتوانید خودتان هم بچسبانید.',
          'واژه‌هایی که کیبورد یاد می‌گیرد، شمارش‌های «لحن‌یاد» (اگر روشنش کنید) و سابقه‌ی کلیپ‌بورد فقط روی گوشی می‌ماند. چیزی که از کادر رمز، کد، شماره کارت و شبا، تلفن یا ایمیل، یا در حالت خصوصی کپی شود در سابقه نگه داشته نمی‌شود.',
        ],
      },
      {
        topic: 'how long',
        title: 'چه مدت نگه می‌داریم',
        paragraphs: [
          'صدای موقتِ روی گوشی: تا تحویل متن، و حداکثر ۷ روز.',
          'صدایی که برای تشخیص گفتار به Soniox فرستاده می‌شود: بعد از پایان کار، حذفش را درخواست می‌کنیم.',
          'صدا و متنِ ذخیره‌شده در سرورهای میرزا: در حساب شما می‌مانند تا خودتان یا ما حذفشان کنیم. هنوز حذف خودکار با زمان مشخص نداریم.',
          'گزارش‌های خطا: ۳۰ روز.',
          'برای پیدا کردن و رفع خطا، نتیجه‌ی هر دیکته (زمان، مدت، موفق یا ناموفق بودن و علت خطا) را بدون متن و صدا تا ۳۰ روز همراه حساب شما نگه می‌داریم.',
          'شمارش ناشناس استفاده و آمار کیفیت تایپ: هنوز مدت نگهداری مشخصی برایشان تعیین نکرده‌ایم.',
          'پشتیبان رمزها: تا وقتی خاموشش کنید یا حذفش را بخواهید.',
          'تنظیمات کیبورد روی حساب: تا وقتی حذفش را بخواهید.',
        ],
      },
      {
        topic: 'permissions',
        title: 'اجازه‌هایی که برنامه می‌خواهد',
        paragraphs: [
          'میکروفون: برای ضبط حرف شما. فقط وقتی دیکته را شروع می‌کنید.',
          'اینترنت: برای فرستادن صدا و متن در حالت آنلاین، فرستادن گزارش خطا و دانلود موتور آفلاین.',
          'نمایش روی برنامه‌های دیگر: فقط برای دکمه‌ی میکروفونِ شناور. اختیاری است و پیش‌فرض خاموش است.',
          'دسترس‌پذیری: فقط برای دکمه‌ی شناور. اختیاری است و پیش‌فرض خاموش است. با آن برنامه می‌فهمد روی کدام کادر متن هستید و متن دیکته‌شده را در همان کادر می‌نویسد. برای گذاشتنِ درست متن در جای مکان‌نما، متنی را که از قبل در همان کادر هست فقط روی گوشی می‌خواند. آن را ذخیره یا ارسال نمی‌کند. کادر رمز عبور را نمی‌خواند.',
          'اعلان‌ها: برای خبردادن وقتی دیکته‌ی قطع‌شده بعداً کامل شد.',
          'کار در پس‌زمینه و راه‌اندازی بعد از روشن‌شدن گوشی: برای کامل‌کردن دیکته‌های نیمه‌تمام.',
          'قفل گوشی و اثر انگشت: برای پر کردن رمز و دیدن عبارت بازیابی، اگر گوشی قفل داشته باشد. اثر انگشت را خود اندروید بررسی می‌کند و به برنامه نمی‌رسد.',
        ],
      },
      {
        topic: 'your control',
        title: 'کنترل شما',
        paragraphs: [
          'هر وقت بخواهید می‌توانید دکمه‌ی شناور و دسترس‌پذیری را در تنظیمات گوشی خاموش کنید. کیبرد بدون آن‌ها هم کار می‌کند.',
          'اگر نمی‌خواهید صدایتان به سرور برود، از حالت آفلاین استفاده کنید.',
          'برای دیدن، اصلاح یا حذف حساب و نوشته‌ها و صداهای ذخیره‌شده، به support@getmirza.ir ایمیل بدهید.',
          'با حذف برنامه، همه‌ی داده‌های روی گوشی پاک می‌شود. داده‌های سرور با درخواست حذف پاک می‌شود.',
          'خاموش کردن «پشتیبان» در «رمزها و پشتیبان» نسخه‌ای را که همین گوشی روی حساب گذاشته پاک می‌کند و دیگر خودش روشن نمی‌شود. «فراموش کردن رمزها و مشخصات» آن‌ها را از گوشی و همان نسخه را از حساب پاک می‌کند؛ اگر اینترنت نباشد، برنامه می‌گوید که نسخه‌ی حساب مانده است.',
        ],
      },
      {
        topic: 'contact',
        title: 'تماس و تغییرها',
        paragraphs: [
          'برای هر پرسش درباره‌ی حریم خصوصی به support@getmirza.ir ایمیل بدهید.',
          'اگر این سیاست تغییر کند، نسخه‌ی تازه در همین نشانی قرار می‌گیرد و تاریخ بالای صفحه عوض می‌شود.',
        ],
      },
    ],
  },
  keyboardPrivacyEn: {
    lang: 'en',
    dir: 'ltr',
    label: 'Privacy',
    title: 'Mirza Voice Keyboard privacy policy',
    intro:
      'This page is only about the app “Mirza Voice Keyboard”. It says what the app takes from you, why, where it sends it, how long we keep it, and what control you have. Where we have not decided something yet, we say so.',
    updatedAt: 'Last updated: 2 January 2027',
    related: [
      { label: 'Mirza privacy policy (all services)', href: '/privacy' },
      { label: 'فارسی', href: '/privacy/keyboard' },
    ],
    sections: [
      {
        topic: 'what it does',
        title: 'What the app does',
        paragraphs: [
          'Mirza Voice Keyboard is a keyboard. You type on it, or you speak and the app writes your words as Persian text. Dictation has two modes: “online” with a Mirza account, and “offline” on your phone.',
        ],
      },
      {
        topic: 'what we collect',
        title: 'What we collect and why',
        paragraphs: [
          'Words for better suggestions (full keyboard): the word you typed, the word the keyboard suggested and the word you kept are sent to Mirza servers under an id separate from your account. This part never sends whole texts or sentences. Password fields, one-time codes, card and bank numbers, words containing digits, private mode and pasted text are never sent. From version 1.2.9 this is on by default; decline it at the top of the keyboard settings or turn it off in the privacy page, and you can ask for your data to be deleted. Kept for at most one year.',
          'Where the keyboard did not help you (full keyboard, only if you tap “I agree”): a word the keyboard did not offer or offered late, with the words the suggestion bar showed; a word you swiped that the keyboard wrote wrong, with its other guesses, the word you put in its place and the path of your finger over the keys; and a stretch of dictated text you then changed with the keys, before and after the change. That stretch can be several sentences. If dictation wrote nothing, what you wrote in its place is also sent, up to 200 characters. This includes offline dictation. The time, the language and the keyboard version go with it. Your name, number and account are not attached; it carries only the same random id as the “Words” section. A name you wrote inside the text goes with the text. Digits in dictated text are masked, and a stretch with an e-mail or web address is not sent. Nothing is taken in private mode or in fields the keyboard recognises as password, code, card, phone, address or e-mail. Audio is not sent. Turn it off under “Privacy” in the keyboard, and you can ask for your data to be deleted. Kept for at most 90 days.',
          'Audio: recorded only after you start a dictation. It is needed to turn your speech into text.',
          'Dictated text: the text made from your speech and its tidied version. If you saved personal words in your account, those words are also used to spell names and terms correctly.',
          'Account: in online mode you sign in with a Mirza account; sign-in with Telegram or Google is also possible. The Mirza account keeps what you give it to sign in, and your account ID travels with requests so that your credit and your texts reach your own account.',
          'Error reports: if the app runs into a problem, a technical report goes to our own server. It holds the app version, technical device information such as the Android version, the name of the screen that was open, and your account ID. Sign-in tokens, email addresses and phone numbers are removed from the report text before it is sent. Screenshots, dictated text and audio are not in the report.',
          'Usage counts: simple events such as “app opened” or “dictation started”, with only the event name, a count and a duration. They are sent with an anonymous ID made for this install, and with your account ID if you are signed in. They contain no text and no audio. Some of these events also carry the name of the app you are typing in. We use them to see where users get stuck.',
          'Typing quality stats (full keyboard, signed-in users only): a few simple numbers about your typing, such as how many characters you typed, how many deletions, how long you typed, and what a deletion followed (a letter, a space, a swipe, a suggested word, dictation or a paste). They contain no letters, words, text, destination app name or audio, and nothing is recorded in password or other sensitive fields. From version 1.2.5 they are on by default for signed-in users, and you can turn them off under “Privacy” in the keyboard settings. We use them to see where typing is hard for you.',
          'Help improve Mirza\'s quality, anonymously (optional, full keyboard): from version 1.2.6 it is asked on first run and is on; one switch under “Privacy” turns it off. Usage counts, errors and the typing trace, meaning where keys are touched and the short phrases you correct, are sent anonymously. Nothing is recorded in password, e-mail or phone fields, or in private mode.',
          'What we do not take: the app has no permission to read your location or text messages. It reads contacts only in the Bazaar and Myket versions, and only when you turn on “Contact names in suggestions”; only names are read, on the phone, and never sent anywhere. It reads photos only if you allow it on the clipboard page, to show your screenshots there; those photos stay on the phone and are not sent anywhere.',
          'Passwords and details (from version 1.2.10): the keyboard keeps an app’s password and user name, an e-mail address, a mobile number or a national code only when you tap “Keep”. They stay encrypted on the phone. A password is offered only in an app’s own password field, not on web pages, and if the phone has a screen lock, it or your fingerprint is asked before the password is filled.',
          'Password backup: if you are signed in, the backup turns itself on with the first thing you keep. The copy that goes to your account is locked on your phone first, with a key made from your recovery phrase. The phrase stays on your phone, and our server cannot open the copy. If you lose both the phone and the phrase, we cannot bring the passwords back either. You can turn the backup off.',
          'Keyboard settings: when you are signed in, layout, sizes, switches and languages are kept on your account so a new phone has the same. Your text, learned words and clipboard history are not in it. Pinned clipboard texts and pinned emoji also go to your account, unless you turn their sync off.',
          'Security warnings: on the phone itself, the keyboard checks whether the app you are typing in is a browser or was installed outside a store. It does not check other apps. Nothing is sent except a count that a warning was shown. A warning you close does not come back.',
          'Installation details (from version 1.2.10, when you are signed in): phone model, Android version, app version, where the app was installed from, language, screen size, memory and an install ID are sent with your account, so that support knows which phone and version a problem is on. Your text is not in it.',
        ],
      },
      {
        topic: 'where it goes',
        title: 'Where your data goes (online mode)',
        paragraphs: [
          'All app requests go to Mirza servers (getmirza.ir).',
          'Speech to text: done by our own speech engine and by an outside speech service called Soniox. Your audio is sent to them for this. Sometimes we use both at once and take whichever answer arrives first.',
          'Text tidying: the dictated text, and your personal words if you saved any, is sent to an outside language-model service. We have several of these and pick one by availability and cost. Audio does not go to these services.',
          'We do not sell your information and we do not give it to anyone for advertising. The app has no ads and no advertising trackers.',
          'Rewrite, translate and tone: only when you tap the button, the selected text (or the whole field if nothing is selected) goes to the Mirza server and from there to an outside language-model service. With “Like me” a short description of your tone goes along; your earlier texts are not in it.',
        ],
      },
      {
        topic: 'offline',
        title: 'Offline mode',
        paragraphs: [
          'In offline mode the speech engine runs on your phone, and your audio does not leave the phone to be turned into text.',
          'To turn this mode on, the engine files are downloaded once. We get them from a Mirza server and, if that fails, from huggingface.co. During the download that server can see your IP address.',
          'Even in offline mode, error reports and anonymous usage counts may still be sent. They contain no text and no audio.',
        ],
      },
      {
        topic: 'on your phone',
        title: 'On your phone',
        paragraphs: [
          'While you dictate, audio is kept briefly on the phone so that nothing is lost if the app closes or the connection drops. It is deleted after the text is delivered. If nobody comes back for it, it is deleted after 7 days.',
          'The sign-in token stays on the phone so you do not have to sign in every time.',
          'To place text into some apps, the dictated text is copied to the phone clipboard so you can also paste it yourself.',
          'Words the keyboard learns, tone counts (if you turn tone learning on) and clipboard history stay on the phone. Anything copied from password, code, bank card, phone or e-mail fields, or in private mode, is not kept in the history.',
        ],
      },
      {
        topic: 'how long',
        title: 'How long we keep it',
        paragraphs: [
          'Temporary audio on the phone: until the text is delivered, and 7 days at most.',
          'Audio sent to Soniox for speech recognition: after the job ends, we ask for it to be deleted.',
          'Audio and text stored on Mirza servers: they stay in your account until you or we delete them. We do not yet have automatic deletion after a set time.',
          'Error reports: 30 days.',
          'To find and fix errors, we keep the result of each dictation (time, duration, whether it succeeded, and the cause of an error), without text or audio, with your account for up to 30 days.',
          'Anonymous usage counts and typing quality stats: we have not yet set a fixed retention period.',
          'Password backup: until you turn it off or ask us to delete it.',
          'Keyboard settings on your account: until you ask us to delete them.',
        ],
      },
      {
        topic: 'permissions',
        title: 'Permissions the app asks for',
        paragraphs: [
          'Microphone: to record your speech. Only after you start a dictation.',
          'Internet: to send audio and text in online mode, to send error reports, and to download the offline engine.',
          'Display over other apps: only for the floating microphone button. Optional, off by default.',
          'Accessibility: only for the floating button. Optional, off by default. With it the app learns which text box you are in and writes the dictated text there. To put the text at the cursor correctly, it reads the text already in that box, on the phone only. It does not store or send it. It does not read password fields.',
          'Notifications: to tell you when an interrupted dictation was completed later.',
          'Background work and start after the phone boots: to finish unfinished dictations.',
          'Screen lock and fingerprint: to fill a password and to show the recovery phrase, if the phone has a lock. Android checks the fingerprint itself; the app does not receive it.',
        ],
      },
      {
        topic: 'your control',
        title: 'Your control',
        paragraphs: [
          'You can turn off the floating button and accessibility in the phone settings at any time. The keyboard works without them.',
          'If you do not want your audio to go to a server, use offline mode.',
          'To see, correct or delete your account and the stored texts and audio, email support@getmirza.ir.',
          'Uninstalling the app removes all data on the phone. Data on our servers is removed when you ask us to delete it.',
          'Turning the backup off under “Passwords and backup” removes the copy this phone put on your account, and it does not turn itself on again. “Forget passwords and details” removes them from the phone and that copy from the account; without a connection the app tells you the account copy remains.',
        ],
      },
      {
        topic: 'contact',
        title: 'Contact and changes',
        paragraphs: [
          'For any question about privacy, email support@getmirza.ir.',
          'If this policy changes, the new version is published at this address and the date at the top changes.',
        ],
      },
    ],
  },
  terms: {
    label: 'قوانین استفاده',
    title: 'شرایط استفاده از سرویس',
    intro:
      'با ساخت حساب یا استفاده از میرزا، شما با این شرایط موافقت می‌کنید. لطفاً پیش از استفاده از سرویس، این موارد را با دقت بخوانید.',
    updatedAt: 'آخرین به‌روزرسانی: ۲۴ شهریور ۱۴۰۵',
    sections: [
      {
        title: 'استفاده از میرزا',
        paragraphs: [
          'میرزا ابزاری برای تبدیل محتوای صوتی و ویدئویی به خروجی‌های متنی و ساختاریافته است. شما مسئول اطلاعات حساب و فعالیت‌هایی هستید که از طریق حساب شما انجام می‌شود.',
          'استفاده از سرویس برای فعالیت غیرقانونی، نقض حقوق دیگران یا تلاش برای اختلال در عملکرد سرویس مجاز نیست.',
        ],
      },
      {
        title: 'محتوای شما',
        paragraphs: [
          'مالکیت فایل‌ها و محتوایی که ارسال می‌کنید برای شما باقی می‌ماند. شما مسئول داشتن مجوزهای لازم برای بارگذاری و پردازش آن محتوا هستید.',
          'با ارسال محتوا، به میرزا اجازه‌ای محدود و لازم برای پردازش آن در جهت ارائه سرویس می‌دهید.',
        ],
      },
      {
        title: 'دقت خروجی‌ها',
        paragraphs: [
          'خروجی‌های تولیدشده به‌صورت خودکار تهیه می‌شوند و ممکن است خطا داشته باشند. پیش از استفاده رسمی، حقوقی یا حساس، خروجی را بررسی و ویرایش کنید.',
        ],
      },
      {
        title: 'تغییرات و تماس',
        paragraphs: [
          'ممکن است برای بهبود سرویس این شرایط را تغییر دهیم. نسخه جدید از همین صفحه در دسترس خواهد بود و ادامه استفاده پس از تغییرات به‌منزله پذیرش آن‌هاست.',
          'اگر درباره این شرایط پرسشی دارید، با پشتیبانی میرزا تماس بگیرید.',
        ],
      },
    ],
  },
};
