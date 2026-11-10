// الحالات المعتمدة ورسائل التحقق الخاصة بها في التطبيق
export const APP_STATES = {
  mosqueDataUnavailable: {
    title: "عدم توفر بيانات المسجد",
    message: "لا توجد بيانات متاحة حالياً",
  },
  locationNotAllowed: {
    title: "عدم السماح بالموقع",
    message: "يرجى السماح بالوصول إلى الموقع",
  },
  mapLoadFailed: {
    title: "تعذر تحميل الخريطة",
    message: "تعذر تحميل الخريطة، حاول مرة أخرى",
  },
  incompleteData: {
    title: "عدم اكتمال البيانات",
    message: "يرجى استكمال البيانات المطلوبة",
  },
  offline: {
    title: "تعذر الاتصال بالإنترنت",
    message: "تحقق من اتصال الإنترنت",
  },
};