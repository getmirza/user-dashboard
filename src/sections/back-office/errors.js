// ----------------------------------------------------------------------
// Persian messages for failed back-office calls. Pure, so it can be tested.

export function financeErrorMessage(code) {
  if (code === 'finance_not_configured') return 'اتصال مالی روی سرور تنظیم نشده است.';
  return 'اطلاعات مالی این کاربر در دسترس نیست.';
}

export function backOfficeErrorMessage(error, { writing = false } = {}) {
  const status = error?.response?.status;
  const code = error?.response?.data?.error_code;

  if (status === 401) return 'برای دیدن این بخش باید وارد حساب کاربری خود شوید.';
  if (status === 403) {
    if (code === 'human_required') {
      return 'این کار فقط با ورود شخصی مجاز است. کلید دسترسی برای آن کافی نیست.';
    }
    if (writing) return 'این حساب اجازهٔ ثبت یادداشت ندارد.';
    return 'این حساب به بخش بک‌آفیس دسترسی ندارد. برای دسترسی با مالک سیستم تماس بگیرید.';
  }
  if (status === 404) return 'این مورد پیدا نشد.';
  if (status === 422) return 'اطلاعات واردشده معتبر نیست.';
  return 'اطلاعات دریافت نشد. دوباره تلاش کنید.';
}
