// Auto-generated from Dr. Rahmani assessment sources — Bootstrap Icons only, zero Unicode emojis
export const ASSESSMENT_CATALOG: any[] = [
  {
    "slug": "adolescent-adult-emotional-behavioral-assessment",
    "title_fa": "ارزیابی هیجانی و رفتاری نوجوانان و بزرگسالان",
    "title_en": "Adolescent & Adult Emotional-Behavioral Assessment",
    "description_fa": "غربالگری ۵۰ سؤالی در ۵ حیطه اضطراب، افسردگی، استرس و تنظیم هیجان، کارکرد اجتماعی و عزت‌نفس (۱۳ تا ۶۵ سال) با فرم خودگزارشی و بالینی و پایش خطر بحران.",
    "description_en": "50-item screening across Anxiety, Depression, Stress/Emotion Regulation, Social Functioning, and Self-Esteem (ages 13–65).",
    "instructions_fa": "لطفاً برای هر عبارت گزینه‌ای را انتخاب کنید که در طول دو هفته تا یک ماه گذشته دقیق‌ترین توصیف وضعیت شما یا مراجع باشد.",
    "instructions_en": "Select the option that best describes the past 2–4 weeks for each item.",
    "schema_json": {
      "slug": "adolescent-adult-emotional-behavioral-assessment",
      "category": "clinical",
      "ageLabel_fa": "۱۳ تا ۶۵ سال",
      "ageLabel_en": "Ages 13–65",
      "durationMin": 12,
      "icon": "bi-compass",
      "accent": "#1A3A5C",
      "scoringMode": "health_index",
      "pageSize": 10,
      "forms": [
        {
          "key": "self",
          "label": "فرم خودگزارشی",
          "label_en": "Self-report form"
        },
        {
          "key": "clin",
          "label": "فرم بالینی (متخصص)",
          "label_en": "Clinician form"
        }
      ],
      "ageGroups": [
        {
          "key": "1",
          "label": "نوجوان | ۱۳ تا ۱۷ سال",
          "label_en": "Adolescent | 13–17"
        },
        {
          "key": "2",
          "label": "بزرگسال | ۱۸ تا ۶۵ سال",
          "label_en": "Adult | 18–65"
        }
      ],
      "subscales": [
        {
          "key": "anx",
          "name": "اضطراب",
          "icon": "bi-exclamation-circle",
          "color": "#6B3FA0",
          "desc": "نگرانی فراگیر، اضطراب اجتماعی، اضطراب منتشر و تنش جسمانی",
          "ref": "GAD-7 / STAI / DSM-5",
          "max": 40,
          "maxScore": 40,
          "direction": "direct",
          "reverseInTotal": false,
          "levels": [
            {
              "max": 10,
              "key": "طبیعی",
              "label": "طبیعی",
              "color": "#2E8B57",
              "bg": "#E0F4EB",
              "text": "سطح اضطراب در محدوده طبیعی است. نگرانی بالینی وجود ندارد."
            },
            {
              "max": 19,
              "key": "خفیف",
              "label": "خفیف",
              "color": "#B8740A",
              "bg": "#FDF2DC",
              "text": "اضطراب خفیف؛ پایش مداوم و مهارت‌های مقابله‌ای توصیه می‌شود."
            },
            {
              "max": 29,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#D4622A",
              "bg": "#FDF0E8",
              "text": "اضطراب متوسط؛ ارزیابی تخصصی و مداخله روان‌درمانی توصیه می‌شود."
            },
            {
              "max": 40,
              "key": "شدید",
              "label": "شدید",
              "color": "#B83232",
              "bg": "#FDEAEA",
              "text": "اضطراب شدید؛ مداخله فوری تخصصی ضروری است."
            }
          ]
        },
        {
          "key": "dep",
          "name": "افسردگی",
          "icon": "bi-emoji-frown",
          "color": "#1A3A5C",
          "desc": "خلق افسرده، بی‌لذتی، خستگی، احساس بی‌ارزشی و افکار منفی",
          "ref": "PHQ-9 / BDI-II / DSM-5",
          "max": 40,
          "maxScore": 40,
          "direction": "direct",
          "reverseInTotal": false,
          "levels": [
            {
              "max": 9,
              "key": "طبیعی",
              "label": "طبیعی",
              "color": "#2E8B57",
              "bg": "#E0F4EB",
              "text": "نشانه‌ای از افسردگی بالینی مشاهده نمی‌شود."
            },
            {
              "max": 18,
              "key": "خفیف",
              "label": "خفیف",
              "color": "#B8740A",
              "bg": "#FDF2DC",
              "text": "افسردگی خفیف؛ حمایت اجتماعی و مداخله زودهنگام توصیه می‌شود."
            },
            {
              "max": 29,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#D4622A",
              "bg": "#FDF0E8",
              "text": "افسردگی متوسط؛ روان‌درمانی و ارزیابی دارودرمانی توصیه می‌شود."
            },
            {
              "max": 40,
              "key": "شدید",
              "label": "شدید",
              "color": "#B83232",
              "bg": "#FDEAEA",
              "text": "افسردگی شدید؛ مداخله اورژانسی و ارزیابی خطر خودکشی ضروری است."
            }
          ]
        },
        {
          "key": "str",
          "name": "استرس و تنظیم هیجان",
          "icon": "bi-water",
          "color": "#1A7A8A",
          "desc": "سطح استرس ادراک‌شده، توانایی تنظیم هیجانی و مقابله با فشار",
          "ref": "DASS-21 / DERS / PSS",
          "max": 40,
          "maxScore": 40,
          "direction": "direct",
          "reverseInTotal": false,
          "levels": [
            {
              "max": 10,
              "key": "مطلوب",
              "label": "مطلوب",
              "color": "#2E8B57",
              "bg": "#E0F4EB",
              "text": "تنظیم هیجانی مناسب؛ استرس در سطح کنترل‌پذیر است."
            },
            {
              "max": 19,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#B8740A",
              "bg": "#FDF2DC",
              "text": "استرس در سطح متوسط؛ تقویت مهارت‌های مقابله‌ای توصیه می‌شود."
            },
            {
              "max": 29,
              "key": "بالا",
              "label": "بالا",
              "color": "#D4622A",
              "bg": "#FDF0E8",
              "text": "استرس بالا با دشواری در تنظیم هیجان؛ مداخله تخصصی توصیه می‌شود."
            },
            {
              "max": 40,
              "key": "بحرانی",
              "label": "بحرانی",
              "color": "#B83232",
              "bg": "#FDEAEA",
              "text": "فروپاشی هیجانی بالقوه؛ مداخله فوری ضروری است."
            }
          ]
        },
        {
          "key": "soc",
          "name": "کارکرد اجتماعی",
          "icon": "bi-people",
          "color": "#2E8B57",
          "desc": "کیفیت روابط بین‌فردی، عملکرد شغلی/تحصیلی و مشارکت اجتماعی",
          "ref": "SAS-SR / GAF / WHO-DAS",
          "max": 40,
          "maxScore": 40,
          "direction": "reverse",
          "reverseInTotal": true,
          "levels": [
            {
              "max": 12,
              "key": "ضعیف",
              "label": "ضعیف",
              "color": "#B83232",
              "bg": "#FDEAEA",
              "text": "اختلال جدی در کارکرد اجتماعی؛ مداخله توصیه می‌شود."
            },
            {
              "max": 22,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#D4622A",
              "bg": "#FDF0E8",
              "text": "کارکرد اجتماعی متوسط؛ تقویت مهارت‌های اجتماعی توصیه می‌شود."
            },
            {
              "max": 32,
              "key": "خوب",
              "label": "خوب",
              "color": "#B8740A",
              "bg": "#FDF2DC",
              "text": "کارکرد اجتماعی مناسب."
            },
            {
              "max": 40,
              "key": "عالی",
              "label": "عالی",
              "color": "#2E8B57",
              "bg": "#E0F4EB",
              "text": "کارکرد اجتماعی بسیار خوب."
            }
          ]
        },
        {
          "key": "slf",
          "name": "عزت‌نفس و هویت",
          "icon": "bi-star-fill",
          "color": "#B8740A",
          "desc": "ارزش‌گذاری به خود، احساس هویت، خودکارآمدی و هدفمندی",
          "ref": "Rosenberg SES / EIS / IDAS",
          "max": 40,
          "maxScore": 40,
          "direction": "reverse",
          "reverseInTotal": true,
          "levels": [
            {
              "max": 12,
              "key": "پایین",
              "label": "پایین",
              "color": "#B83232",
              "bg": "#FDEAEA",
              "text": "عزت‌نفس پایین؛ مداخله شناختی-رفتاری توصیه می‌شود."
            },
            {
              "max": 22,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#D4622A",
              "bg": "#FDF0E8",
              "text": "عزت‌نفس متوسط؛ تقویت خودپنداره توصیه می‌شود."
            },
            {
              "max": 32,
              "key": "خوب",
              "label": "خوب",
              "color": "#B8740A",
              "bg": "#FDF2DC",
              "text": "عزت‌نفس مناسب."
            },
            {
              "max": 40,
              "key": "قوی",
              "label": "قوی",
              "color": "#2E8B57",
              "bg": "#E0F4EB",
              "text": "عزت‌نفس قوی و هویت مستحکم."
            }
          ]
        }
      ],
      "questions": [
        {
          "id": "self-1-1",
          "form": "self",
          "ageGroup": "1",
          "subscale": "anx",
          "text_fa": "در طول دو هفته گذشته، احساس نگرانی، اضطراب یا بی‌قراری داشته‌ام.",
          "ref": "GAD-7",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-2",
          "form": "self",
          "ageGroup": "1",
          "subscale": "anx",
          "text_fa": "نمی‌توانم نگرانی‌هایم را متوقف یا کنترل کنم.",
          "ref": "GAD-7",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-3",
          "form": "self",
          "ageGroup": "1",
          "subscale": "anx",
          "text_fa": "بیش از حد نگران موضوعات مختلف هستم.",
          "ref": "GAD-7",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-4",
          "form": "self",
          "ageGroup": "1",
          "subscale": "anx",
          "text_fa": "در آرام گرفتن مشکل دارم.",
          "ref": "GAD-7",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-5",
          "form": "self",
          "ageGroup": "1",
          "subscale": "anx",
          "text_fa": "آنقدر بی‌قرار هستم که نمی‌توانم ساکت بنشینم.",
          "ref": "GAD-7",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-6",
          "form": "self",
          "ageGroup": "1",
          "subscale": "anx",
          "text_fa": "به راحتی دچار تحریک‌پذیری یا عصبانیت می‌شوم.",
          "ref": "GAD-7",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-7",
          "form": "self",
          "ageGroup": "1",
          "subscale": "anx",
          "text_fa": "احساس می‌کنم چیز بدی ممکن است اتفاق بیفتد.",
          "ref": "STAI",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-8",
          "form": "self",
          "ageGroup": "1",
          "subscale": "anx",
          "text_fa": "در موقعیت‌های اجتماعی (مدرسه، جمع دوستان) دچار ترس و اضطراب می‌شوم.",
          "ref": "Social Anxiety",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-9",
          "form": "self",
          "ageGroup": "1",
          "subscale": "anx",
          "text_fa": "بدنم هنگام اضطراب واکنش‌هایی مثل تپش قلب یا تنگی نفس نشان می‌دهد.",
          "ref": "Somatic",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-10",
          "form": "self",
          "ageGroup": "1",
          "subscale": "anx",
          "text_fa": "از موقعیت‌هایی که باعث اضطرابم می‌شوند اجتناب می‌کنم.",
          "ref": "Avoidance",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-11",
          "form": "self",
          "ageGroup": "1",
          "subscale": "dep",
          "text_fa": "علاقه‌ام به فعالیت‌هایی که قبلاً دوست داشتم کاهش یافته است.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-12",
          "form": "self",
          "ageGroup": "1",
          "subscale": "dep",
          "text_fa": "احساس غم، افسردگی یا ناامیدی می‌کنم.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-13",
          "form": "self",
          "ageGroup": "1",
          "subscale": "dep",
          "text_fa": "در خوابیدن مشکل دارم یا خیلی زیاد می‌خوابم.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-14",
          "form": "self",
          "ageGroup": "1",
          "subscale": "dep",
          "text_fa": "احساس خستگی یا کم‌انرژی بودن می‌کنم.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-15",
          "form": "self",
          "ageGroup": "1",
          "subscale": "dep",
          "text_fa": "اشتهایم کم یا زیاد شده است.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-16",
          "form": "self",
          "ageGroup": "1",
          "subscale": "dep",
          "text_fa": "احساس بدی نسبت به خودم، شکست خوردگی یا ناکامی دارم.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-17",
          "form": "self",
          "ageGroup": "1",
          "subscale": "dep",
          "text_fa": "در تمرکز کردن روی مطالعه یا کارها مشکل دارم.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-18",
          "form": "self",
          "ageGroup": "1",
          "subscale": "dep",
          "text_fa": "حرکت یا صحبت کردنم آنقدر کند شده که دیگران متوجه شده‌اند.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-19",
          "form": "self",
          "ageGroup": "1",
          "subscale": "dep",
          "text_fa": "به آسیب رساندن به خودم یا اینکه کاش مرده بودم فکر می‌کنم.",
          "ref": "PHQ-9 Q9",
          "crisis": true,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-20",
          "form": "self",
          "ageGroup": "1",
          "subscale": "dep",
          "text_fa": "احساس می‌کنم آینده‌ام تاریک و بی‌امید است.",
          "ref": "BDI-II",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-21",
          "form": "self",
          "ageGroup": "1",
          "subscale": "str",
          "text_fa": "به‌سختی می‌توانم با رویدادهای ناگهانی و پیش‌بینی‌نشده کنار بیایم.",
          "ref": "PSS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-22",
          "form": "self",
          "ageGroup": "1",
          "subscale": "str",
          "text_fa": "احساس می‌کنم رویدادهای زندگی‌ام از کنترلم خارج شده.",
          "ref": "PSS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-23",
          "form": "self",
          "ageGroup": "1",
          "subscale": "str",
          "text_fa": "وقتی ناراحت می‌شوم، احساساتم خیلی شدت می‌گیرد.",
          "ref": "DERS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-24",
          "form": "self",
          "ageGroup": "1",
          "subscale": "str",
          "text_fa": "وقتی ناراحتم، باور دارم که همیشه این‌طور خواهم بود.",
          "ref": "DERS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-25",
          "form": "self",
          "ageGroup": "1",
          "subscale": "str",
          "text_fa": "وقتی احساس بدی دارم، در مدیریت رفتارم دچار مشکل می‌شوم.",
          "ref": "DERS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-26",
          "form": "self",
          "ageGroup": "1",
          "subscale": "str",
          "text_fa": "احساس می‌کنم تحت فشار زیادی هستم.",
          "ref": "DASS-21",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-27",
          "form": "self",
          "ageGroup": "1",
          "subscale": "str",
          "text_fa": "سخت است که پس از یک اتفاق استرس‌زا آرام شوم.",
          "ref": "DASS-21",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-28",
          "form": "self",
          "ageGroup": "1",
          "subscale": "str",
          "text_fa": "به‌راحتی تحریک‌پذیر و عصبانی می‌شوم.",
          "ref": "DASS-21",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-29",
          "form": "self",
          "ageGroup": "1",
          "subscale": "str",
          "text_fa": "وقتی ناراحت هستم، قادر به تمرکز روی کارهای مهم نیستم.",
          "ref": "DERS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-30",
          "form": "self",
          "ageGroup": "1",
          "subscale": "str",
          "text_fa": "برای مقابله با استرس، روش‌های سالمی مثل ورزش یا صحبت با دوستان دارم.",
          "ref": "Coping",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-1-31",
          "form": "self",
          "ageGroup": "1",
          "subscale": "soc",
          "text_fa": "با دوستان یا اعضای خانواده ارتباط خوبی دارم.",
          "ref": "SAS-SR",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "self-1-32",
          "form": "self",
          "ageGroup": "1",
          "subscale": "soc",
          "text_fa": "در فعالیت‌های اجتماعی (مدرسه، تجمعات) شرکت می‌کنم.",
          "ref": "SAS-SR",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "self-1-33",
          "form": "self",
          "ageGroup": "1",
          "subscale": "soc",
          "text_fa": "در موقعیت‌هایی که باید با دیگران تعامل کنم، احساس راحتی می‌کنم.",
          "ref": "LSAS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "self-1-34",
          "form": "self",
          "ageGroup": "1",
          "subscale": "soc",
          "text_fa": "کارها و مسئولیت‌هایم را به‌موقع انجام می‌دهم.",
          "ref": "GAF",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "self-1-35",
          "form": "self",
          "ageGroup": "1",
          "subscale": "soc",
          "text_fa": "در برقراری دوستی‌های جدید مشکل دارم.",
          "ref": "SAS-SR",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "self-1-36",
          "form": "self",
          "ageGroup": "1",
          "subscale": "soc",
          "text_fa": "احساس می‌کنم دیگران مرا می‌پذیرند و ارزش می‌گذارند.",
          "ref": "Social",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "self-1-37",
          "form": "self",
          "ageGroup": "1",
          "subscale": "soc",
          "text_fa": "توانایی حل تعارض با دیگران را دارم.",
          "ref": "SAS-SR",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "self-1-38",
          "form": "self",
          "ageGroup": "1",
          "subscale": "soc",
          "text_fa": "تکالیف تحصیلی یا وظایف شغلی‌ام را به‌خوبی انجام می‌دهم.",
          "ref": "GAF",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "self-1-39",
          "form": "self",
          "ageGroup": "1",
          "subscale": "soc",
          "text_fa": "از حمایت اجتماعی کافی برخوردارم.",
          "ref": "Social Support",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "self-1-40",
          "form": "self",
          "ageGroup": "1",
          "subscale": "soc",
          "text_fa": "با وجود مشکلات، عملکرد روزانه‌ام را حفظ می‌کنم.",
          "ref": "WHO-DAS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "self-1-41",
          "form": "self",
          "ageGroup": "1",
          "subscale": "slf",
          "text_fa": "به‌طور کلی از خودم راضی هستم.",
          "ref": "Rosenberg",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "self-1-42",
          "form": "self",
          "ageGroup": "1",
          "subscale": "slf",
          "text_fa": "احساس می‌کنم ارزش‌های مثبتی دارم.",
          "ref": "Rosenberg",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "self-1-43",
          "form": "self",
          "ageGroup": "1",
          "subscale": "slf",
          "text_fa": "می‌توانم کارها را به‌خوبی انجام دهم.",
          "ref": "Self-Efficacy",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "self-1-44",
          "form": "self",
          "ageGroup": "1",
          "subscale": "slf",
          "text_fa": "هدف و جهتی در زندگی دارم.",
          "ref": "Meaning",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "self-1-45",
          "form": "self",
          "ageGroup": "1",
          "subscale": "slf",
          "text_fa": "احساس می‌کنم به اندازه دیگران ارزشمندم.",
          "ref": "Rosenberg",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "self-1-46",
          "form": "self",
          "ageGroup": "1",
          "subscale": "slf",
          "text_fa": "از توانایی‌ها و استعدادهای خود آگاهم.",
          "ref": "Self-Awareness",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "self-1-47",
          "form": "self",
          "ageGroup": "1",
          "subscale": "slf",
          "text_fa": "هنگام اشتباه کردن، به‌جای سرزنش خود، درس می‌گیرم.",
          "ref": "Self-Compassion",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "self-1-48",
          "form": "self",
          "ageGroup": "1",
          "subscale": "slf",
          "text_fa": "می‌توانم احساساتم را بشناسم و نام‌گذاری کنم.",
          "ref": "EIS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "self-1-49",
          "form": "self",
          "ageGroup": "1",
          "subscale": "slf",
          "text_fa": "در مواجهه با شکست، زود تسلیم نمی‌شوم.",
          "ref": "Resilience",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "self-1-50",
          "form": "self",
          "ageGroup": "1",
          "subscale": "slf",
          "text_fa": "تصویر مثبتی از آینده خودم دارم.",
          "ref": "Optimism",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "self-2-1",
          "form": "self",
          "ageGroup": "2",
          "subscale": "anx",
          "text_fa": "در طول دو هفته گذشته، احساس نگرانی، اضطراب یا بی‌قراری داشته‌ام.",
          "ref": "GAD-7",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-2",
          "form": "self",
          "ageGroup": "2",
          "subscale": "anx",
          "text_fa": "نمی‌توانم نگرانی‌هایم را متوقف یا کنترل کنم.",
          "ref": "GAD-7",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-3",
          "form": "self",
          "ageGroup": "2",
          "subscale": "anx",
          "text_fa": "بیش از حد نگران مسائل کار، خانواده یا مالی هستم.",
          "ref": "GAD-7",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-4",
          "form": "self",
          "ageGroup": "2",
          "subscale": "anx",
          "text_fa": "مشکل در آرام‌سازی خود و رها کردن نگرانی‌ها دارم.",
          "ref": "GAD-7",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-5",
          "form": "self",
          "ageGroup": "2",
          "subscale": "anx",
          "text_fa": "آنقدر بی‌قرار یا عصبی هستم که نمی‌توانم بنشینم.",
          "ref": "GAD-7",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-6",
          "form": "self",
          "ageGroup": "2",
          "subscale": "anx",
          "text_fa": "به‌راحتی تحریک‌پذیر یا دچار اضطراب می‌شوم.",
          "ref": "GAD-7",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-7",
          "form": "self",
          "ageGroup": "2",
          "subscale": "anx",
          "text_fa": "احساس می‌کنم یک اتفاق بد ممکن است رخ دهد.",
          "ref": "STAI",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-8",
          "form": "self",
          "ageGroup": "2",
          "subscale": "anx",
          "text_fa": "در موقعیت‌های اجتماعی یا محیط کار دچار اضطراب می‌شوم.",
          "ref": "Social Anxiety",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-9",
          "form": "self",
          "ageGroup": "2",
          "subscale": "anx",
          "text_fa": "علائم جسمانی اضطراب مثل تپش قلب، تعریق یا تنگی نفس دارم.",
          "ref": "Somatic",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-10",
          "form": "self",
          "ageGroup": "2",
          "subscale": "anx",
          "text_fa": "برای پرهیز از اضطراب، از موقعیت‌ها یا تصمیمات مهم فرار می‌کنم.",
          "ref": "Avoidance",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-11",
          "form": "self",
          "ageGroup": "2",
          "subscale": "dep",
          "text_fa": "علاقه یا لذتم نسبت به فعالیت‌هایی که قبلاً دوست داشتم کم شده.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-12",
          "form": "self",
          "ageGroup": "2",
          "subscale": "dep",
          "text_fa": "احساس غم، افسردگی یا ناامیدی می‌کنم.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-13",
          "form": "self",
          "ageGroup": "2",
          "subscale": "dep",
          "text_fa": "اختلال خواب دارم (بی‌خوابی یا خواب زیاد).",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-14",
          "form": "self",
          "ageGroup": "2",
          "subscale": "dep",
          "text_fa": "احساس خستگی مزمن و کمبود انرژی می‌کنم.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-15",
          "form": "self",
          "ageGroup": "2",
          "subscale": "dep",
          "text_fa": "تغییرات در اشتها یا وزنم داشته‌ام.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-16",
          "form": "self",
          "ageGroup": "2",
          "subscale": "dep",
          "text_fa": "احساس بی‌ارزشی یا گناه می‌کنم.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-17",
          "form": "self",
          "ageGroup": "2",
          "subscale": "dep",
          "text_fa": "در تمرکز، تفکر یا تصمیم‌گیری مشکل دارم.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-18",
          "form": "self",
          "ageGroup": "2",
          "subscale": "dep",
          "text_fa": "سرعت حرکت یا تفکرم کند شده یا بیش از حد بی‌قرارم.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-19",
          "form": "self",
          "ageGroup": "2",
          "subscale": "dep",
          "text_fa": "افکار مرگ، آسیب به خود یا خودکشی داشته‌ام.",
          "ref": "PHQ-9 Q9",
          "crisis": true,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-20",
          "form": "self",
          "ageGroup": "2",
          "subscale": "dep",
          "text_fa": "احساس می‌کنم آینده تاریک است و چیزی تغییر نخواهد کرد.",
          "ref": "BDI-II",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-21",
          "form": "self",
          "ageGroup": "2",
          "subscale": "str",
          "text_fa": "احساس می‌کنم رویدادها از کنترل من خارج شده‌اند.",
          "ref": "PSS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-22",
          "form": "self",
          "ageGroup": "2",
          "subscale": "str",
          "text_fa": "ناتوانم در مدیریت مشکلات شخصی و کاری.",
          "ref": "PSS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-23",
          "form": "self",
          "ageGroup": "2",
          "subscale": "str",
          "text_fa": "هنگام تنش، احساساتم کنترل‌ناپذیر می‌شوند.",
          "ref": "DERS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-24",
          "form": "self",
          "ageGroup": "2",
          "subscale": "str",
          "text_fa": "وقتی ناراحت هستم نمی‌توانم کار مفیدی انجام دهم.",
          "ref": "DERS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-25",
          "form": "self",
          "ageGroup": "2",
          "subscale": "str",
          "text_fa": "احساس می‌کنم تحت فشار شدیدی قرار دارم.",
          "ref": "DASS-21",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-26",
          "form": "self",
          "ageGroup": "2",
          "subscale": "str",
          "text_fa": "آستانه تحملم کم شده و سریع واکنش منفی نشان می‌دهم.",
          "ref": "DASS-21",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-27",
          "form": "self",
          "ageGroup": "2",
          "subscale": "str",
          "text_fa": "پس از یک استرس، دشوار است که به حالت عادی برگردم.",
          "ref": "DASS-21",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-28",
          "form": "self",
          "ageGroup": "2",
          "subscale": "str",
          "text_fa": "برای کنترل استرس از روش‌های ناسالم (مثل پرخوری یا انزوا) استفاده می‌کنم.",
          "ref": "Maladaptive Coping",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-29",
          "form": "self",
          "ageGroup": "2",
          "subscale": "str",
          "text_fa": "افکار استرس‌زا ذهنم را در شب نمی‌گذارند بخوابم.",
          "ref": "Rumination",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-30",
          "form": "self",
          "ageGroup": "2",
          "subscale": "str",
          "text_fa": "روش‌های سالمی برای مقابله با استرس دارم.",
          "ref": "Adaptive Coping",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "self-2-31",
          "form": "self",
          "ageGroup": "2",
          "subscale": "soc",
          "text_fa": "روابط خانوادگی‌ام رضایت‌بخش است.",
          "ref": "SAS-SR",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "self-2-32",
          "form": "self",
          "ageGroup": "2",
          "subscale": "soc",
          "text_fa": "روابط دوستانه و اجتماعی پایداری دارم.",
          "ref": "SAS-SR",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "self-2-33",
          "form": "self",
          "ageGroup": "2",
          "subscale": "soc",
          "text_fa": "در محل کار یا تحصیل عملکرد خوبی دارم.",
          "ref": "GAF",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "self-2-34",
          "form": "self",
          "ageGroup": "2",
          "subscale": "soc",
          "text_fa": "در ارتباط با دیگران احساس راحتی می‌کنم.",
          "ref": "LSAS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "self-2-35",
          "form": "self",
          "ageGroup": "2",
          "subscale": "soc",
          "text_fa": "در مواقع نیاز از دیگران کمک می‌گیرم.",
          "ref": "Social Support",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "self-2-36",
          "form": "self",
          "ageGroup": "2",
          "subscale": "soc",
          "text_fa": "می‌توانم با دیگران ارتباط موثری برقرار کنم.",
          "ref": "Communication",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "self-2-37",
          "form": "self",
          "ageGroup": "2",
          "subscale": "soc",
          "text_fa": "در مواجهه با تعارض‌های بین‌فردی، راه‌حل پیدا می‌کنم.",
          "ref": "SAS-SR",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "self-2-38",
          "form": "self",
          "ageGroup": "2",
          "subscale": "soc",
          "text_fa": "فعالیت‌های اجتماعی و تفریحی منظمی دارم.",
          "ref": "WHO-DAS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "self-2-39",
          "form": "self",
          "ageGroup": "2",
          "subscale": "soc",
          "text_fa": "تکالیف روزمره (خانه، کار، مالی) را مدیریت می‌کنم.",
          "ref": "GAF",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "self-2-40",
          "form": "self",
          "ageGroup": "2",
          "subscale": "soc",
          "text_fa": "علی‌رغم مشکلات، کارکرد اجتماعی‌ام را حفظ کرده‌ام.",
          "ref": "WHO-DAS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "self-2-41",
          "form": "self",
          "ageGroup": "2",
          "subscale": "slf",
          "text_fa": "به‌طور کلی از خودم راضی هستم.",
          "ref": "Rosenberg",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "self-2-42",
          "form": "self",
          "ageGroup": "2",
          "subscale": "slf",
          "text_fa": "احساس می‌کنم ارزش‌های مثبتی دارم.",
          "ref": "Rosenberg",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "self-2-43",
          "form": "self",
          "ageGroup": "2",
          "subscale": "slf",
          "text_fa": "به توانایی‌هایم برای موفقیت اطمینان دارم.",
          "ref": "Self-Efficacy",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "self-2-44",
          "form": "self",
          "ageGroup": "2",
          "subscale": "slf",
          "text_fa": "زندگی‌ام هدف و معنا دارد.",
          "ref": "Purpose in Life",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "self-2-45",
          "form": "self",
          "ageGroup": "2",
          "subscale": "slf",
          "text_fa": "خودم را به اندازه دیگران ارزشمند می‌دانم.",
          "ref": "Rosenberg",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "self-2-46",
          "form": "self",
          "ageGroup": "2",
          "subscale": "slf",
          "text_fa": "از نقاط قوت و ضعف خود آگاه هستم.",
          "ref": "Self-Awareness",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "self-2-47",
          "form": "self",
          "ageGroup": "2",
          "subscale": "slf",
          "text_fa": "با خودم مهربان هستم و از خودانتقادی افراطی پرهیز می‌کنم.",
          "ref": "Self-Compassion",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "self-2-48",
          "form": "self",
          "ageGroup": "2",
          "subscale": "slf",
          "text_fa": "می‌توانم احساساتم را بشناسم، بیان کنم و مدیریت کنم.",
          "ref": "EIS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "self-2-49",
          "form": "self",
          "ageGroup": "2",
          "subscale": "slf",
          "text_fa": "در برابر سختی‌ها انعطاف و تاب‌آوری دارم.",
          "ref": "Resilience",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "self-2-50",
          "form": "self",
          "ageGroup": "2",
          "subscale": "slf",
          "text_fa": "نسبت به آینده امیدوار و خوش‌بین هستم.",
          "ref": "Optimism",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "clin-1-1",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "anx",
          "text_fa": "مراجع گزارش می‌دهد یا نشان می‌دهد که نگرانی مفرط و مداوم دارد.",
          "ref": "GAD-7",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-2",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "anx",
          "text_fa": "مراجع قادر به کنترل یا توقف نگرانی‌هایش نیست.",
          "ref": "GAD-7",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-3",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "anx",
          "text_fa": "مراجع درباره موضوعات مختلف (مدرسه، خانواده، آینده) نگرانی بیش از حد نشان می‌دهد.",
          "ref": "GAD-7",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-4",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "anx",
          "text_fa": "مراجع در آرام‌سازی خود مشکل دارد.",
          "ref": "GAD-7",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-5",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "anx",
          "text_fa": "در جلسه، مراجع بی‌قراری جسمانی (ناخن جویدن، تکان دادن پا) نشان می‌دهد.",
          "ref": "Observation",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-6",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "anx",
          "text_fa": "مراجع تحریک‌پذیری بالایی گزارش می‌دهد.",
          "ref": "GAD-7",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-7",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "anx",
          "text_fa": "مراجع انتظار منفی از رویدادهای آینده دارد.",
          "ref": "STAI",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-8",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "anx",
          "text_fa": "مراجع از اضطراب در موقعیت‌های اجتماعی (مدرسه، جمع همسالان) گزارش می‌دهد.",
          "ref": "LSAS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-9",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "anx",
          "text_fa": "علائم جسمانی اضطراب (تپش قلب، تعریق، تنگی نفس) در مراجع گزارش شده.",
          "ref": "Somatic",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-10",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "anx",
          "text_fa": "مراجع رفتار اجتنابی واضحی در برابر موقعیت‌های اضطراب‌زا نشان می‌دهد.",
          "ref": "Avoidance",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-11",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "dep",
          "text_fa": "مراجع از کاهش علاقه و لذت نسبت به فعالیت‌های قبلی گزارش می‌دهد.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-12",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "dep",
          "text_fa": "خلق افسرده یا تحریک‌پذیری در مراجع مشاهده یا گزارش می‌شود.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-13",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "dep",
          "text_fa": "اختلال خواب (بی‌خوابی یا خواب زیاد) در مراجع وجود دارد.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-14",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "dep",
          "text_fa": "مراجع از خستگی و کمبود انرژی شکایت دارد.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-15",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "dep",
          "text_fa": "مراجع تغییر اشتها یا وزن داشته است.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-16",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "dep",
          "text_fa": "مراجع احساس بی‌ارزشی، شرم یا گناه غیرمتناسب بیان می‌کند.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-17",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "dep",
          "text_fa": "مراجع اشکال در تمرکز و تصمیم‌گیری گزارش می‌دهد.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-18",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "dep",
          "text_fa": "حرکات آهسته یا سرعت پایین تفکر در مراجع مشاهده می‌شود.",
          "ref": "Observation",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-19",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "dep",
          "text_fa": "مراجع از افکار مرگ، خودآزاری یا خودکشی گزارش داده است.",
          "ref": "PHQ-9 Q9",
          "crisis": true,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-20",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "dep",
          "text_fa": "بدبینی نسبت به آینده در مراجع مشهود است.",
          "ref": "BDI-II",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-21",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "str",
          "text_fa": "مراجع احساس فراغت از کنترل رویدادها را گزارش می‌دهد.",
          "ref": "PSS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-22",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "str",
          "text_fa": "مراجع توانایی مدیریت مشکلات روزمره را ندارد.",
          "ref": "PSS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-23",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "str",
          "text_fa": "مراجع هنگام تنش واکنش‌های هیجانی شدید و نامتناسب نشان می‌دهد.",
          "ref": "DERS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-24",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "str",
          "text_fa": "مراجع هنگام ناراحتی قادر به انجام وظایف نیست.",
          "ref": "DERS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-25",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "str",
          "text_fa": "مراجع از فشار مداوم و فرسودگی شکایت دارد.",
          "ref": "DASS-21",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-26",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "str",
          "text_fa": "تحریک‌پذیری و بی‌صبری مراجع افزایش یافته است.",
          "ref": "DASS-21",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-27",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "str",
          "text_fa": "مراجع بعد از استرس به‌سختی به حالت عادی بازمی‌گردد.",
          "ref": "DASS-21",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-28",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "str",
          "text_fa": "مراجع از روش‌های ناسالم مقابله‌ای (پرخوری، انزوا، بازی‌های اعتیادآور) استفاده می‌کند.",
          "ref": "Coping",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-29",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "str",
          "text_fa": "مراجع نشخوار فکری و اشتغال ذهنی شبانه گزارش می‌دهد.",
          "ref": "Rumination",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-30",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "str",
          "text_fa": "مراجع از روش‌های سازگارانه برای مقابله با استرس برخوردار است.",
          "ref": "Adaptive Coping",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-1-31",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "soc",
          "text_fa": "مراجع روابط خانوادگی رضایت‌بخش دارد.",
          "ref": "SAS-SR",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "clin-1-32",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "soc",
          "text_fa": "مراجع دوستی‌های پایدار و حمایتگر دارد.",
          "ref": "SAS-SR",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "clin-1-33",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "soc",
          "text_fa": "عملکرد تحصیلی مراجع مناسب است.",
          "ref": "GAF",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "clin-1-34",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "soc",
          "text_fa": "مراجع در تعاملات اجتماعی راحت است.",
          "ref": "LSAS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "clin-1-35",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "soc",
          "text_fa": "مراجع در مواقع لازم از دیگران کمک می‌گیرد.",
          "ref": "Social Support",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "clin-1-36",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "soc",
          "text_fa": "مهارت‌های ارتباطی مراجع مناسب سن است.",
          "ref": "Communication",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "clin-1-37",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "soc",
          "text_fa": "مراجع توانایی حل تعارض با دیگران را دارد.",
          "ref": "SAS-SR",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "clin-1-38",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "soc",
          "text_fa": "مراجع در فعالیت‌های فوق‌برنامه و اجتماعی شرکت می‌کند.",
          "ref": "WHO-DAS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "clin-1-39",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "soc",
          "text_fa": "مراجع مسئولیت‌های روزمره‌اش را انجام می‌دهد.",
          "ref": "GAF",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "clin-1-40",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "soc",
          "text_fa": "علی‌رغم مشکلات، کارکرد کلی مراجع حفظ شده است.",
          "ref": "GAF",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "clin-1-41",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "slf",
          "text_fa": "مراجع از خودش ارزیابی مثبتی دارد.",
          "ref": "Rosenberg",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "clin-1-42",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "slf",
          "text_fa": "مراجع احساس ارزشمندی می‌کند.",
          "ref": "Rosenberg",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "clin-1-43",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "slf",
          "text_fa": "مراجع به توانایی‌هایش اطمینان دارد.",
          "ref": "Self-Efficacy",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "clin-1-44",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "slf",
          "text_fa": "مراجع هدف و جهت در زندگی دارد.",
          "ref": "Purpose",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "clin-1-45",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "slf",
          "text_fa": "مراجع احساس می‌کند به اندازه همسالانش ارزشمند است.",
          "ref": "Rosenberg",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "clin-1-46",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "slf",
          "text_fa": "مراجع آگاهی نسبتاً مناسبی از خود دارد.",
          "ref": "Self-Awareness",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "clin-1-47",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "slf",
          "text_fa": "مراجع با خود مهربان است و از خودانتقادی مفرط پرهیز می‌کند.",
          "ref": "Self-Compassion",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "clin-1-48",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "slf",
          "text_fa": "مراجع توانایی شناخت و بیان احساساتش را دارد.",
          "ref": "EIS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "clin-1-49",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "slf",
          "text_fa": "مراجع در برابر ناملایمات تاب‌آوری نشان می‌دهد.",
          "ref": "Resilience",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "clin-1-50",
          "form": "clin",
          "ageGroup": "1",
          "subscale": "slf",
          "text_fa": "مراجع نگرش نسبتاً امیدوارانه‌ای به آینده دارد.",
          "ref": "Optimism",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "clin-2-1",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "anx",
          "text_fa": "مراجع از نگرانی مفرط و مداوم در طول دو هفته گذشته گزارش می‌دهد.",
          "ref": "GAD-7",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-2",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "anx",
          "text_fa": "مراجع قادر به کنترل یا توقف نگرانی‌هایش نیست.",
          "ref": "GAD-7",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-3",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "anx",
          "text_fa": "مراجع درباره مسائل کار، خانواده یا مالی نگرانی بیش از حد دارد.",
          "ref": "GAD-7",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-4",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "anx",
          "text_fa": "مراجع در آرام‌سازی خود مشکل دارد.",
          "ref": "GAD-7",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-5",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "anx",
          "text_fa": "بی‌قراری جسمانی یا روانی در مراجع مشاهده می‌شود.",
          "ref": "Observation",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-6",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "anx",
          "text_fa": "مراجع تحریک‌پذیری و عصبانیت افزایش‌یافته گزارش می‌دهد.",
          "ref": "GAD-7",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-7",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "anx",
          "text_fa": "مراجع دیدگاه تهدیدگرانه نسبت به رویدادهای آینده دارد.",
          "ref": "STAI",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-8",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "anx",
          "text_fa": "مراجع اضطراب اجتماعی یا عملکردی واضحی نشان می‌دهد.",
          "ref": "LSAS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-9",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "anx",
          "text_fa": "علائم جسمانی اضطراب (تپش قلب، تعریق، تنگی نفس) گزارش شده.",
          "ref": "Somatic",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-10",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "anx",
          "text_fa": "مراجع رفتار اجتنابی در برابر موقعیت‌های اضطراب‌زا نشان می‌دهد.",
          "ref": "Avoidance",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-11",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "dep",
          "text_fa": "مراجع از کاهش معنادار علاقه و لذت در فعالیت‌ها گزارش می‌دهد.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-12",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "dep",
          "text_fa": "خلق افسرده یا احساس پوچی در مراجع مشاهده یا گزارش می‌شود.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-13",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "dep",
          "text_fa": "اختلال معنادار خواب در مراجع وجود دارد.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-14",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "dep",
          "text_fa": "مراجع از خستگی مزمن و کمبود انرژی شکایت دارد.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-15",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "dep",
          "text_fa": "تغییر قابل‌توجه اشتها یا وزن در مراجع رخ داده است.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-16",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "dep",
          "text_fa": "مراجع احساس بی‌ارزشی یا گناه غیرمتناسب بیان می‌کند.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-17",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "dep",
          "text_fa": "اشکال شناختی (تمرکز، حافظه، تصمیم‌گیری) در مراجع مشاهده می‌شود.",
          "ref": "PHQ-9",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-18",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "dep",
          "text_fa": "کندی روانی‌حرکتی یا بی‌قراری در مراجع مشهود است.",
          "ref": "Observation",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-19",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "dep",
          "text_fa": "مراجع از افکار مرگ، خودآزاری یا خودکشی گزارش داده است.",
          "ref": "PHQ-9 Q9",
          "crisis": true,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-20",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "dep",
          "text_fa": "بدبینی شدید نسبت به آینده در مراجع مشهود است.",
          "ref": "BDI-II",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-21",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "str",
          "text_fa": "مراجع احساس از دست دادن کنترل رویدادها را دارد.",
          "ref": "PSS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-22",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "str",
          "text_fa": "مراجع در مدیریت مشکلات شخصی و شغلی ناتوان است.",
          "ref": "PSS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-23",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "str",
          "text_fa": "مراجع هنگام ناراحتی واکنش‌های هیجانی نامتناسب نشان می‌دهد.",
          "ref": "DERS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-24",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "str",
          "text_fa": "مراجع هنگام ناراحتی قادر به انجام وظایف نیست.",
          "ref": "DERS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-25",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "str",
          "text_fa": "مراجع از فشار مداوم و فرسودگی شغلی یا شخصی شکایت دارد.",
          "ref": "DASS-21",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-26",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "str",
          "text_fa": "تحریک‌پذیری و پاسخ‌دهی سریع به محرک‌های کم‌اهمیت در مراجع مشاهده می‌شود.",
          "ref": "DASS-21",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-27",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "str",
          "text_fa": "مراجع پس از استرس به‌سختی به تعادل هیجانی بازمی‌گردد.",
          "ref": "DASS-21",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-28",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "str",
          "text_fa": "مراجع از راهبردهای ناسازگارانه (مصرف مواد، پرخوری، انزوا) استفاده می‌کند.",
          "ref": "Coping",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-29",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "str",
          "text_fa": "نشخوار فکری مزمن در مراجع گزارش می‌شود.",
          "ref": "Rumination",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-30",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "str",
          "text_fa": "مراجع از راهبردهای سازگارانه برای مقابله با استرس برخوردار است.",
          "ref": "Adaptive Coping",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "تقریباً همیشه"
            }
          ]
        },
        {
          "id": "clin-2-31",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "soc",
          "text_fa": "روابط خانوادگی مراجع رضایت‌بخش و حمایتگر است.",
          "ref": "SAS-SR",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "clin-2-32",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "soc",
          "text_fa": "مراجع روابط دوستانه و اجتماعی پایدار دارد.",
          "ref": "SAS-SR",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "clin-2-33",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "soc",
          "text_fa": "عملکرد شغلی یا تحصیلی مراجع در حد مطلوب است.",
          "ref": "GAF",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "clin-2-34",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "soc",
          "text_fa": "مراجع در تعاملات اجتماعی توانمند است.",
          "ref": "LSAS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "clin-2-35",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "soc",
          "text_fa": "مراجع از شبکه حمایتی کافی برخوردار است.",
          "ref": "Social Support",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "clin-2-36",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "soc",
          "text_fa": "مهارت‌های ارتباطی و بیان خود در مراجع مناسب است.",
          "ref": "Communication",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "clin-2-37",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "soc",
          "text_fa": "مراجع تعارض‌های بین‌فردی را به شکل سازگارانه مدیریت می‌کند.",
          "ref": "SAS-SR",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "clin-2-38",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "soc",
          "text_fa": "مراجع در فعالیت‌های اجتماعی و تفریحی شرکت می‌کند.",
          "ref": "WHO-DAS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "clin-2-39",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "soc",
          "text_fa": "مراجع مسئولیت‌های روزانه (مالی، خانه، کار) را مدیریت می‌کند.",
          "ref": "GAF",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "clin-2-40",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "soc",
          "text_fa": "کارکرد کلی مراجع علی‌رغم مشکلات حفظ شده است.",
          "ref": "GAF",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "clin-2-41",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "slf",
          "text_fa": "مراجع از خودش ارزیابی کلی مثبتی دارد.",
          "ref": "Rosenberg",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "clin-2-42",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "slf",
          "text_fa": "مراجع احساس ارزشمندی و عزت‌نفس دارد.",
          "ref": "Rosenberg",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "clin-2-43",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "slf",
          "text_fa": "مراجع باور به خودکارآمدی دارد.",
          "ref": "Self-Efficacy",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "clin-2-44",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "slf",
          "text_fa": "زندگی مراجع هدفمند و معنادار است.",
          "ref": "Purpose in Life",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "clin-2-45",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "slf",
          "text_fa": "مراجع خود را به اندازه دیگران ارزشمند می‌داند.",
          "ref": "Rosenberg",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "clin-2-46",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "slf",
          "text_fa": "مراجع آگاهی مناسبی از خود و الگوهای رفتاری‌اش دارد.",
          "ref": "Self-Awareness",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "clin-2-47",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "slf",
          "text_fa": "مراجع از خودانتقادی مفرط پرهیز می‌کند و با خود مهربان است.",
          "ref": "Self-Compassion",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "clin-2-48",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "slf",
          "text_fa": "مراجع توانایی شناسایی، بیان و تنظیم احساساتش را دارد.",
          "ref": "EIS",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "clin-2-49",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "slf",
          "text_fa": "مراجع در برابر شکست‌ها و ناملایمات تاب‌آوری نشان می‌دهد.",
          "ref": "Resilience",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        },
        {
          "id": "clin-2-50",
          "form": "clin",
          "ageGroup": "2",
          "subscale": "slf",
          "text_fa": "مراجع دیدگاه امیدوارانه‌ای نسبت به آینده دارد.",
          "ref": "Optimism",
          "crisis": false,
          "options": [
            {
              "value": 0,
              "label": "کاملاً مخالفم"
            },
            {
              "value": 1,
              "label": "مخالفم"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "موافقم"
            },
            {
              "value": 4,
              "label": "کاملاً موافقم"
            }
          ]
        }
      ],
      "crisisRule": {
        "itemThreshold": 2,
        "depThreshold": 30,
        "message_fa": "هشدار بالینی: پاسخ‌ها نشانگر خطر بالقوه در حوزه افسردگی یا افکار آسیب به خود است. ارجاع فوری به متخصص بالینی و ارزیابی ایمنی ضروری است. اورژانس اجتماعی: ۱۲۳"
      },
      "recommendations": [
        {
          "subscale": "anx",
          "op": ">=",
          "threshold": 20,
          "color": "#6B3FA0",
          "items": [
            "آموزش تکنیک‌های آرام‌سازی (تنفس دیافراگمی، آرام‌سازی پیشرونده عضلانی، ذهن‌آگاهی) برای کاهش اضطراب.",
            "درمان شناختی-رفتاری (CBT) برای اضطراب، به‌ویژه ارزیابی مجدد شناختی و مواجهه تدریجی."
          ]
        },
        {
          "subscale": "dep",
          "op": ">=",
          "threshold": 19,
          "color": "#1A3A5C",
          "items": [
            "ارزیابی دقیق‌تر افسردگی توسط متخصص؛ بررسی نیاز به روان‌درمانی ساختاریافته و مشاوره روانپزشکی.",
            "فعال‌سازی رفتاری، برنامه‌ریزی فعالیت‌های لذت‌بخش و افزایش تعاملات اجتماعی."
          ]
        },
        {
          "subscale": "str",
          "op": ">=",
          "threshold": 20,
          "color": "#1A7A8A",
          "items": [
            "آموزش مهارت‌های تنظیم هیجانی (DBT/ACT) برای مدیریت بهتر استرس و واکنش‌های هیجانی.",
            "شناسایی و جایگزینی راهبردهای مقابله‌ای ناسازگار با روش‌های سازگارانه."
          ]
        },
        {
          "subscale": "soc",
          "op": "<=",
          "threshold": 22,
          "color": "#2E8B57",
          "items": [
            "آموزش مهارت‌های اجتماعی، تمرین ابراز وجود و بهبود مهارت‌های ارتباطی.",
            "شرکت در گروه‌های آموزشی یا حمایتی برای تقویت شبکه اجتماعی و کارکرد بین‌فردی."
          ]
        },
        {
          "subscale": "slf",
          "op": "<=",
          "threshold": 22,
          "color": "#B8740A",
          "items": [
            "مداخلات مبتنی بر خودشفقتی (Self-Compassion) و بازسازی شناختی برای ارتقای عزت‌نفس.",
            "تعیین اهداف کوچک و دست‌یافتنی برای تقویت خودکارآمدی و هویت مثبت."
          ]
        }
      ],
      "defaultRecommendations": [
        "وضعیت هیجانی-رفتاری در محدوده مطلوب است. ادامه سبک زندگی سالم، ورزش منظم و روابط اجتماعی حمایتگر توصیه می‌شود.",
        "ارزیابی پیگیری هر ۶ ماه یک‌بار برای پایش سلامت روان توصیه می‌شود."
      ]
    }
  },
  {
    "slug": "eleven-life-skills-assessment",
    "title_fa": "ارزیابی مهارت‌های یازده‌گانه کودکان و نوجوانان",
    "title_en": "Eleven Life Skills Assessment (Children & Teens)",
    "description_fa": "سنجش جامع ۱۱۰ سؤالی در ۱۱ مهارت کلیدی قرن ۲۱ (تفکر خلاق، محاسباتی، نقاد، کارآفرینی، جرأت‌مندی، ارتباط مؤثر، حل مسئله، سواد مالی، تاب‌آوری، سواد دیجیتال و مسئولیت‌پذیری).",
    "description_en": "110-item comprehensive assessment across 11 core life skills for children (6–12) and adolescents (11–18).",
    "instructions_fa": "رفتار سه ماه گذشته کودک یا نوجوان را بر اساس مقیاس ۱ (هرگز) تا ۵ (همیشه) ارزیابی کنید.",
    "instructions_en": "Rate behaviors over the past 3 months on a 1 (Never) to 5 (Always) scale.",
    "schema_json": {
      "slug": "eleven-life-skills-assessment",
      "category": "child_teen",
      "ageLabel_fa": "۶ تا ۱۸ سال",
      "ageLabel_en": "Ages 6–18",
      "durationMin": 18,
      "icon": "bi-star-fill",
      "accent": "#2B6CB0",
      "scoringMode": "sum_total",
      "pageSize": 10,
      "totalMax": 550,
      "totalLabel_fa": "نمره کل مهارت‌های یازده‌گانه",
      "totalLevels": [
        {
          "max": 275,
          "label": "نیازمند آموزش",
          "color": "#C62828"
        },
        {
          "max": 385,
          "label": "ضعیف",
          "color": "#E65100"
        },
        {
          "max": 495,
          "label": "متوسط",
          "color": "#B8740A"
        },
        {
          "max": 550,
          "label": "مطلوب",
          "color": "#2E7D32"
        }
      ],
      "forms": [
        {
          "key": "child_observer",
          "label": "کودکان ۶ تا ۱۲ سال (فرم والدین / معلم)",
          "label_en": "Children 6–12 (Parent/Teacher)"
        },
        {
          "key": "teen_self",
          "label": "نوجوانان ۱۱ تا ۱۸ سال (فرم خودگزارشی)",
          "label_en": "Teens 11–18 (Self-report)"
        }
      ],
      "ageGroups": [
        {
          "key": "default",
          "label": "مطابق فرم انتخابی",
          "label_en": "Per selected form"
        }
      ],
      "subscales": [
        {
          "key": "creative",
          "name": "تفکر خلاق",
          "short": "خلاق",
          "icon": "bi-lightbulb",
          "color": "#E91E63",
          "max": 50,
          "maxScore": 50,
          "direction": "direct",
          "levels": [
            {
              "max": 25,
              "key": "نیازمند آموزش",
              "label": "نیازمند آموزش",
              "color": "#C62828",
              "bg": "#FFEBEE",
              "text": "این مهارت نیازمند آموزش ساختاریافته و تمرین منظم است."
            },
            {
              "max": 35,
              "key": "ضعیف",
              "label": "ضعیف",
              "color": "#E65100",
              "bg": "#FBE9E7",
              "text": "سطح مهارت پایین‌تر از حد انتظار است و با تمرین هدفمند قابل ارتقاست."
            },
            {
              "max": 45,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#B8740A",
              "bg": "#FFFDE7",
              "text": "عملکرد در حد متوسط و رو به رشد قرار دارد."
            },
            {
              "max": 50,
              "key": "مطلوب",
              "label": "مطلوب",
              "color": "#2E7D32",
              "bg": "#E8F5E9",
              "text": "توانمندی مطلوب و قابل اتکا در این مهارت مشاهده می‌شود."
            }
          ]
        },
        {
          "key": "computational",
          "name": "تفکر محاسباتی",
          "short": "محاسبات",
          "icon": "bi-laptop",
          "color": "#9C27B0",
          "max": 50,
          "maxScore": 50,
          "direction": "direct",
          "levels": [
            {
              "max": 25,
              "key": "نیازمند آموزش",
              "label": "نیازمند آموزش",
              "color": "#C62828",
              "bg": "#FFEBEE",
              "text": "این مهارت نیازمند آموزش ساختاریافته و تمرین منظم است."
            },
            {
              "max": 35,
              "key": "ضعیف",
              "label": "ضعیف",
              "color": "#E65100",
              "bg": "#FBE9E7",
              "text": "سطح مهارت پایین‌تر از حد انتظار است و با تمرین هدفمند قابل ارتقاست."
            },
            {
              "max": 45,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#B8740A",
              "bg": "#FFFDE7",
              "text": "عملکرد در حد متوسط و رو به رشد قرار دارد."
            },
            {
              "max": 50,
              "key": "مطلوب",
              "label": "مطلوب",
              "color": "#2E7D32",
              "bg": "#E8F5E9",
              "text": "توانمندی مطلوب و قابل اتکا در این مهارت مشاهده می‌شود."
            }
          ]
        },
        {
          "key": "entrepreneurship",
          "name": "کارآفرینی",
          "short": "کارآفرین",
          "icon": "bi-rocket-takeoff",
          "color": "#3F51B5",
          "max": 50,
          "maxScore": 50,
          "direction": "direct",
          "levels": [
            {
              "max": 25,
              "key": "نیازمند آموزش",
              "label": "نیازمند آموزش",
              "color": "#C62828",
              "bg": "#FFEBEE",
              "text": "این مهارت نیازمند آموزش ساختاریافته و تمرین منظم است."
            },
            {
              "max": 35,
              "key": "ضعیف",
              "label": "ضعیف",
              "color": "#E65100",
              "bg": "#FBE9E7",
              "text": "سطح مهارت پایین‌تر از حد انتظار است و با تمرین هدفمند قابل ارتقاست."
            },
            {
              "max": 45,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#B8740A",
              "bg": "#FFFDE7",
              "text": "عملکرد در حد متوسط و رو به رشد قرار دارد."
            },
            {
              "max": 50,
              "key": "مطلوب",
              "label": "مطلوب",
              "color": "#2E7D32",
              "bg": "#E8F5E9",
              "text": "توانمندی مطلوب و قابل اتکا در این مهارت مشاهده می‌شود."
            }
          ]
        },
        {
          "key": "assertiveness",
          "name": "جرأت‌مندی",
          "short": "جرأت",
          "icon": "bi-shield-check",
          "color": "#2196F3",
          "max": 50,
          "maxScore": 50,
          "direction": "direct",
          "levels": [
            {
              "max": 25,
              "key": "نیازمند آموزش",
              "label": "نیازمند آموزش",
              "color": "#C62828",
              "bg": "#FFEBEE",
              "text": "این مهارت نیازمند آموزش ساختاریافته و تمرین منظم است."
            },
            {
              "max": 35,
              "key": "ضعیف",
              "label": "ضعیف",
              "color": "#E65100",
              "bg": "#FBE9E7",
              "text": "سطح مهارت پایین‌تر از حد انتظار است و با تمرین هدفمند قابل ارتقاست."
            },
            {
              "max": 45,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#B8740A",
              "bg": "#FFFDE7",
              "text": "عملکرد در حد متوسط و رو به رشد قرار دارد."
            },
            {
              "max": 50,
              "key": "مطلوب",
              "label": "مطلوب",
              "color": "#2E7D32",
              "bg": "#E8F5E9",
              "text": "توانمندی مطلوب و قابل اتکا در این مهارت مشاهده می‌شود."
            }
          ]
        },
        {
          "key": "communication",
          "name": "ارتباط مؤثر",
          "short": "ارتباط",
          "icon": "bi-chat-dots",
          "color": "#009688",
          "max": 50,
          "maxScore": 50,
          "direction": "direct",
          "levels": [
            {
              "max": 25,
              "key": "نیازمند آموزش",
              "label": "نیازمند آموزش",
              "color": "#C62828",
              "bg": "#FFEBEE",
              "text": "این مهارت نیازمند آموزش ساختاریافته و تمرین منظم است."
            },
            {
              "max": 35,
              "key": "ضعیف",
              "label": "ضعیف",
              "color": "#E65100",
              "bg": "#FBE9E7",
              "text": "سطح مهارت پایین‌تر از حد انتظار است و با تمرین هدفمند قابل ارتقاست."
            },
            {
              "max": 45,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#B8740A",
              "bg": "#FFFDE7",
              "text": "عملکرد در حد متوسط و رو به رشد قرار دارد."
            },
            {
              "max": 50,
              "key": "مطلوب",
              "label": "مطلوب",
              "color": "#2E7D32",
              "bg": "#E8F5E9",
              "text": "توانمندی مطلوب و قابل اتکا در این مهارت مشاهده می‌شود."
            }
          ]
        },
        {
          "key": "critical",
          "name": "تفکر نقاد",
          "short": "نقاد",
          "icon": "bi-search",
          "color": "#4CAF50",
          "max": 50,
          "maxScore": 50,
          "direction": "direct",
          "levels": [
            {
              "max": 25,
              "key": "نیازمند آموزش",
              "label": "نیازمند آموزش",
              "color": "#C62828",
              "bg": "#FFEBEE",
              "text": "این مهارت نیازمند آموزش ساختاریافته و تمرین منظم است."
            },
            {
              "max": 35,
              "key": "ضعیف",
              "label": "ضعیف",
              "color": "#E65100",
              "bg": "#FBE9E7",
              "text": "سطح مهارت پایین‌تر از حد انتظار است و با تمرین هدفمند قابل ارتقاست."
            },
            {
              "max": 45,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#B8740A",
              "bg": "#FFFDE7",
              "text": "عملکرد در حد متوسط و رو به رشد قرار دارد."
            },
            {
              "max": 50,
              "key": "مطلوب",
              "label": "مطلوب",
              "color": "#2E7D32",
              "bg": "#E8F5E9",
              "text": "توانمندی مطلوب و قابل اتکا در این مهارت مشاهده می‌شود."
            }
          ]
        },
        {
          "key": "problem_solving",
          "name": "حل مسئله",
          "short": "حل مسئله",
          "icon": "bi-puzzle",
          "color": "#FF9800",
          "max": 50,
          "maxScore": 50,
          "direction": "direct",
          "levels": [
            {
              "max": 25,
              "key": "نیازمند آموزش",
              "label": "نیازمند آموزش",
              "color": "#C62828",
              "bg": "#FFEBEE",
              "text": "این مهارت نیازمند آموزش ساختاریافته و تمرین منظم است."
            },
            {
              "max": 35,
              "key": "ضعیف",
              "label": "ضعیف",
              "color": "#E65100",
              "bg": "#FBE9E7",
              "text": "سطح مهارت پایین‌تر از حد انتظار است و با تمرین هدفمند قابل ارتقاست."
            },
            {
              "max": 45,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#B8740A",
              "bg": "#FFFDE7",
              "text": "عملکرد در حد متوسط و رو به رشد قرار دارد."
            },
            {
              "max": 50,
              "key": "مطلوب",
              "label": "مطلوب",
              "color": "#2E7D32",
              "bg": "#E8F5E9",
              "text": "توانمندی مطلوب و قابل اتکا در این مهارت مشاهده می‌شود."
            }
          ]
        },
        {
          "key": "financial",
          "name": "سواد مالی",
          "short": "مالی",
          "icon": "bi-cash-coin",
          "color": "#795548",
          "max": 50,
          "maxScore": 50,
          "direction": "direct",
          "levels": [
            {
              "max": 25,
              "key": "نیازمند آموزش",
              "label": "نیازمند آموزش",
              "color": "#C62828",
              "bg": "#FFEBEE",
              "text": "این مهارت نیازمند آموزش ساختاریافته و تمرین منظم است."
            },
            {
              "max": 35,
              "key": "ضعیف",
              "label": "ضعیف",
              "color": "#E65100",
              "bg": "#FBE9E7",
              "text": "سطح مهارت پایین‌تر از حد انتظار است و با تمرین هدفمند قابل ارتقاست."
            },
            {
              "max": 45,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#B8740A",
              "bg": "#FFFDE7",
              "text": "عملکرد در حد متوسط و رو به رشد قرار دارد."
            },
            {
              "max": 50,
              "key": "مطلوب",
              "label": "مطلوب",
              "color": "#2E7D32",
              "bg": "#E8F5E9",
              "text": "توانمندی مطلوب و قابل اتکا در این مهارت مشاهده می‌شود."
            }
          ]
        },
        {
          "key": "resilience",
          "name": "تاب‌آوری",
          "short": "تاب‌آوری",
          "icon": "bi-flower1",
          "color": "#607D8B",
          "max": 50,
          "maxScore": 50,
          "direction": "direct",
          "levels": [
            {
              "max": 25,
              "key": "نیازمند آموزش",
              "label": "نیازمند آموزش",
              "color": "#C62828",
              "bg": "#FFEBEE",
              "text": "این مهارت نیازمند آموزش ساختاریافته و تمرین منظم است."
            },
            {
              "max": 35,
              "key": "ضعیف",
              "label": "ضعیف",
              "color": "#E65100",
              "bg": "#FBE9E7",
              "text": "سطح مهارت پایین‌تر از حد انتظار است و با تمرین هدفمند قابل ارتقاست."
            },
            {
              "max": 45,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#B8740A",
              "bg": "#FFFDE7",
              "text": "عملکرد در حد متوسط و رو به رشد قرار دارد."
            },
            {
              "max": 50,
              "key": "مطلوب",
              "label": "مطلوب",
              "color": "#2E7D32",
              "bg": "#E8F5E9",
              "text": "توانمندی مطلوب و قابل اتکا در این مهارت مشاهده می‌شود."
            }
          ]
        },
        {
          "key": "digital",
          "name": "سواد دیجیتال",
          "short": "دیجیتال",
          "icon": "bi-phone",
          "color": "#F44336",
          "max": 50,
          "maxScore": 50,
          "direction": "direct",
          "levels": [
            {
              "max": 25,
              "key": "نیازمند آموزش",
              "label": "نیازمند آموزش",
              "color": "#C62828",
              "bg": "#FFEBEE",
              "text": "این مهارت نیازمند آموزش ساختاریافته و تمرین منظم است."
            },
            {
              "max": 35,
              "key": "ضعیف",
              "label": "ضعیف",
              "color": "#E65100",
              "bg": "#FBE9E7",
              "text": "سطح مهارت پایین‌تر از حد انتظار است و با تمرین هدفمند قابل ارتقاست."
            },
            {
              "max": 45,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#B8740A",
              "bg": "#FFFDE7",
              "text": "عملکرد در حد متوسط و رو به رشد قرار دارد."
            },
            {
              "max": 50,
              "key": "مطلوب",
              "label": "مطلوب",
              "color": "#2E7D32",
              "bg": "#E8F5E9",
              "text": "توانمندی مطلوب و قابل اتکا در این مهارت مشاهده می‌شود."
            }
          ]
        },
        {
          "key": "responsibility",
          "name": "مسئولیت‌پذیری",
          "short": "مسئولیت",
          "icon": "bi-star-fill",
          "color": "#00BCD4",
          "max": 50,
          "maxScore": 50,
          "direction": "direct",
          "levels": [
            {
              "max": 25,
              "key": "نیازمند آموزش",
              "label": "نیازمند آموزش",
              "color": "#C62828",
              "bg": "#FFEBEE",
              "text": "این مهارت نیازمند آموزش ساختاریافته و تمرین منظم است."
            },
            {
              "max": 35,
              "key": "ضعیف",
              "label": "ضعیف",
              "color": "#E65100",
              "bg": "#FBE9E7",
              "text": "سطح مهارت پایین‌تر از حد انتظار است و با تمرین هدفمند قابل ارتقاست."
            },
            {
              "max": 45,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#B8740A",
              "bg": "#FFFDE7",
              "text": "عملکرد در حد متوسط و رو به رشد قرار دارد."
            },
            {
              "max": 50,
              "key": "مطلوب",
              "label": "مطلوب",
              "color": "#2E7D32",
              "bg": "#E8F5E9",
              "text": "توانمندی مطلوب و قابل اتکا در این مهارت مشاهده می‌شود."
            }
          ]
        }
      ],
      "questions": [
        {
          "id": "child-1",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "creative",
          "text_fa": "برای انجام کارها ایده‌های جدید ارائه می‌دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-2",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "creative",
          "text_fa": "برای یک مسئله چند راه‌حل مختلف پیشنهاد می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-3",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "creative",
          "text_fa": "از وسایل معمولی به روش‌های جدید استفاده می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-4",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "creative",
          "text_fa": "از امتحان کردن روش‌های تازه استقبال می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-5",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "creative",
          "text_fa": "اگر راهی نتیجه ندهد، روش دیگری را امتحان می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-6",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "creative",
          "text_fa": "ایده‌های مختلف را با هم ترکیب می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-7",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "creative",
          "text_fa": "در بازی یا نقاشی از تخیل خود استفاده می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-8",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "creative",
          "text_fa": "سؤال‌های متفاوت و خلاقانه می‌پرسد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-9",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "creative",
          "text_fa": "راه‌های متفاوتی نسبت به همسالان پیشنهاد می‌دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-10",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "creative",
          "text_fa": "فعالیت‌ها را با ابتکار شخصی انجام می‌دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-11",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "computational",
          "text_fa": "مراحل انجام یک کار را به ترتیب بیان می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-12",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "computational",
          "text_fa": "دستورهای چندمرحله‌ای را درست اجرا می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-13",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "computational",
          "text_fa": "الگوهای ساده را تشخیص می‌دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-14",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "computational",
          "text_fa": "مسائل پیچیده را به بخش‌های کوچک‌تر تقسیم می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-15",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "computational",
          "text_fa": "قبل از انجام کار، نتیجه آن را پیش‌بینی می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-16",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "computational",
          "text_fa": "اشتباه خود را پیدا کرده و اصلاح می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-17",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "computational",
          "text_fa": "رابطه علت و معلول را توضیح می‌دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-18",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "computational",
          "text_fa": "برای انجام کارها برنامه مرحله‌ای طراحی می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-19",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "computational",
          "text_fa": "الگوهای تکرارشونده را تشخیص می‌دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-20",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "computational",
          "text_fa": "هنگام بروز خطا، تلاش خود را ادامه می‌دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-21",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "entrepreneurship",
          "text_fa": "فرصت‌های جدید را در اطراف خود تشخیص می‌دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-22",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "entrepreneurship",
          "text_fa": "برای ساخت یا فروش یک محصول ایده ارائه می‌دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-23",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "entrepreneurship",
          "text_fa": "مسئولیت کارهای خود را می‌پذیرد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-24",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "entrepreneurship",
          "text_fa": "در انجام کارهای گروهی مشارکت می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-25",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "entrepreneurship",
          "text_fa": "از وسایل و منابع به‌درستی استفاده می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-26",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "entrepreneurship",
          "text_fa": "برای انجام کارهای جدید شجاعت نشان می‌دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-27",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "entrepreneurship",
          "text_fa": "تلاش می‌کند کار خود را بهتر از قبل انجام دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-28",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "entrepreneurship",
          "text_fa": "برای انجام فعالیت‌ها تصمیم می‌گیرد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-29",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "entrepreneurship",
          "text_fa": "ایده‌های خود را تا پایان دنبال می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-30",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "entrepreneurship",
          "text_fa": "با اعتمادبه‌نفس ایده‌های خود را بیان می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-31",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "assertiveness",
          "text_fa": "خواسته‌های خود را با احترام بیان می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-32",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "assertiveness",
          "text_fa": "در موقعیت‌های نامناسب «نه» می‌گوید.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-33",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "assertiveness",
          "text_fa": "احساسات خود را بدون پرخاشگری بیان می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-34",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "assertiveness",
          "text_fa": "هنگام نیاز از دیگران کمک می‌خواهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-35",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "assertiveness",
          "text_fa": "از حقوق خود به شیوه‌ای محترمانه دفاع می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-36",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "assertiveness",
          "text_fa": "هنگام صحبت تماس چشمی مناسبی برقرار می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-37",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "assertiveness",
          "text_fa": "گفت‌وگو را با دیگران آغاز می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-38",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "assertiveness",
          "text_fa": "نظر مخالف خود را محترمانه بیان می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-39",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "assertiveness",
          "text_fa": "انتقاد دیگران را آرام می‌پذیرد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-40",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "assertiveness",
          "text_fa": "در جمع نظر خود را بیان می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-41",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "communication",
          "text_fa": "هنگام صحبت دیگران با دقت گوش می‌دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-42",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "communication",
          "text_fa": "نوبت صحبت دیگران را رعایت می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-43",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "communication",
          "text_fa": "از کلمات مؤدبانه استفاده می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-44",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "communication",
          "text_fa": "منظور خود را واضح بیان می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-45",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "communication",
          "text_fa": "احساسات دیگران را درک می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-46",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "communication",
          "text_fa": "با دیگران همکاری می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-47",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "communication",
          "text_fa": "سؤال‌های مناسب می‌پرسد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-48",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "communication",
          "text_fa": "هنگام صحبت به مخاطب نگاه می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-49",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "communication",
          "text_fa": "از زبان بدن مناسب استفاده می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-50",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "communication",
          "text_fa": "اختلاف‌ها را با گفت‌وگو حل می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-51",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "critical",
          "text_fa": "درباره موضوعات مختلف دلیل می‌خواهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-52",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "critical",
          "text_fa": "قبل از باور کردن یک مطلب، درباره آن فکر می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-53",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "critical",
          "text_fa": "پاسخ‌های مختلف را با هم مقایسه می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-54",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "critical",
          "text_fa": "اطلاعات درست و نادرست را از هم تشخیص می‌دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-55",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "critical",
          "text_fa": "پیامد تصمیم‌های خود را در نظر می‌گیرد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-56",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "critical",
          "text_fa": "برای نظر خود دلیل می‌آورد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-57",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "critical",
          "text_fa": "تبلیغات را بدون فکر قبول نمی‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-58",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "critical",
          "text_fa": "درباره منبع اطلاعات سؤال می‌پرسد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-59",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "critical",
          "text_fa": "اگر اطلاعات جدیدی به دست آورد، نظر خود را اصلاح می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-60",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "critical",
          "text_fa": "بر اساس شواهد نتیجه‌گیری می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-61",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "problem_solving",
          "text_fa": "وجود مشکل را تشخیص می‌دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-62",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "problem_solving",
          "text_fa": "مشکل را به‌طور واضح بیان می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-63",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "problem_solving",
          "text_fa": "برای حل مشکل چند راه‌حل پیشنهاد می‌دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-64",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "problem_solving",
          "text_fa": "نتیجه هر راه‌حل را پیش‌بینی می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-65",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "problem_solving",
          "text_fa": "بهترین راه‌حل را انتخاب می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-66",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "problem_solving",
          "text_fa": "راه‌حل انتخاب‌شده را اجرا می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-67",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "problem_solving",
          "text_fa": "نتیجه کار خود را بررسی می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-68",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "problem_solving",
          "text_fa": "در صورت موفق نبودن، روش خود را تغییر می‌دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-69",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "problem_solving",
          "text_fa": "هنگام نیاز از دیگران کمک می‌خواهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-70",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "problem_solving",
          "text_fa": "هنگام روبه‌رو شدن با مشکل آرامش خود را حفظ می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-71",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "financial",
          "text_fa": "تفاوت نیاز و خواسته را تشخیص می‌دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-72",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "financial",
          "text_fa": "از پول خود به‌درستی نگهداری می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-73",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "financial",
          "text_fa": "بخشی از پول خود را پس‌انداز می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-74",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "financial",
          "text_fa": "قبل از خرید برنامه‌ریزی می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-75",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "financial",
          "text_fa": "قیمت کالاها را با هم مقایسه می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-76",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "financial",
          "text_fa": "ارزش پول را درک می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-77",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "financial",
          "text_fa": "برای خرید عجله نمی‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-78",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "financial",
          "text_fa": "از خریدهای غیرضروری پرهیز می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-79",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "financial",
          "text_fa": "در هزینه‌های ساده مسئولانه رفتار می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-80",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "financial",
          "text_fa": "از وسایل خود به‌خوبی مراقبت می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-81",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "resilience",
          "text_fa": "پس از شکست دوباره تلاش می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-82",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "resilience",
          "text_fa": "هنگام ناراحتی احساسات خود را کنترل می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-83",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "resilience",
          "text_fa": "در شرایط سخت از دیگران کمک می‌خواهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-84",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "resilience",
          "text_fa": "به موفق شدن خود امیدوار است.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-85",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "resilience",
          "text_fa": "با تغییر شرایط سازگار می‌شود.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-86",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "resilience",
          "text_fa": "می‌تواند برای رسیدن به خواسته‌هایش صبر کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-87",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "resilience",
          "text_fa": "در موقعیت‌های استرس‌زا آرام می‌ماند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-88",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "resilience",
          "text_fa": "برای رسیدن به هدف خود تلاش را ادامه می‌دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-89",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "resilience",
          "text_fa": "از اشتباهات خود درس می‌گیرد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-90",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "resilience",
          "text_fa": "پس از تجربه‌های ناخوشایند سریع‌تر به فعالیت عادی برمی‌گردد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-91",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "digital",
          "text_fa": "زمان استفاده از گوشی یا تبلت را رعایت می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-92",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "digital",
          "text_fa": "بدون مقاومت زیاد دستگاه را کنار می‌گذارد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-93",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "digital",
          "text_fa": "محتوای مناسب سن خود را انتخاب می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-94",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "digital",
          "text_fa": "هنگام استفاده وضعیت بدنی مناسبی دارد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-95",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "digital",
          "text_fa": "هنگام غذا از صفحه نمایش استفاده نمی‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-96",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "digital",
          "text_fa": "قبل از خواب از صفحه نمایش استفاده نمی‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-97",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "digital",
          "text_fa": "بین بازی دیجیتال و بازی‌های واقعی تعادل برقرار می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-98",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "digital",
          "text_fa": "قبل از نصب برنامه از والدین اجازه می‌گیرد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-99",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "digital",
          "text_fa": "قوانین خانواده درباره استفاده از صفحه نمایش را رعایت می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-100",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "digital",
          "text_fa": "اگر در فضای مجازی با موضوع نگران‌کننده‌ای روبه‌رو شود آن را به یک بزرگسال اطلاع می‌دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-101",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "responsibility",
          "text_fa": "وسایل شخصی خود را پس از استفاده در جای مناسب قرار می‌دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-102",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "responsibility",
          "text_fa": "تکالیف مدرسه یا وظایف تعیین‌شده را در زمان مناسب انجام می‌دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-103",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "responsibility",
          "text_fa": "اگر اشتباهی مرتکب شود، مسئولیت آن را می‌پذیرد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-104",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "responsibility",
          "text_fa": "برای انجام کارهای شخصی خود، بدون یادآوری مکرر اقدام می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-105",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "responsibility",
          "text_fa": "از وسایل مدرسه، خانه و محیط اطراف به‌خوبی مراقبت می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-106",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "responsibility",
          "text_fa": "وقتی کاری را به عهده می‌گیرد، آن را تا پایان انجام می‌دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-107",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "responsibility",
          "text_fa": "در انجام کارهای گروهی، سهم و وظیفه خود را به‌درستی انجام می‌دهد.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-108",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "responsibility",
          "text_fa": "قوانین خانه، مدرسه یا کلاس را رعایت می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-109",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "responsibility",
          "text_fa": "اگر وسیله‌ای را خراب کند یا گم کند، برای جبران یا حل مشکل تلاش می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-110",
          "form": "child_observer",
          "ageGroup": "default",
          "subscale": "responsibility",
          "text_fa": "قبل از انجام یک کار، به پیامدهای آن برای خود و دیگران فکر می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-1",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "responsibility",
          "text_fa": "وظایف محول‌شده را در زمان مقرر انجام می‌دهم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-2",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "responsibility",
          "text_fa": "اگر اشتباه کنم، مسئولیت آن را می‌پذیرم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-3",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "responsibility",
          "text_fa": "برای انجام کارها به یادآوری مداوم نیاز ندارم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-4",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "responsibility",
          "text_fa": "به وسایل شخصی و عمومی به‌خوبی رسیدگی می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-5",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "responsibility",
          "text_fa": "تعهدات خود را تا پایان دنبال می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-6",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "responsibility",
          "text_fa": "قوانین مدرسه و خانواده را رعایت می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-7",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "responsibility",
          "text_fa": "در کارهای گروهی سهم خود را انجام می‌دهم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-8",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "responsibility",
          "text_fa": "برای جبران اشتباهاتم تلاش می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-9",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "responsibility",
          "text_fa": "قبل از تصمیم‌گیری به پیامدهای آن فکر می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-10",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "responsibility",
          "text_fa": "در انجام مسئولیت‌ها قابل اعتماد هستم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-11",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "communication",
          "text_fa": "با دقت به صحبت دیگران گوش می‌دهم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-12",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "communication",
          "text_fa": "نظر خود را واضح بیان می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-13",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "communication",
          "text_fa": "به دیگران اجازه می‌دهم صحبتشان را کامل کنند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-14",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "communication",
          "text_fa": "در گفتگو از واژه‌های محترمانه استفاده می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-15",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "communication",
          "text_fa": "احساسات دیگران را درک می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-16",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "communication",
          "text_fa": "در فعالیت‌های گروهی همکاری می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-17",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "communication",
          "text_fa": "در صورت ابهام سؤال مناسب می‌پرسم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-18",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "communication",
          "text_fa": "در گفتگو تماس چشمی مناسبی برقرار می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-19",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "communication",
          "text_fa": "اختلاف‌ها را با گفتگو حل می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-20",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "communication",
          "text_fa": "بازخورد دیگران را با احترام می‌پذیرم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-21",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "assertiveness",
          "text_fa": "خواسته‌های خود را محترمانه بیان می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-22",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "assertiveness",
          "text_fa": "در برابر درخواست‌های نامناسب «نه» می‌گویم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-23",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "assertiveness",
          "text_fa": "احساسات خود را بدون پرخاشگری بیان می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-24",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "assertiveness",
          "text_fa": "در صورت نیاز درخواست کمک می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-25",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "assertiveness",
          "text_fa": "از حقوق خود با احترام دفاع می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-26",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "assertiveness",
          "text_fa": "نظر مخالف خود را بیان می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-27",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "assertiveness",
          "text_fa": "در جمع پرسش می‌پرسم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-28",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "assertiveness",
          "text_fa": "انتقاد سازنده را می‌پذیرم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-29",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "assertiveness",
          "text_fa": "بدون ترس از قضاوت، ایده‌هایم را مطرح می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-30",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "assertiveness",
          "text_fa": "در موقعیت‌های دشوار آرام و قاطع صحبت می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-31",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "problem_solving",
          "text_fa": "مشکل را به‌درستی شناسایی می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-32",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "problem_solving",
          "text_fa": "قبل از تصمیم‌گیری چند راه‌حل پیدا می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-33",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "problem_solving",
          "text_fa": "مزایا و معایب هر راه‌حل را بررسی می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-34",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "problem_solving",
          "text_fa": "بهترین راه‌حل را انتخاب می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-35",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "problem_solving",
          "text_fa": "راه‌حل انتخابی را اجرا می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-36",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "problem_solving",
          "text_fa": "نتیجه کار را ارزیابی می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-37",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "problem_solving",
          "text_fa": "در صورت نیاز روش خود را تغییر می‌دهم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-38",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "problem_solving",
          "text_fa": "هنگام بروز مشکل آرامش خود را حفظ می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-39",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "problem_solving",
          "text_fa": "در صورت نیاز از دیگران کمک می‌گیرم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-40",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "problem_solving",
          "text_fa": "از تجربه‌های گذشته برای حل مسائل جدید استفاده می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-41",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "critical",
          "text_fa": "قبل از پذیرش اطلاعات، درباره آنها فکر می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-42",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "critical",
          "text_fa": "برای ادعاها دلیل و مدرک می‌خواهم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-43",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "critical",
          "text_fa": "اطلاعات را از منابع مختلف مقایسه می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-44",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "critical",
          "text_fa": "واقعیت را از نظر شخصی تشخیص می‌دهم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-45",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "critical",
          "text_fa": "تبلیغات را بدون بررسی قبول نمی‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-46",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "critical",
          "text_fa": "برای نظر خود دلیل منطقی ارائه می‌دهم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-47",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "critical",
          "text_fa": "اگر اطلاعات جدیدی دریافت کنم، نظرم را اصلاح می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-48",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "critical",
          "text_fa": "به پیامدهای تصمیم‌ها فکر می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-49",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "critical",
          "text_fa": "سؤال‌های تحلیلی می‌پرسم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-50",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "critical",
          "text_fa": "نتیجه‌گیری خود را بر اساس شواهد انجام می‌دهم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-51",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "creative",
          "text_fa": "برای حل یک مسئله، بیش از یک راه‌حل پیشنهاد می‌دهم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-52",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "creative",
          "text_fa": "ایده‌های جدیدی برای انجام بهتر کارها ارائه می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-53",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "creative",
          "text_fa": "از تجربه‌های قبلی برای خلق ایده‌های جدید استفاده می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-54",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "creative",
          "text_fa": "از امتحان کردن روش‌های متفاوت استقبال می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-55",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "creative",
          "text_fa": "هنگام روبه‌رو شدن با مشکلات، ذهنم به راه‌حل‌های جدید فکر می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-56",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "creative",
          "text_fa": "ایده‌های مختلف را با هم ترکیب می‌کنم تا به نتیجه بهتری برسم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-57",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "creative",
          "text_fa": "از اشتباهات خود برای خلق راه‌حل‌های جدید استفاده می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-58",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "creative",
          "text_fa": "درباره موضوعات مختلف سؤال‌های خلاقانه مطرح می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-59",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "creative",
          "text_fa": "در فعالیت‌های هنری، علمی یا اجتماعی، ایده‌های نو ارائه می‌دهم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-60",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "creative",
          "text_fa": "هنگام انجام پروژه‌ها از ابتکار عمل استفاده می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-61",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "resilience",
          "text_fa": "بعد از شکست دوباره تلاش می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-62",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "resilience",
          "text_fa": "هنگام روبه‌رو شدن با مشکلات، امید خود را از دست نمی‌دهم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-63",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "resilience",
          "text_fa": "در شرایط سخت احساسات خود را کنترل می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-64",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "resilience",
          "text_fa": "از اشتباهات خود درس می‌گیرم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-65",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "resilience",
          "text_fa": "در شرایط جدید به‌خوبی خود را سازگار می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-66",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "resilience",
          "text_fa": "هنگام استرس، راهی سالم برای آرام شدن پیدا می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-67",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "resilience",
          "text_fa": "برای رسیدن به اهدافم پشتکار دارم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-68",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "resilience",
          "text_fa": "در صورت نیاز از دیگران کمک می‌خواهم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-69",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "resilience",
          "text_fa": "پس از تجربه‌های ناخوشایند، فعالیت‌های عادی خود را ادامه می‌دهم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-70",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "resilience",
          "text_fa": "به توانایی خود برای غلبه بر مشکلات اعتماد دارم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-71",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "financial",
          "text_fa": "قبل از خرج کردن پول، درباره آن فکر می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-72",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "financial",
          "text_fa": "تفاوت بین نیاز و خواسته را تشخیص می‌دهم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-73",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "financial",
          "text_fa": "بخشی از پول خود را پس‌انداز می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-74",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "financial",
          "text_fa": "قبل از خرید، قیمت کالاها را مقایسه می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-75",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "financial",
          "text_fa": "برای هزینه‌های خود برنامه‌ریزی دارم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-76",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "financial",
          "text_fa": "از خریدهای هیجانی خودداری می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-77",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "financial",
          "text_fa": "ارزش پول و زحمتی را که برای به دست آوردن آن لازم است، درک می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-78",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "financial",
          "text_fa": "برای رسیدن به اهداف مالی، صبر و برنامه‌ریزی دارم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-79",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "financial",
          "text_fa": "هنگام خرید، کیفیت و قیمت را با هم در نظر می‌گیرم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-80",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "financial",
          "text_fa": "از منابع و وسایل خود به‌درستی مراقبت می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-81",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "digital",
          "text_fa": "برای استفاده از تلفن همراه یا رایانه، زمان مشخصی دارم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-82",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "digital",
          "text_fa": "می‌توانم پس از پایان زمان تعیین‌شده، استفاده از صفحه نمایش را متوقف کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-83",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "digital",
          "text_fa": "قبل از خواب، استفاده از تلفن همراه یا تبلت را محدود می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-84",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "digital",
          "text_fa": "هنگام غذا خوردن از تلفن همراه استفاده نمی‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-85",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "digital",
          "text_fa": "بیشتر از محتوای آموزشی و مفید استفاده می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-86",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "digital",
          "text_fa": "در فضای مجازی از اطلاعات شخصی خود محافظت می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-87",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "digital",
          "text_fa": "هنگام استفاده از صفحه نمایش، به وضعیت صحیح بدن و سلامت چشم‌ها توجه می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-88",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "digital",
          "text_fa": "بین فعالیت‌های دیجیتال و فعالیت‌های حضوری تعادل برقرار می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-89",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "digital",
          "text_fa": "در صورت مشاهده محتوای نامناسب، آن را به یک فرد قابل اعتماد اطلاع می‌دهم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-90",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "digital",
          "text_fa": "اجازه نمی‌دهم استفاده از فضای مجازی به درس، خواب یا روابط خانوادگی من آسیب بزند.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-91",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "entrepreneurship",
          "text_fa": "فرصت‌های جدید را در اطراف خود تشخیص می‌دهم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-92",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "entrepreneurship",
          "text_fa": "برای حل مشکلات، ایده‌های کاربردی ارائه می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-93",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "entrepreneurship",
          "text_fa": "برای رسیدن به اهداف خود برنامه‌ریزی می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-94",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "entrepreneurship",
          "text_fa": "مسئولیت اجرای ایده‌های خود را می‌پذیرم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-95",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "entrepreneurship",
          "text_fa": "از انجام کارهای جدید استقبال می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-96",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "entrepreneurship",
          "text_fa": "در فعالیت‌های گروهی نقش فعالی بر عهده می‌گیرم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-97",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "entrepreneurship",
          "text_fa": "برای بهبود ایده‌های خود از نظر دیگران استفاده می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-98",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "entrepreneurship",
          "text_fa": "در صورت شکست، برای اجرای دوباره ایده خود تلاش می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-99",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "entrepreneurship",
          "text_fa": "منابع و امکانات موجود را به‌خوبی مدیریت می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-100",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "entrepreneurship",
          "text_fa": "ایده‌های خود را با اعتمادبه‌نفس به دیگران ارائه می‌دهم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-101",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "computational",
          "text_fa": "قبل از انجام یک کار، مراحل آن را به ترتیب مشخص می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-102",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "computational",
          "text_fa": "مسائل پیچیده را به بخش‌های کوچک‌تر تقسیم می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-103",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "computational",
          "text_fa": "هنگام حل مسائل، الگوها و شباهت‌ها را تشخیص می‌دهم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-104",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "computational",
          "text_fa": "برای حل یک مسئله، از روش‌های منطقی استفاده می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-105",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "computational",
          "text_fa": "قبل از اجرای یک راه‌حل، نتیجه آن را پیش‌بینی می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-106",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "computational",
          "text_fa": "اگر در انجام یک برنامه یا فعالیت اشتباهی رخ دهد، علت آن را جستجو می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-107",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "computational",
          "text_fa": "پس از پیدا کردن خطا، برای اصلاح آن تلاش می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-108",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "computational",
          "text_fa": "می‌توانم برای انجام یک فعالیت، دستورالعمل مرحله‌به‌مرحله طراحی کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-109",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "computational",
          "text_fa": "هنگام حل مسائل، راه‌حل‌های مختلف را با هم مقایسه می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "teen-110",
          "form": "teen_self",
          "ageGroup": "default",
          "subscale": "computational",
          "text_fa": "از ابزارهای دیجیتال و برنامه‌های رایانه‌ای برای حل مسائل و یادگیری استفاده می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "هرگز"
            },
            {
              "value": 2,
              "label": "به‌ندرت"
            },
            {
              "value": 3,
              "label": "گاهی"
            },
            {
              "value": 4,
              "label": "اغلب"
            },
            {
              "value": 5,
              "label": "همیشه"
            }
          ]
        }
      ],
      "recommendations": [
        {
          "subscale": "creative",
          "op": "<=",
          "threshold": 35,
          "color": "#E91E63",
          "items": [
            "تقویت هدفمند مهارت «تفکر خلاق» از طریق تمرین‌های عملی هفتگی و کارگاه‌های مهارتی متناسب با سن."
          ]
        },
        {
          "subscale": "computational",
          "op": "<=",
          "threshold": 35,
          "color": "#9C27B0",
          "items": [
            "تقویت هدفمند مهارت «تفکر محاسباتی» از طریق تمرین‌های عملی هفتگی و کارگاه‌های مهارتی متناسب با سن."
          ]
        },
        {
          "subscale": "entrepreneurship",
          "op": "<=",
          "threshold": 35,
          "color": "#3F51B5",
          "items": [
            "تقویت هدفمند مهارت «کارآفرینی» از طریق تمرین‌های عملی هفتگی و کارگاه‌های مهارتی متناسب با سن."
          ]
        },
        {
          "subscale": "assertiveness",
          "op": "<=",
          "threshold": 35,
          "color": "#2196F3",
          "items": [
            "تقویت هدفمند مهارت «جرأت‌مندی» از طریق تمرین‌های عملی هفتگی و کارگاه‌های مهارتی متناسب با سن."
          ]
        },
        {
          "subscale": "communication",
          "op": "<=",
          "threshold": 35,
          "color": "#009688",
          "items": [
            "تقویت هدفمند مهارت «ارتباط مؤثر» از طریق تمرین‌های عملی هفتگی و کارگاه‌های مهارتی متناسب با سن."
          ]
        },
        {
          "subscale": "critical",
          "op": "<=",
          "threshold": 35,
          "color": "#4CAF50",
          "items": [
            "تقویت هدفمند مهارت «تفکر نقاد» از طریق تمرین‌های عملی هفتگی و کارگاه‌های مهارتی متناسب با سن."
          ]
        },
        {
          "subscale": "problem_solving",
          "op": "<=",
          "threshold": 35,
          "color": "#FF9800",
          "items": [
            "تقویت هدفمند مهارت «حل مسئله» از طریق تمرین‌های عملی هفتگی و کارگاه‌های مهارتی متناسب با سن."
          ]
        },
        {
          "subscale": "financial",
          "op": "<=",
          "threshold": 35,
          "color": "#795548",
          "items": [
            "تقویت هدفمند مهارت «سواد مالی» از طریق تمرین‌های عملی هفتگی و کارگاه‌های مهارتی متناسب با سن."
          ]
        },
        {
          "subscale": "resilience",
          "op": "<=",
          "threshold": 35,
          "color": "#607D8B",
          "items": [
            "تقویت هدفمند مهارت «تاب‌آوری» از طریق تمرین‌های عملی هفتگی و کارگاه‌های مهارتی متناسب با سن."
          ]
        },
        {
          "subscale": "digital",
          "op": "<=",
          "threshold": 35,
          "color": "#F44336",
          "items": [
            "تقویت هدفمند مهارت «سواد دیجیتال» از طریق تمرین‌های عملی هفتگی و کارگاه‌های مهارتی متناسب با سن."
          ]
        },
        {
          "subscale": "responsibility",
          "op": "<=",
          "threshold": 35,
          "color": "#00BCD4",
          "items": [
            "تقویت هدفمند مهارت «مسئولیت‌پذیری» از طریق تمرین‌های عملی هفتگی و کارگاه‌های مهارتی متناسب با سن."
          ]
        }
      ],
      "defaultRecommendations": [
        "پروفایل مهارت‌های یازده‌گانه در سطح مطلوبی قرار دارد. تداوم فعالیت‌های گروهی و پروژه‌محور توصیه می‌شود."
      ]
    }
  },
  {
    "slug": "supiq-screen-addiction",
    "title_fa": "غربالگری وابستگی به صفحه‌نمایش و موبایل (SUPIQ)",
    "title_en": "Screen & Smartphone Dependency Screening (SUPIQ)",
    "description_fa": "ارزیابی ۲۸ سؤالی در ۷ عامل (میل شدید، مقابله ناسالم، استفاده عادت‌وار، تعارض اجتماعی، استفاده پرخطر، محرومیت و تحمل) با ۲ نسخه کودک/نوجوان (والد) و بزرگسال.",
    "description_en": "28-item screening across 7 behavioral factors of screen dependency with Parent-report and Adult Self-report forms.",
    "instructions_fa": "در هر عبارت مشخص کنید این رفتار طی ماه‌های اخیر با چه فراوانی مشاهده شده است (از ۰=هرگز تا ۴=همیشه).",
    "instructions_en": "Indicate how frequently each behavior occurred recently (0=Never to 4=Always).",
    "schema_json": {
      "slug": "supiq-screen-addiction",
      "category": "child_teen",
      "ageLabel_fa": "کودک، نوجوان و بزرگسال",
      "ageLabel_en": "Child, Teen & Adult",
      "durationMin": 8,
      "icon": "bi-phone",
      "accent": "#00838F",
      "scoringMode": "risk_percent",
      "pageSize": 7,
      "totalMax": 112,
      "totalLabel_fa": "شاخص ریسک وابستگی به صفحه‌نمایش",
      "forms": [
        {
          "key": "child",
          "label": "نسخه کودک و نوجوان (گزارش والد)",
          "label_en": "Child & Teen (Parent report)"
        },
        {
          "key": "adult",
          "label": "نسخه بزرگسال (خودگزارشی)",
          "label_en": "Adult (Self-report)"
        }
      ],
      "ageGroups": [
        {
          "key": "default",
          "label": "استاندارد",
          "label_en": "Standard"
        }
      ],
      "subscales": [
        {
          "key": "craving",
          "name": "میل شدید",
          "color": "#6C4FE8",
          "max": 16,
          "maxScore": 16,
          "direction": "direct",
          "levels": [
            {
              "max": 4,
              "key": "پایین",
              "label": "ریسک پایین",
              "color": "#2E7D32",
              "bg": "#E8F5E9",
              "text": "نشانه‌ای از الگوی مشکل‌ساز در این عامل دیده نمی‌شود."
            },
            {
              "max": 8,
              "key": "متوسط",
              "label": "ریسک متوسط",
              "color": "#B8740A",
              "bg": "#FFF8E1",
              "text": "نشانه‌های اولیه‌ای وجود دارد؛ مدیریت زمان و نظارت توصیه می‌شود."
            },
            {
              "max": 12,
              "key": "بالا",
              "label": "ریسک بالا",
              "color": "#D96B3A",
              "bg": "#FFF3E0",
              "text": "الگوی وابستگی در این عامل قابل‌توجه است و نیاز به مداخله دارد."
            },
            {
              "max": 16,
              "key": "شدید",
              "label": "ریسک شدید",
              "color": "#B83232",
              "bg": "#FFEBEE",
              "text": "شدت نشانه‌ها بالاست؛ ارزیابی تخصصی توصیه می‌شود."
            }
          ]
        },
        {
          "key": "coping",
          "name": "راهبرد مقابله‌ای ناسالم",
          "color": "#1B5E8A",
          "max": 16,
          "maxScore": 16,
          "direction": "direct",
          "levels": [
            {
              "max": 4,
              "key": "پایین",
              "label": "ریسک پایین",
              "color": "#2E7D32",
              "bg": "#E8F5E9",
              "text": "نشانه‌ای از الگوی مشکل‌ساز در این عامل دیده نمی‌شود."
            },
            {
              "max": 8,
              "key": "متوسط",
              "label": "ریسک متوسط",
              "color": "#B8740A",
              "bg": "#FFF8E1",
              "text": "نشانه‌های اولیه‌ای وجود دارد؛ مدیریت زمان و نظارت توصیه می‌شود."
            },
            {
              "max": 12,
              "key": "بالا",
              "label": "ریسک بالا",
              "color": "#D96B3A",
              "bg": "#FFF3E0",
              "text": "الگوی وابستگی در این عامل قابل‌توجه است و نیاز به مداخله دارد."
            },
            {
              "max": 16,
              "key": "شدید",
              "label": "ریسک شدید",
              "color": "#B83232",
              "bg": "#FFEBEE",
              "text": "شدت نشانه‌ها بالاست؛ ارزیابی تخصصی توصیه می‌شود."
            }
          ]
        },
        {
          "key": "habitual",
          "name": "استفاده عادت‌وار",
          "color": "#00838F",
          "max": 16,
          "maxScore": 16,
          "direction": "direct",
          "levels": [
            {
              "max": 4,
              "key": "پایین",
              "label": "ریسک پایین",
              "color": "#2E7D32",
              "bg": "#E8F5E9",
              "text": "نشانه‌ای از الگوی مشکل‌ساز در این عامل دیده نمی‌شود."
            },
            {
              "max": 8,
              "key": "متوسط",
              "label": "ریسک متوسط",
              "color": "#B8740A",
              "bg": "#FFF8E1",
              "text": "نشانه‌های اولیه‌ای وجود دارد؛ مدیریت زمان و نظارت توصیه می‌شود."
            },
            {
              "max": 12,
              "key": "بالا",
              "label": "ریسک بالا",
              "color": "#D96B3A",
              "bg": "#FFF3E0",
              "text": "الگوی وابستگی در این عامل قابل‌توجه است و نیاز به مداخله دارد."
            },
            {
              "max": 16,
              "key": "شدید",
              "label": "ریسک شدید",
              "color": "#B83232",
              "bg": "#FFEBEE",
              "text": "شدت نشانه‌ها بالاست؛ ارزیابی تخصصی توصیه می‌شود."
            }
          ]
        },
        {
          "key": "conflict",
          "name": "تعارض اجتماعی",
          "color": "#D96B3A",
          "max": 16,
          "maxScore": 16,
          "direction": "direct",
          "levels": [
            {
              "max": 4,
              "key": "پایین",
              "label": "ریسک پایین",
              "color": "#2E7D32",
              "bg": "#E8F5E9",
              "text": "نشانه‌ای از الگوی مشکل‌ساز در این عامل دیده نمی‌شود."
            },
            {
              "max": 8,
              "key": "متوسط",
              "label": "ریسک متوسط",
              "color": "#B8740A",
              "bg": "#FFF8E1",
              "text": "نشانه‌های اولیه‌ای وجود دارد؛ مدیریت زمان و نظارت توصیه می‌شود."
            },
            {
              "max": 12,
              "key": "بالا",
              "label": "ریسک بالا",
              "color": "#D96B3A",
              "bg": "#FFF3E0",
              "text": "الگوی وابستگی در این عامل قابل‌توجه است و نیاز به مداخله دارد."
            },
            {
              "max": 16,
              "key": "شدید",
              "label": "ریسک شدید",
              "color": "#B83232",
              "bg": "#FFEBEE",
              "text": "شدت نشانه‌ها بالاست؛ ارزیابی تخصصی توصیه می‌شود."
            }
          ]
        },
        {
          "key": "risky",
          "name": "استفاده پرخطر",
          "color": "#C2185B",
          "max": 16,
          "maxScore": 16,
          "direction": "direct",
          "levels": [
            {
              "max": 4,
              "key": "پایین",
              "label": "ریسک پایین",
              "color": "#2E7D32",
              "bg": "#E8F5E9",
              "text": "نشانه‌ای از الگوی مشکل‌ساز در این عامل دیده نمی‌شود."
            },
            {
              "max": 8,
              "key": "متوسط",
              "label": "ریسک متوسط",
              "color": "#B8740A",
              "bg": "#FFF8E1",
              "text": "نشانه‌های اولیه‌ای وجود دارد؛ مدیریت زمان و نظارت توصیه می‌شود."
            },
            {
              "max": 12,
              "key": "بالا",
              "label": "ریسک بالا",
              "color": "#D96B3A",
              "bg": "#FFF3E0",
              "text": "الگوی وابستگی در این عامل قابل‌توجه است و نیاز به مداخله دارد."
            },
            {
              "max": 16,
              "key": "شدید",
              "label": "ریسک شدید",
              "color": "#B83232",
              "bg": "#FFEBEE",
              "text": "شدت نشانه‌ها بالاست؛ ارزیابی تخصصی توصیه می‌شود."
            }
          ]
        },
        {
          "key": "withdrawal",
          "name": "نشانه‌های محرومیت",
          "color": "#B83232",
          "max": 16,
          "maxScore": 16,
          "direction": "direct",
          "levels": [
            {
              "max": 4,
              "key": "پایین",
              "label": "ریسک پایین",
              "color": "#2E7D32",
              "bg": "#E8F5E9",
              "text": "نشانه‌ای از الگوی مشکل‌ساز در این عامل دیده نمی‌شود."
            },
            {
              "max": 8,
              "key": "متوسط",
              "label": "ریسک متوسط",
              "color": "#B8740A",
              "bg": "#FFF8E1",
              "text": "نشانه‌های اولیه‌ای وجود دارد؛ مدیریت زمان و نظارت توصیه می‌شود."
            },
            {
              "max": 12,
              "key": "بالا",
              "label": "ریسک بالا",
              "color": "#D96B3A",
              "bg": "#FFF3E0",
              "text": "الگوی وابستگی در این عامل قابل‌توجه است و نیاز به مداخله دارد."
            },
            {
              "max": 16,
              "key": "شدید",
              "label": "ریسک شدید",
              "color": "#B83232",
              "bg": "#FFEBEE",
              "text": "شدت نشانه‌ها بالاست؛ ارزیابی تخصصی توصیه می‌شود."
            }
          ]
        },
        {
          "key": "tolerance",
          "name": "تحمل افزایشی",
          "color": "#B8740A",
          "max": 16,
          "maxScore": 16,
          "direction": "direct",
          "levels": [
            {
              "max": 4,
              "key": "پایین",
              "label": "ریسک پایین",
              "color": "#2E7D32",
              "bg": "#E8F5E9",
              "text": "نشانه‌ای از الگوی مشکل‌ساز در این عامل دیده نمی‌شود."
            },
            {
              "max": 8,
              "key": "متوسط",
              "label": "ریسک متوسط",
              "color": "#B8740A",
              "bg": "#FFF8E1",
              "text": "نشانه‌های اولیه‌ای وجود دارد؛ مدیریت زمان و نظارت توصیه می‌شود."
            },
            {
              "max": 12,
              "key": "بالا",
              "label": "ریسک بالا",
              "color": "#D96B3A",
              "bg": "#FFF3E0",
              "text": "الگوی وابستگی در این عامل قابل‌توجه است و نیاز به مداخله دارد."
            },
            {
              "max": 16,
              "key": "شدید",
              "label": "ریسک شدید",
              "color": "#B83232",
              "bg": "#FFEBEE",
              "text": "شدت نشانه‌ها بالاست؛ ارزیابی تخصصی توصیه می‌شود."
            }
          ]
        }
      ],
      "questions": [
        {
          "id": "child-1",
          "form": "child",
          "ageGroup": "default",
          "subscale": "craving",
          "text_fa": "فرزندم مدام درباره استفاده از گوشی/تبلت/صفحه‌نمایش فکر یا صحبت می‌کند.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-2",
          "form": "child",
          "ageGroup": "default",
          "subscale": "craving",
          "text_fa": "حتی وسط بازی یا کار دیگر، ذهن فرزندم درگیر صفحه‌نمایش می‌شود.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-3",
          "form": "child",
          "ageGroup": "default",
          "subscale": "craving",
          "text_fa": "وقتی گوشی یا تبلت را از او می‌گیرم، بی‌قراری یا التماس شدید نشان می‌دهد.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-4",
          "form": "child",
          "ageGroup": "default",
          "subscale": "craving",
          "text_fa": "فرزندم پیش از رسیدن نوبتش، مرتب از من وقت اضافه برای صفحه‌نمایش می‌خواهد.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-5",
          "form": "child",
          "ageGroup": "default",
          "subscale": "coping",
          "text_fa": "وقتی ناراحت یا عصبانی است، اولین راه‌حل او رفتن سراغ صفحه‌نمایش است.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-6",
          "form": "child",
          "ageGroup": "default",
          "subscale": "coping",
          "text_fa": "برای فرار از حس خستگی یا بی‌حوصلگی، به گوشی/تبلت پناه می‌برد.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-7",
          "form": "child",
          "ageGroup": "default",
          "subscale": "coping",
          "text_fa": "برای آرام شدن بعد از یک تنبیه یا ناکامی، صفحه‌نمایش می‌خواهد.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-8",
          "form": "child",
          "ageGroup": "default",
          "subscale": "coping",
          "text_fa": "وقتی با هم‌سن‌وسالانش مشکل پیدا می‌کند، بیشتر وقتش را با صفحه‌نمایش پر می‌کند.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-9",
          "form": "child",
          "ageGroup": "default",
          "subscale": "habitual",
          "text_fa": "بدون برنامه‌ریزی قبلی، هر وقت فرصتی پیش بیاید سراغ صفحه‌نمایش می‌رود.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-10",
          "form": "child",
          "ageGroup": "default",
          "subscale": "habitual",
          "text_fa": "صبح‌ها یا قبل از خواب، اولین و آخرین کاری که می‌کند نگاه به صفحه‌نمایش است.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-11",
          "form": "child",
          "ageGroup": "default",
          "subscale": "habitual",
          "text_fa": "حتی وقتی سرگرمی دیگری دارد، بی‌اختیار سراغ گوشی/تبلت می‌رود.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-12",
          "form": "child",
          "ageGroup": "default",
          "subscale": "habitual",
          "text_fa": "استفاده از صفحه‌نمایش برای او بیشتر یک عادت شده تا یک انتخاب آگاهانه.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-13",
          "form": "child",
          "ageGroup": "default",
          "subscale": "conflict",
          "text_fa": "به‌خاطر زمان زیاد صفحه‌نمایش، با من یا سایر اعضای خانواده دعوا می‌کند.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-14",
          "form": "child",
          "ageGroup": "default",
          "subscale": "conflict",
          "text_fa": "استفاده زیاد از صفحه‌نمایش باعث کاهش بازی و ارتباط با دوستانش شده است.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-15",
          "form": "child",
          "ageGroup": "default",
          "subscale": "conflict",
          "text_fa": "بارها به او درباره کم‌کردن زمان صفحه‌نمایش تذکر داده‌ام و او مقاومت کرده است.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-16",
          "form": "child",
          "ageGroup": "default",
          "subscale": "conflict",
          "text_fa": "به‌خاطر صفحه‌نمایش، وظایف خانه یا تکالیف را با اعتراض و تأخیر انجام می‌دهد.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-17",
          "form": "child",
          "ageGroup": "default",
          "subscale": "risky",
          "text_fa": "فرزندم گاهی محتوا یا برنامه‌هایی می‌بیند که برای سنش مناسب نیست.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-18",
          "form": "child",
          "ageGroup": "default",
          "subscale": "risky",
          "text_fa": "حین راه رفتن، غذا خوردن یا در وضعیت‌های نامناسب هم با صفحه‌نمایش سرگرم است.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-19",
          "form": "child",
          "ageGroup": "default",
          "subscale": "risky",
          "text_fa": "به‌خاطر صفحه‌نمایش، ساعت خواب یا فعالیت بدنی‌اش به‌طور محسوس کم شده است.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-20",
          "form": "child",
          "ageGroup": "default",
          "subscale": "risky",
          "text_fa": "بدون اطلاع من با افراد ناشناس در فضای بازی یا شبکه اجتماعی تعامل داشته است.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-21",
          "form": "child",
          "ageGroup": "default",
          "subscale": "withdrawal",
          "text_fa": "وقتی صفحه‌نمایش را از او می‌گیرم، عصبانی، گریان یا پرخاشگر می‌شود.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-22",
          "form": "child",
          "ageGroup": "default",
          "subscale": "withdrawal",
          "text_fa": "چند ساعت بدون صفحه‌نمایش، او را بی‌قرار و کلافه می‌کند.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-23",
          "form": "child",
          "ageGroup": "default",
          "subscale": "withdrawal",
          "text_fa": "حتی روزهای تعطیل بدون گوشی/تبلت، حوصله‌اش سر می‌رود و بهانه‌گیری می‌کند.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-24",
          "form": "child",
          "ageGroup": "default",
          "subscale": "withdrawal",
          "text_fa": "بعد از قطع اینترنت یا خرابی گوشی، واکنش او نامتناسب و شدید بوده است.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-25",
          "form": "child",
          "ageGroup": "default",
          "subscale": "tolerance",
          "text_fa": "زمانی که قبلاً برای رضایت او کافی بود، دیگر کافی نیست و زمان بیشتری می‌خواهد.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-26",
          "form": "child",
          "ageGroup": "default",
          "subscale": "tolerance",
          "text_fa": "به‌مرور، محتوای هیجانی‌تر یا بازی‌های سریع‌تری را دنبال می‌کند.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-27",
          "form": "child",
          "ageGroup": "default",
          "subscale": "tolerance",
          "text_fa": "مدت زمانی که پای صفحه‌نمایش می‌گذراند نسبت به قبل به‌طور محسوس بیشتر شده است.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "child-28",
          "form": "child",
          "ageGroup": "default",
          "subscale": "tolerance",
          "text_fa": "برای رسیدن به همان حس سرگرمی قبلی، به مدت‌زمان بیشتری صفحه‌نمایش نیاز دارد.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-1",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "craving",
          "text_fa": "مدام به فکر چک‌کردن گوشی هستم، حتی وقتی مشغول کار دیگری‌ام.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-2",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "craving",
          "text_fa": "وقتی گوشی همراهم نیست، ذهنم درگیر آن می‌شود.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-3",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "craving",
          "text_fa": "دلم می‌خواهد گوشی را چک کنم حتی اگر می‌دانم پیام مهمی نیامده است.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-4",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "craving",
          "text_fa": "قبل از اینکه بفهمم، بی‌اختیار گوشی را برداشته‌ام.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-5",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "coping",
          "text_fa": "وقتی استرس یا ناراحتی دارم، اولین کاری که می‌کنم رفتن سراغ گوشی است.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-6",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "coping",
          "text_fa": "برای فرار از احساسات ناخوشایند، به شبکه‌های اجتماعی یا اینترنت پناه می‌برم.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-7",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "coping",
          "text_fa": "استفاده از گوشی راه اصلی من برای کنار آمدن با بی‌حوصلگی است.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-8",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "coping",
          "text_fa": "بعد از یک تعارض یا ناکامی، ساعت‌ها وقتم را با گوشی پر می‌کنم.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-9",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "habitual",
          "text_fa": "بدون قصد قبلی، بارها در روز گوشی را باز می‌کنم.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-10",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "habitual",
          "text_fa": "صبح، اولین کار و شب، آخرین کارم چک‌کردن گوشی است.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-11",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "habitual",
          "text_fa": "حتی در جمع خانواده یا دوستان، ناخودآگاه سراغ گوشی می‌روم.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-12",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "habitual",
          "text_fa": "استفاده از گوشی برایم بیشتر یک عادت خودکار شده تا یک انتخاب آگاهانه.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-13",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "conflict",
          "text_fa": "اطرافیانم درباره زیاد بودن استفاده‌ام از گوشی به من تذکر داده‌اند.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-14",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "conflict",
          "text_fa": "استفاده از گوشی باعث بحث یا تنش در روابط نزدیکم شده است.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-15",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "conflict",
          "text_fa": "به‌خاطر گوشی، در گفتگوی رودررو حواسم پرت می‌شود.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-16",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "conflict",
          "text_fa": "زمانی که باید صرف کار یا مسئولیت‌هایم کنم، صرف گوشی می‌شود.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-17",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "risky",
          "text_fa": "حین رانندگی یا کارهای نیازمند تمرکز هم گاهی گوشی را چک می‌کنم.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-18",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "risky",
          "text_fa": "به‌خاطر استفاده از گوشی، خواب یا فعالیت بدنی‌ام کاهش محسوسی داشته است.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-19",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "risky",
          "text_fa": "گاهی بدون توجه به زمان، ساعت‌ها غرق گوشی می‌شوم و متوجه گذر زمان نمی‌شوم.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-20",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "risky",
          "text_fa": "به‌خاطر گوشی، کارهای مهم یا مهلت‌دار را به تأخیر انداخته‌ام.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-21",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "withdrawal",
          "text_fa": "وقتی گوشی در دسترسم نیست، بی‌قرار یا عصبی می‌شوم.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-22",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "withdrawal",
          "text_fa": "چند ساعت دوری از گوشی، حس ناخوشایندی در من ایجاد می‌کند.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-23",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "withdrawal",
          "text_fa": "وقتی باتری گوشی تمام می‌شود یا اینترنت قطع است، اضطراب می‌گیرم.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-24",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "withdrawal",
          "text_fa": "تلاش برای کم‌کردن استفاده از گوشی، برایم با بی‌قراری همراه بوده است.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-25",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "tolerance",
          "text_fa": "زمانی که قبلاً برایم کافی بود، دیگر کافی نیست و زمان بیشتری صرف می‌کنم.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-26",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "tolerance",
          "text_fa": "به‌مرور به محتوای هیجانی‌تر یا برنامه‌های جذاب‌تری نیاز پیدا کرده‌ام.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-27",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "tolerance",
          "text_fa": "مدت زمانی که روزانه با گوشی می‌گذرانم نسبت به قبل به‌وضوح بیشتر شده است.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        },
        {
          "id": "adult-28",
          "form": "adult",
          "ageGroup": "default",
          "subscale": "tolerance",
          "text_fa": "برای رسیدن به همان حس رضایت قبلی، باید مدت بیشتری از گوشی استفاده کنم.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به‌ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            },
            {
              "value": 4,
              "label": "همیشه"
            }
          ]
        }
      ],
      "riskBands": [
        {
          "maxPct": 25,
          "key": "low",
          "label": "ریسک پایین",
          "color": "#2E7D32",
          "interp": "الگوی استفاده در محدوده کم‌خطر و متعادل ارزیابی می‌شود.",
          "tips": [
            "همین الگوی متعادل فعلی را حفظ و به‌صورت دوره‌ای بازبینی کنید.",
            "به‌جای محدودیت شدید، بر تعادل بین فعالیت‌های آنلاین و آفلاین تمرکز کنید."
          ]
        },
        {
          "maxPct": 50,
          "key": "mid",
          "label": "ریسک متوسط",
          "color": "#B8740A",
          "interp": "نشانه‌هایی از عادت‌شدن و وابستگی خفیف تا متوسط دیده می‌شود؛ تنظیم قوانین روشن و زمان‌بندی توصیه می‌شود.",
          "tips": [
            "زمان صفحه‌نمایش را با کمک یک برنامه ساده پایش کنید تا الگوی واقعی مشخص شود.",
            "پیش از شروع استفاده، یک بازه زمانی مشخص (مثلاً با تایمر) تعیین کنید.",
            "در صورت تکرار نشانه‌ها طی چند هفته، مشورت با مشاور یا روان‌شناس مفید خواهد بود."
          ]
        },
        {
          "maxPct": 75,
          "key": "high",
          "label": "ریسک بالا",
          "color": "#D96B3A",
          "interp": "نشانه‌های قابل‌توجهی از وابستگی گزارش شده است؛ مشاوره تخصصی و ارزیابی تکمیلی توصیه می‌شود.",
          "tips": [
            "محدودیت‌های تدریجی و مشخص برای زمان و نوع محتوا اعمال شود، نه محدودیت ناگهانی و شدید.",
            "به احساسات و نیازهای زیربنایی که با پناه‌بردن به صفحه‌نمایش پاسخ داده می‌شوند توجه شود (مانند اضطراب، تنهایی، کسالت).",
            "ارزیابی تکمیلی و مشاوره تخصصی با روان‌شناس یا متخصص کودک/نوجوان توصیه می‌شود.",
            "ارتباط چهره‌به‌چهره و فعالیت‌های خانوادگی مشترک را افزایش دهید."
          ]
        },
        {
          "maxPct": 100,
          "key": "severe",
          "label": "ریسک شدید",
          "color": "#B83232",
          "interp": "الگوی پاسخ‌ها نشان‌دهنده وابستگی قابل‌توجه به صفحه‌نمایش است. ارجاع برای ارزیابی بالینی تخصصی توصیه می‌شود.",
          "tips": [
            "ارجاع فوری برای ارزیابی بالینی تخصصی و مداخله روان‌شناختی توصیه می‌شود.",
            "در صورت وجود پرخاشگری شدید یا اختلال محسوس در عملکرد روزمره، مشاوره حضوری در اولویت قرار گیرد.",
            "برنامه کاهش تدریجی مصرف باید با نظارت و همراهی یک متخصص طراحی شود، نه به‌صورت خودسرانه.",
            "بررسی هم‌زمان خواب، خلق‌وخو و روابط اجتماعی فرد در کنار مصرف صفحه‌نمایش ضروری است."
          ]
        }
      ],
      "generalTips": [
        "برای استفاده از صفحه‌نمایش، زمان مشخص و قابل پیش‌بینی در برنامه روزانه در نظر بگیرید.",
        "حداقل یک ساعت پیش از خواب، استفاده از گوشی و تبلت را متوقف کنید تا کیفیت خواب حفظ شود.",
        "مکان‌ها و زمان‌های بدون صفحه‌نمایش (سر سفره غذا، اتاق خواب) را در خانواده تعریف و رعایت کنید.",
        "فعالیت‌های جایگزین لذت‌بخش مانند ورزش، بازی گروهی یا هنر را در برنامه روزانه بگنجانید.",
        "الگوی استفاده والدین از صفحه‌نمایش، تأثیر مستقیمی بر رفتار کودکان دارد؛ الگوی مناسب باشید."
      ]
    }
  },
  {
    "slug": "young-schema-assessment",
    "title_fa": "آزمون طرحواره‌های روان‌شناختی (مدل یانگ)",
    "title_en": "Psychological Schemas Assessment (Young Model)",
    "description_fa": "ارزیابی ۵۴ سؤالی در ۱۸ طرحوارهٔ ناسازگار اولیه و ۵ حوزهٔ اصلی همراه با نمودار رادار ۵ حوزه و توصیه‌های درمانی اختصاصی.",
    "description_en": "54-item assessment of 18 early maladaptive schemas across 5 core domains with a 5-domain radar profile.",
    "instructions_fa": "برای هر جمله عددی از ۱ (کاملاً غلط) تا ۶ (کاملاً درست) انتخاب کنید که بهترین توصیف از الگوی پایدار شماست.",
    "instructions_en": "Rate each statement from 1 (Completely untrue) to 6 (Describes me perfectly).",
    "schema_json": {
      "slug": "young-schema-assessment",
      "category": "clinical",
      "ageLabel_fa": "جوان و بزرگسال (۱۶+)",
      "ageLabel_en": "Youth & Adult (16+)",
      "durationMin": 12,
      "icon": "bi-puzzle",
      "accent": "#00838F",
      "scoringMode": "schema_domains",
      "pageSize": 9,
      "forms": [
        {
          "key": "self",
          "label": "فرم خودگزارشی",
          "label_en": "Self-report"
        }
      ],
      "ageGroups": [
        {
          "key": "default",
          "label": "بزرگسال",
          "label_en": "Adult"
        }
      ],
      "domains": [
        {
          "key": "d1",
          "id": 1,
          "name": "جدایی و طرد",
          "color": "#C0392B"
        },
        {
          "key": "d2",
          "id": 2,
          "name": "خودمختاری و عملکرد ضعیف",
          "color": "#1B5E8A"
        },
        {
          "key": "d3",
          "id": 3,
          "name": "محدودیت‌های ضعیف",
          "color": "#D96B3A"
        },
        {
          "key": "d4",
          "id": 4,
          "name": "دیگرجهت‌مندی",
          "color": "#7D3C98"
        },
        {
          "key": "d5",
          "id": 5,
          "name": "فوق‌هوشیاری و بازداری",
          "color": "#00838F"
        }
      ],
      "subscales": [
        {
          "key": "s1",
          "name": "رهاشدگی / بی‌ثباتی",
          "domain": 1,
          "domainName": "جدایی و طرد",
          "desc": "ترس از دست دادن افراد مهم زندگی و احساس ناپایداری در روابط عاطفی",
          "color": "#C0392B",
          "max": 18,
          "maxScore": 18,
          "minScore": 3,
          "direction": "direct",
          "recs": [
            "کار بر پیوند ایمن با درمانگر به عنوان تجربه اصلاحی",
            "پردازش خاطرات رهاشدگی دوران کودکی",
            "تقویت مهارت‌های تنظیم هیجان و تحمل تنها ماندن",
            "آموزش تشخیص الگوهای رابطه‌ای ناسالم",
            "درمان متمرکز بر طرحواره (SFT) با تکنیک کار با صندلی خالی"
          ],
          "levels": [
            {
              "max": 7,
              "key": "پایین",
              "label": "پایین (سالم)",
              "color": "#27AE60",
              "bg": "#E8F8EF",
              "text": "ترس از دست دادن افراد مهم زندگی و احساس ناپایداری در روابط عاطفی"
            },
            {
              "max": 12,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#F39C12",
              "bg": "#FEF5E7",
              "text": "ترس از دست دادن افراد مهم زندگی و احساس ناپایداری در روابط عاطفی"
            },
            {
              "max": 18,
              "key": "بالا",
              "label": "بالا (طرحواره فعال)",
              "color": "#E74C3C",
              "bg": "#FDEDEC",
              "text": "ترس از دست دادن افراد مهم زندگی و احساس ناپایداری در روابط عاطفی"
            }
          ]
        },
        {
          "key": "s2",
          "name": "بی‌اعتمادی / بدرفتاری",
          "domain": 1,
          "domainName": "جدایی و طرد",
          "desc": "انتظار آسیب، سوءاستفاده یا فریب از سوی دیگران در روابط بین‌فردی",
          "color": "#C0392B",
          "max": 18,
          "maxScore": 18,
          "minScore": 3,
          "direction": "direct",
          "recs": [
            "بازسازی شناختی باورهای بدبینانه درباره دیگران",
            "آزمون تجربی تدریجی در روابط امن",
            "کار بر تروما و تجربیات آسیب‌زای گذشته",
            "آموزش تمایز میان خطر واقعی و تفسیر ذهنی",
            "تکنیک‌های ذهن‌آگاهی برای مدیریت هوشیاری افراطی"
          ],
          "levels": [
            {
              "max": 7,
              "key": "پایین",
              "label": "پایین (سالم)",
              "color": "#27AE60",
              "bg": "#E8F8EF",
              "text": "انتظار آسیب، سوءاستفاده یا فریب از سوی دیگران در روابط بین‌فردی"
            },
            {
              "max": 12,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#F39C12",
              "bg": "#FEF5E7",
              "text": "انتظار آسیب، سوءاستفاده یا فریب از سوی دیگران در روابط بین‌فردی"
            },
            {
              "max": 18,
              "key": "بالا",
              "label": "بالا (طرحواره فعال)",
              "color": "#E74C3C",
              "bg": "#FDEDEC",
              "text": "انتظار آسیب، سوءاستفاده یا فریب از سوی دیگران در روابط بین‌فردی"
            }
          ]
        },
        {
          "key": "s3",
          "name": "محرومیت هیجانی",
          "domain": 1,
          "domainName": "جدایی و طرد",
          "desc": "احساس فقدان گرما، توجه و درک عاطفی در روابط با دیگران",
          "color": "#C0392B",
          "max": 18,
          "maxScore": 18,
          "minScore": 3,
          "direction": "direct",
          "recs": [
            "یادگیری نامگذاری و ابراز نیازهای عاطفی",
            "آموزش درخواست حمایت به صورت مستقیم",
            "گسترش شبکه روابط حمایتگر",
            "کار بر باور 'نیازهایم مهم نیستند'",
            "تمرینات خودمراقبتی و مهربانی با خود"
          ],
          "levels": [
            {
              "max": 7,
              "key": "پایین",
              "label": "پایین (سالم)",
              "color": "#27AE60",
              "bg": "#E8F8EF",
              "text": "احساس فقدان گرما، توجه و درک عاطفی در روابط با دیگران"
            },
            {
              "max": 12,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#F39C12",
              "bg": "#FEF5E7",
              "text": "احساس فقدان گرما، توجه و درک عاطفی در روابط با دیگران"
            },
            {
              "max": 18,
              "key": "بالا",
              "label": "بالا (طرحواره فعال)",
              "color": "#E74C3C",
              "bg": "#FDEDEC",
              "text": "احساس فقدان گرما، توجه و درک عاطفی در روابط با دیگران"
            }
          ]
        },
        {
          "key": "s4",
          "name": "نقص / شرم",
          "domain": 1,
          "domainName": "جدایی و طرد",
          "desc": "باور عمیق به نقص، بی‌ارزشی یا غیر دوست‌داشتنی بودن خود",
          "color": "#C0392B",
          "max": 18,
          "maxScore": 18,
          "minScore": 3,
          "direction": "direct",
          "recs": [
            "درمان متمرکز بر شفقت (CFT) برای کاهش شرم",
            "بازسازی شناختی باورهای منفی درباره خود",
            "آزمایش رفتاری: افشای تدریجی و دریافت پاسخ مثبت",
            "کار بر انتقاد درونی با تکنیک صندلی دوگانه",
            "تمرینات نوشتاری خودافشایی امن"
          ],
          "levels": [
            {
              "max": 7,
              "key": "پایین",
              "label": "پایین (سالم)",
              "color": "#27AE60",
              "bg": "#E8F8EF",
              "text": "باور عمیق به نقص، بی‌ارزشی یا غیر دوست‌داشتنی بودن خود"
            },
            {
              "max": 12,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#F39C12",
              "bg": "#FEF5E7",
              "text": "باور عمیق به نقص، بی‌ارزشی یا غیر دوست‌داشتنی بودن خود"
            },
            {
              "max": 18,
              "key": "بالا",
              "label": "بالا (طرحواره فعال)",
              "color": "#E74C3C",
              "bg": "#FDEDEC",
              "text": "باور عمیق به نقص، بی‌ارزشی یا غیر دوست‌داشتنی بودن خود"
            }
          ]
        },
        {
          "key": "s5",
          "name": "انزوای اجتماعی / بیگانگی",
          "domain": 1,
          "domainName": "جدایی و طرد",
          "desc": "احساس جدایی از دیگران و نداشتن حس تعلق به هیچ گروه یا جامعه‌ای",
          "color": "#C0392B",
          "max": 18,
          "maxScore": 18,
          "minScore": 3,
          "direction": "direct",
          "recs": [
            "مواجهه تدریجی با موقعیت‌های اجتماعی",
            "تمرین مهارت‌های اجتماعی در محیط امن",
            "چالش با باورهای خودمتمایزبینانه",
            "گروه‌درمانی برای تجربه همسانی با دیگران",
            "کشف علایق مشترک با دیگران"
          ],
          "levels": [
            {
              "max": 7,
              "key": "پایین",
              "label": "پایین (سالم)",
              "color": "#27AE60",
              "bg": "#E8F8EF",
              "text": "احساس جدایی از دیگران و نداشتن حس تعلق به هیچ گروه یا جامعه‌ای"
            },
            {
              "max": 12,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#F39C12",
              "bg": "#FEF5E7",
              "text": "احساس جدایی از دیگران و نداشتن حس تعلق به هیچ گروه یا جامعه‌ای"
            },
            {
              "max": 18,
              "key": "بالا",
              "label": "بالا (طرحواره فعال)",
              "color": "#E74C3C",
              "bg": "#FDEDEC",
              "text": "احساس جدایی از دیگران و نداشتن حس تعلق به هیچ گروه یا جامعه‌ای"
            }
          ]
        },
        {
          "key": "s6",
          "name": "وابستگی / بی‌کفایتی",
          "domain": 2,
          "domainName": "خودمختاری و عملکرد ضعیف",
          "desc": "باور به ناتوانی در مدیریت مستقل زندگی و نیاز مفرط به حمایت دیگران",
          "color": "#1B5E8A",
          "max": 18,
          "maxScore": 18,
          "minScore": 3,
          "direction": "direct",
          "recs": [
            "تمرین تصمیم‌گیری مستقل در گام‌های کوچک",
            "ثبت موفقیت‌های مستقل در دفتر خاطرات",
            "کاهش تدریجی رفتارهای وابستگی",
            "تقویت باور به کفایت شخصی با شواهد عینی",
            "مرور تجربیات موفق گذشته"
          ],
          "levels": [
            {
              "max": 7,
              "key": "پایین",
              "label": "پایین (سالم)",
              "color": "#27AE60",
              "bg": "#E8F8EF",
              "text": "باور به ناتوانی در مدیریت مستقل زندگی و نیاز مفرط به حمایت دیگران"
            },
            {
              "max": 12,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#F39C12",
              "bg": "#FEF5E7",
              "text": "باور به ناتوانی در مدیریت مستقل زندگی و نیاز مفرط به حمایت دیگران"
            },
            {
              "max": 18,
              "key": "بالا",
              "label": "بالا (طرحواره فعال)",
              "color": "#E74C3C",
              "bg": "#FDEDEC",
              "text": "باور به ناتوانی در مدیریت مستقل زندگی و نیاز مفرط به حمایت دیگران"
            }
          ]
        },
        {
          "key": "s7",
          "name": "آسیب‌پذیری در برابر ضرر / بیماری",
          "domain": 2,
          "domainName": "خودمختاری و عملکرد ضعیف",
          "desc": "ترس مزمن از بیماری، تصادف یا فاجعه که مانع زندگی طبیعی می‌شود",
          "color": "#1B5E8A",
          "max": 18,
          "maxScore": 18,
          "minScore": 3,
          "direction": "direct",
          "recs": [
            "ارزیابی واقع‌بینانه احتمال خطرات",
            "تکنیک‌های آرام‌سازی و مدیریت اضطراب",
            "مواجهه تدریجی با موقعیت‌های ترسناک",
            "کاهش رفتارهای اطمینان‌جویی افراطی",
            "ذهن‌آگاهی برای ماندن در لحظه حال"
          ],
          "levels": [
            {
              "max": 7,
              "key": "پایین",
              "label": "پایین (سالم)",
              "color": "#27AE60",
              "bg": "#E8F8EF",
              "text": "ترس مزمن از بیماری، تصادف یا فاجعه که مانع زندگی طبیعی می‌شود"
            },
            {
              "max": 12,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#F39C12",
              "bg": "#FEF5E7",
              "text": "ترس مزمن از بیماری، تصادف یا فاجعه که مانع زندگی طبیعی می‌شود"
            },
            {
              "max": 18,
              "key": "بالا",
              "label": "بالا (طرحواره فعال)",
              "color": "#E74C3C",
              "bg": "#FDEDEC",
              "text": "ترس مزمن از بیماری، تصادف یا فاجعه که مانع زندگی طبیعی می‌شود"
            }
          ]
        },
        {
          "key": "s8",
          "name": "گرفتاری / خود توسعه‌نیافته",
          "domain": 2,
          "domainName": "خودمختاری و عملکرد ضعیف",
          "desc": "درهم‌تنیدگی بیش از حد با فرد مهمی که مانع رشد هویت مستقل می‌شود",
          "color": "#1B5E8A",
          "max": 18,
          "maxScore": 18,
          "minScore": 3,
          "direction": "direct",
          "recs": [
            "کار بر تمایزیابی و کشف هویت فردی",
            "تعریف ارزش‌ها و اهداف شخصی مستقل",
            "مرزگذاری تدریجی در روابط وابسته",
            "کشف علایق و فعالیت‌های مستقل",
            "درمان خانواده برای اصلاح الگوهای درهم‌تنیده"
          ],
          "levels": [
            {
              "max": 7,
              "key": "پایین",
              "label": "پایین (سالم)",
              "color": "#27AE60",
              "bg": "#E8F8EF",
              "text": "درهم‌تنیدگی بیش از حد با فرد مهمی که مانع رشد هویت مستقل می‌شود"
            },
            {
              "max": 12,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#F39C12",
              "bg": "#FEF5E7",
              "text": "درهم‌تنیدگی بیش از حد با فرد مهمی که مانع رشد هویت مستقل می‌شود"
            },
            {
              "max": 18,
              "key": "بالا",
              "label": "بالا (طرحواره فعال)",
              "color": "#E74C3C",
              "bg": "#FDEDEC",
              "text": "درهم‌تنیدگی بیش از حد با فرد مهمی که مانع رشد هویت مستقل می‌شود"
            }
          ]
        },
        {
          "key": "s9",
          "name": "شکست",
          "domain": 2,
          "domainName": "خودمختاری و عملکرد ضعیف",
          "desc": "باور به ناتوانی و شکست در حوزه‌های مهم زندگی نسبت به همتایان",
          "color": "#1B5E8A",
          "max": 18,
          "maxScore": 18,
          "minScore": 3,
          "direction": "direct",
          "recs": [
            "بازتعریف معیارهای موفقیت واقع‌بینانه",
            "ثبت دستاوردها و نقاط قوت شخصی",
            "تفکیک شکست از هویت ('شکست خوردم' vs 'بازنده‌ام')",
            "هدف‌گذاری تدریجی و تجربه موفقیت‌های کوچک",
            "بررسی سوگیری‌های ادراکی در مقایسه با دیگران"
          ],
          "levels": [
            {
              "max": 7,
              "key": "پایین",
              "label": "پایین (سالم)",
              "color": "#27AE60",
              "bg": "#E8F8EF",
              "text": "باور به ناتوانی و شکست در حوزه‌های مهم زندگی نسبت به همتایان"
            },
            {
              "max": 12,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#F39C12",
              "bg": "#FEF5E7",
              "text": "باور به ناتوانی و شکست در حوزه‌های مهم زندگی نسبت به همتایان"
            },
            {
              "max": 18,
              "key": "بالا",
              "label": "بالا (طرحواره فعال)",
              "color": "#E74C3C",
              "bg": "#FDEDEC",
              "text": "باور به ناتوانی و شکست در حوزه‌های مهم زندگی نسبت به همتایان"
            }
          ]
        },
        {
          "key": "s10",
          "name": "استحقاق / بزرگ‌منشی",
          "domain": 3,
          "domainName": "محدودیت‌های ضعیف",
          "desc": "باور به حق داشتن امتیازات ویژه و دشواری در پذیرش محدودیت‌ها",
          "color": "#D96B3A",
          "max": 18,
          "maxScore": 18,
          "minScore": 3,
          "direction": "direct",
          "recs": [
            "کار بر همدلی و دیدگاه‌گیری",
            "آموزش پذیرش محدودیت‌های واقعی",
            "بررسی پیامدهای روابط با الگوی استحقاق",
            "تمرین تشکر و قدردانی روزانه",
            "تمرین سهیم شدن و همکاری"
          ],
          "levels": [
            {
              "max": 7,
              "key": "پایین",
              "label": "پایین (سالم)",
              "color": "#27AE60",
              "bg": "#E8F8EF",
              "text": "باور به حق داشتن امتیازات ویژه و دشواری در پذیرش محدودیت‌ها"
            },
            {
              "max": 12,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#F39C12",
              "bg": "#FEF5E7",
              "text": "باور به حق داشتن امتیازات ویژه و دشواری در پذیرش محدودیت‌ها"
            },
            {
              "max": 18,
              "key": "بالا",
              "label": "بالا (طرحواره فعال)",
              "color": "#E74C3C",
              "bg": "#FDEDEC",
              "text": "باور به حق داشتن امتیازات ویژه و دشواری در پذیرش محدودیت‌ها"
            }
          ]
        },
        {
          "key": "s11",
          "name": "خویشتن‌داری ناکافی",
          "domain": 3,
          "domainName": "محدودیت‌های ضعیف",
          "desc": "مشکل در کنترل تکانه‌ها، احساسات و به تعویق انداختن مداوم کارها",
          "color": "#D96B3A",
          "max": 18,
          "maxScore": 18,
          "minScore": 3,
          "direction": "direct",
          "recs": [
            "آموزش مدیریت تکانه با تکنیک توقف و فکر",
            "تقویت تحمل ناکامی (Frustration Tolerance)",
            "ساختاردهی زمان و برنامه‌ریزی تدریجی",
            "حل‌مسئله برای موانع اجرایی",
            "تقویت اراده از طریق عادات کوچک روزانه"
          ],
          "levels": [
            {
              "max": 7,
              "key": "پایین",
              "label": "پایین (سالم)",
              "color": "#27AE60",
              "bg": "#E8F8EF",
              "text": "مشکل در کنترل تکانه‌ها، احساسات و به تعویق انداختن مداوم کارها"
            },
            {
              "max": 12,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#F39C12",
              "bg": "#FEF5E7",
              "text": "مشکل در کنترل تکانه‌ها، احساسات و به تعویق انداختن مداوم کارها"
            },
            {
              "max": 18,
              "key": "بالا",
              "label": "بالا (طرحواره فعال)",
              "color": "#E74C3C",
              "bg": "#FDEDEC",
              "text": "مشکل در کنترل تکانه‌ها، احساسات و به تعویق انداختن مداوم کارها"
            }
          ]
        },
        {
          "key": "s12",
          "name": "اطاعت",
          "domain": 4,
          "domainName": "دیگرجهت‌مندی",
          "desc": "تسلیم شدن در برابر کنترل دیگران از ترس خشم یا طرد شدن",
          "color": "#7D3C98",
          "max": 18,
          "maxScore": 18,
          "minScore": 3,
          "direction": "direct",
          "recs": [
            "آموزش جرأت‌ورزی و ابراز وجود",
            "شناسایی نیازها و خواسته‌های شخصی",
            "تمرین گفتن 'نه' در موقعیت‌های کم‌خطر",
            "بررسی ریشه‌های ترس از تعارض",
            "تقویت احساس حق داشتن نیاز"
          ],
          "levels": [
            {
              "max": 7,
              "key": "پایین",
              "label": "پایین (سالم)",
              "color": "#27AE60",
              "bg": "#E8F8EF",
              "text": "تسلیم شدن در برابر کنترل دیگران از ترس خشم یا طرد شدن"
            },
            {
              "max": 12,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#F39C12",
              "bg": "#FEF5E7",
              "text": "تسلیم شدن در برابر کنترل دیگران از ترس خشم یا طرد شدن"
            },
            {
              "max": 18,
              "key": "بالا",
              "label": "بالا (طرحواره فعال)",
              "color": "#E74C3C",
              "bg": "#FDEDEC",
              "text": "تسلیم شدن در برابر کنترل دیگران از ترس خشم یا طرد شدن"
            }
          ]
        },
        {
          "key": "s13",
          "name": "ایثار",
          "domain": 4,
          "domainName": "دیگرجهت‌مندی",
          "desc": "مقدم دانستن نیازهای دیگران بر نیازهای خود و احساس گناه از خودمراقبتی",
          "color": "#7D3C98",
          "max": 18,
          "maxScore": 18,
          "minScore": 3,
          "direction": "direct",
          "recs": [
            "آموزش خودمراقبتی بدون احساس گناه",
            "مرزگذاری سالم در روابط",
            "بررسی باور 'باید همه را خوشحال کنم'",
            "تعادل در دادن و گرفتن در روابط",
            "ذهن‌آگاهی نسبت به نیازهای شخصی"
          ],
          "levels": [
            {
              "max": 7,
              "key": "پایین",
              "label": "پایین (سالم)",
              "color": "#27AE60",
              "bg": "#E8F8EF",
              "text": "مقدم دانستن نیازهای دیگران بر نیازهای خود و احساس گناه از خودمراقبتی"
            },
            {
              "max": 12,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#F39C12",
              "bg": "#FEF5E7",
              "text": "مقدم دانستن نیازهای دیگران بر نیازهای خود و احساس گناه از خودمراقبتی"
            },
            {
              "max": 18,
              "key": "بالا",
              "label": "بالا (طرحواره فعال)",
              "color": "#E74C3C",
              "bg": "#FDEDEC",
              "text": "مقدم دانستن نیازهای دیگران بر نیازهای خود و احساس گناه از خودمراقبتی"
            }
          ]
        },
        {
          "key": "s14",
          "name": "جلب تأیید / توجه‌طلبی",
          "domain": 4,
          "domainName": "دیگرجهت‌مندی",
          "desc": "وابستگی مفرط به تأیید دیگران برای احساس ارزش و کفایت",
          "color": "#7D3C98",
          "max": 18,
          "maxScore": 18,
          "minScore": 3,
          "direction": "direct",
          "recs": [
            "تقویت عزت نفس از منابع درونی",
            "چالش با باور 'ارزشم وابسته به نظر دیگران است'",
            "کاهش تدریجی رفتارهای تأییدجویی",
            "آموزش خودارزیابی مستقل",
            "شناسایی دستاوردها بدون نیاز به تأیید خارجی"
          ],
          "levels": [
            {
              "max": 7,
              "key": "پایین",
              "label": "پایین (سالم)",
              "color": "#27AE60",
              "bg": "#E8F8EF",
              "text": "وابستگی مفرط به تأیید دیگران برای احساس ارزش و کفایت"
            },
            {
              "max": 12,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#F39C12",
              "bg": "#FEF5E7",
              "text": "وابستگی مفرط به تأیید دیگران برای احساس ارزش و کفایت"
            },
            {
              "max": 18,
              "key": "بالا",
              "label": "بالا (طرحواره فعال)",
              "color": "#E74C3C",
              "bg": "#FDEDEC",
              "text": "وابستگی مفرط به تأیید دیگران برای احساس ارزش و کفایت"
            }
          ]
        },
        {
          "key": "s15",
          "name": "منفی‌گرایی / بدبینی",
          "domain": 5,
          "domainName": "فوق‌هوشیاری و بازداری",
          "desc": "تمایل مزمن به تمرکز بر جنبه‌های منفی زندگی و انتظار بدترین پیامد",
          "color": "#00838F",
          "max": 18,
          "maxScore": 18,
          "minScore": 3,
          "direction": "direct",
          "recs": [
            "درمان شناختی-رفتاری برای باورهای منفی",
            "دفتر سپاسگزاری روزانه",
            "تمرین توجه به لحظات مثبت (positive data log)",
            "ذهن‌آگاهی برای لذت بردن از حال",
            "بررسی شواهد ضد و نقیض برای پیش‌بینی‌های منفی"
          ],
          "levels": [
            {
              "max": 7,
              "key": "پایین",
              "label": "پایین (سالم)",
              "color": "#27AE60",
              "bg": "#E8F8EF",
              "text": "تمایل مزمن به تمرکز بر جنبه‌های منفی زندگی و انتظار بدترین پیامد"
            },
            {
              "max": 12,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#F39C12",
              "bg": "#FEF5E7",
              "text": "تمایل مزمن به تمرکز بر جنبه‌های منفی زندگی و انتظار بدترین پیامد"
            },
            {
              "max": 18,
              "key": "بالا",
              "label": "بالا (طرحواره فعال)",
              "color": "#E74C3C",
              "bg": "#FDEDEC",
              "text": "تمایل مزمن به تمرکز بر جنبه‌های منفی زندگی و انتظار بدترین پیامد"
            }
          ]
        },
        {
          "key": "s16",
          "name": "بازداری هیجانی",
          "domain": 5,
          "domainName": "فوق‌هوشیاری و بازداری",
          "desc": "ممانعت از ابراز احساسات طبیعی از ترس از دست دادن کنترل یا قضاوت",
          "color": "#00838F",
          "max": 18,
          "maxScore": 18,
          "minScore": 3,
          "direction": "direct",
          "recs": [
            "درمان متمرکز بر هیجان (EFT)",
            "تمرینات ابراز هیجان در محیط امن",
            "آموزش هوش هیجانی و نامگذاری احساسات",
            "کار بر باور 'احساسات خطرناک هستند'",
            "ژورنال‌نویسی احساسات"
          ],
          "levels": [
            {
              "max": 7,
              "key": "پایین",
              "label": "پایین (سالم)",
              "color": "#27AE60",
              "bg": "#E8F8EF",
              "text": "ممانعت از ابراز احساسات طبیعی از ترس از دست دادن کنترل یا قضاوت"
            },
            {
              "max": 12,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#F39C12",
              "bg": "#FEF5E7",
              "text": "ممانعت از ابراز احساسات طبیعی از ترس از دست دادن کنترل یا قضاوت"
            },
            {
              "max": 18,
              "key": "بالا",
              "label": "بالا (طرحواره فعال)",
              "color": "#E74C3C",
              "bg": "#FDEDEC",
              "text": "ممانعت از ابراز احساسات طبیعی از ترس از دست دادن کنترل یا قضاوت"
            }
          ]
        },
        {
          "key": "s17",
          "name": "معیارهای سرسختانه / انتقادگری افراطی",
          "domain": 5,
          "domainName": "فوق‌هوشیاری و بازداری",
          "desc": "فشار مداوم برای کمال‌گرایی و سرزنش شدید خود در صورت کوتاهی",
          "color": "#00838F",
          "max": 18,
          "maxScore": 18,
          "minScore": 3,
          "direction": "direct",
          "recs": [
            "کار بر کمال‌گرایی و تعریف مجدد موفقیت",
            "شفقت به خود در برابر انتقاد درونی",
            "تمرین پذیرش اشتباه به عنوان بخشی از رشد",
            "مقایسه هزینه-فایده معیارهای بالا",
            "تعادل میان کار و استراحت"
          ],
          "levels": [
            {
              "max": 7,
              "key": "پایین",
              "label": "پایین (سالم)",
              "color": "#27AE60",
              "bg": "#E8F8EF",
              "text": "فشار مداوم برای کمال‌گرایی و سرزنش شدید خود در صورت کوتاهی"
            },
            {
              "max": 12,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#F39C12",
              "bg": "#FEF5E7",
              "text": "فشار مداوم برای کمال‌گرایی و سرزنش شدید خود در صورت کوتاهی"
            },
            {
              "max": 18,
              "key": "بالا",
              "label": "بالا (طرحواره فعال)",
              "color": "#E74C3C",
              "bg": "#FDEDEC",
              "text": "فشار مداوم برای کمال‌گرایی و سرزنش شدید خود در صورت کوتاهی"
            }
          ]
        },
        {
          "key": "s18",
          "name": "تنبیه‌گری",
          "domain": 5,
          "domainName": "فوق‌هوشیاری و بازداری",
          "desc": "تمایل به تنبیه سخت خود و دیگران به خاطر اشتباهات و ضعف‌ها",
          "color": "#00838F",
          "max": 18,
          "maxScore": 18,
          "minScore": 3,
          "direction": "direct",
          "recs": [
            "آموزش بخشودگی به عنوان مهارت قابل یادگیری",
            "درمان متمرکز بر شفقت (CFT)",
            "تمایز میان مسئولیت‌پذیری و خودآزاری",
            "کار بر همدلی برای خود و دیگران",
            "تمرین نوشتاری: نامه بخشش به خود"
          ],
          "levels": [
            {
              "max": 7,
              "key": "پایین",
              "label": "پایین (سالم)",
              "color": "#27AE60",
              "bg": "#E8F8EF",
              "text": "تمایل به تنبیه سخت خود و دیگران به خاطر اشتباهات و ضعف‌ها"
            },
            {
              "max": 12,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#F39C12",
              "bg": "#FEF5E7",
              "text": "تمایل به تنبیه سخت خود و دیگران به خاطر اشتباهات و ضعف‌ها"
            },
            {
              "max": 18,
              "key": "بالا",
              "label": "بالا (طرحواره فعال)",
              "color": "#E74C3C",
              "bg": "#FDEDEC",
              "text": "تمایل به تنبیه سخت خود و دیگران به خاطر اشتباهات و ضعف‌ها"
            }
          ]
        }
      ],
      "questions": [
        {
          "id": "q1",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s1",
          "text_fa": "نگران هستم که افراد مهم زندگی‌ام مرا ترک کنند یا رها کنند.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q2",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s1",
          "text_fa": "در روابطم احساس می‌کنم که پیوند عاطفی‌ام با دیگران ناپایدار و شکننده است.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q3",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s1",
          "text_fa": "ترس از دست دادن افراد عزیزم ذهنم را درگیر می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q4",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s2",
          "text_fa": "انتظار دارم که دیگران از من سوءاستفاده کنند یا مرا فریب دهند.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q5",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s2",
          "text_fa": "حتی با دوستان نزدیکم هم در اشتراک‌گذاری اطلاعات شخصی احتیاط می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q6",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s2",
          "text_fa": "تجربه‌ام نشان داده که بیشتر مردم قابل اعتماد نیستند.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q7",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s3",
          "text_fa": "احساس می‌کنم هیچ‌کس واقعاً به نیازهای عاطفی‌ام توجه نمی‌کند.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q8",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s3",
          "text_fa": "در روابطم کمبود گرما، توجه و محبت واقعی احساس می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q9",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s3",
          "text_fa": "احساس می‌کنم هرگز درک نشده‌ام و کسی برای شنیدن دردهایم وجود ندارد.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q10",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s4",
          "text_fa": "احساس می‌کنم در اعماق وجودم نقصی دارم که مرا دوست‌داشتنی نمی‌کند.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q11",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s4",
          "text_fa": "اگر دیگران می‌دانستند واقعاً چه کسی هستم، مرا رد می‌کردند.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q12",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s4",
          "text_fa": "از ابراز احساسات یا نظرات واقعی‌ام شرم دارم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q13",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s5",
          "text_fa": "احساس می‌کنم از سایرین جدا هستم و هیچ گروهی واقعاً جایم نیست.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q14",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s5",
          "text_fa": "در جمع‌ها احساس می‌کنم با بقیه تفاوت اساسی دارم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q15",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s5",
          "text_fa": "احساس تعلق به هیچ جامعه یا گروهی ندارم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q16",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s6",
          "text_fa": "بدون تکیه به دیگران قادر به مدیریت مسئولیت‌های روزمره‌ام نیستم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q17",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s6",
          "text_fa": "در تصمیم‌گیری‌های مستقل احساس ناتوانی می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q18",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s6",
          "text_fa": "ترس از اینکه به تنهایی نمی‌توانم از پس مشکلات برآیم مرا محدود می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q19",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s7",
          "text_fa": "مدام نگران بیماری، تصادف یا بلایای طبیعی هستم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q20",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s7",
          "text_fa": "جهان را جایی پر از خطرات پنهان می‌بینم که هر لحظه ممکن است به من آسیب بزنند.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q21",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s7",
          "text_fa": "نگرانی از اتفاقات بد آینده ذهنم را بسیار درگیر می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q22",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s8",
          "text_fa": "زندگی‌ام به شدت با زندگی یک شخص خاص درهم تنیده شده است.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q23",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s8",
          "text_fa": "بدون حضور یا تأیید یک فرد مشخص، احساس هویت مستقل ندارم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q24",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s8",
          "text_fa": "مرز روشنی بین خواسته‌های خودم و خواسته‌های افراد مهم زندگی‌ام وجود ندارد.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q25",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s9",
          "text_fa": "در مقایسه با همتایانم در زمینه‌های مهم زندگی شکست خورده‌ام.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q26",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s9",
          "text_fa": "باور دارم که در اغلب کارهایی که انجام می‌دهم ناموفق خواهم بود.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q27",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s9",
          "text_fa": "احساس می‌کنم به اندازه‌ای که باید در زندگی پیشرفت نکرده‌ام.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q28",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s10",
          "text_fa": "احساس می‌کنم حق دارم امتیازات و موقعیت‌های ویژه‌ای داشته باشم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q29",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s10",
          "text_fa": "برایم دشوار است که محدودیت‌هایی را که دیگران می‌پذیرند، بپذیرم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q30",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s10",
          "text_fa": "انتظار دارم دیگران نیازها و خواسته‌هایم را در اولویت قرار دهند.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q31",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s11",
          "text_fa": "در کنترل احساسات و تکانه‌هایم مشکل جدی دارم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q32",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s11",
          "text_fa": "کارهایی که ناخوشایند است اما باید انجام شوند را به تعویق می‌اندازم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q33",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s11",
          "text_fa": "وقتی می‌خواهم چیزی داشته باشم، صبر کردن برایم بسیار سخت است.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q34",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s12",
          "text_fa": "در روابطم احساس می‌کنم باید همیشه تسلیم نظر و خواسته دیگران شوم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q35",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s12",
          "text_fa": "از بیان نیازها و خواسته‌هایم نزد دیگران می‌ترسم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q36",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s12",
          "text_fa": "برای جلوگیری از خشم یا طرد شدن، نظراتم را سانسور می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q37",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s13",
          "text_fa": "نیازهای دیگران را همواره بر نیازهای خودم مقدم می‌دانم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q38",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s13",
          "text_fa": "احساس گناه می‌کنم وقتی وقت یا توجهم را به خودم اختصاص می‌دهم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q39",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s13",
          "text_fa": "مسئولیت سنگینی برای خوشحالی و رفاه اطرافیانم احساس می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q40",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s14",
          "text_fa": "تأیید و تحسین دیگران برای احساس خوب بودن برایم ضروری است.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q41",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s14",
          "text_fa": "تصمیماتم را بر اساس اینکه دیگران چه فکر می‌کنند می‌گیرم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q42",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s14",
          "text_fa": "نظر منفی دیگران درباره‌ام به شدت آرامشم را مختل می‌کند.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q43",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s15",
          "text_fa": "تمایل دارم در هر موقعیتی ابتدا جنبه‌های منفی و خطرات آن را ببینم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q44",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s15",
          "text_fa": "حتی وقتی اوضاع خوب است، منتظرم که اتفاق بدی بیفتد.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q45",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s15",
          "text_fa": "به ندرت می‌توانم بدون نگرانی از لحظات خوش لذت ببرم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q46",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s16",
          "text_fa": "ابراز احساسات واقعی‌ام، حتی در روابط صمیمی، برایم دشوار است.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q47",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s16",
          "text_fa": "سعی می‌کنم از نشان دادن شادی، غم، خشم یا اشتیاقم خودداری کنم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q48",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s16",
          "text_fa": "ترجیح می‌دهم منطقی و کنترل‌شده به نظر برسم تا اینکه احساساتم را نشان دهم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q49",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s17",
          "text_fa": "احساس می‌کنم باید در هر کاری بهترین باشم وگرنه ارزشی ندارد.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q50",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s17",
          "text_fa": "از اشتباهات و ضعف‌هایم به شدت ناراحت می‌شوم و خود را سرزنش می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q51",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s17",
          "text_fa": "همیشه تحت فشار خودخواسته برای بهتر بودن و تلاش بیشتر هستم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q52",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s18",
          "text_fa": "باور دارم که اشتباهات باید با تنبیه جبران شوند.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q53",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s18",
          "text_fa": "خودم را برای اشتباهاتم سخت‌تر از آنچه باید سرزنش می‌کنم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        },
        {
          "id": "q54",
          "form": "self",
          "ageGroup": "default",
          "subscale": "s18",
          "text_fa": "دیگران را برای خطاهایشان به سختی می‌بخشم.",
          "options": [
            {
              "value": 1,
              "label": "کاملاً غلط"
            },
            {
              "value": 2,
              "label": "اغلب غلط"
            },
            {
              "value": 3,
              "label": "کمی غلط"
            },
            {
              "value": 4,
              "label": "کمی درست"
            },
            {
              "value": 5,
              "label": "اغلب درست"
            },
            {
              "value": 6,
              "label": "کاملاً درست"
            }
          ]
        }
      ]
    }
  },
  {
    "slug": "swap-200-personality",
    "title_fa": "آزمون جامع شخصیت سواپ (SWAP-200)",
    "title_en": "Shedler-Westen Assessment Procedure (SWAP-200)",
    "description_fa": "ابزار ارزیابی بالینی ۲۰۰ عبارتی (تکمیل توسط درمانگر دربارهٔ مراجع) در ۱۱ مقیاس شامل سلامت روان‌شناختی (PHF) و ۱۰ الگوی شخصیتی همراه با تحلیل افتراقی.",
    "description_en": "200-item clinician-rated personality assessment across Psychological Health (PHF) and 10 clinical personality dimensions.",
    "instructions_fa": "این ابزار تخصصی توسط روان‌شناس یا درمانگر تکمیل می‌شود. برای هر عبارت مشخص کنید تا چه اندازه توصیف‌کنندهٔ مراجع است (۰=اصلاً تا ۴=کاملاً).",
    "instructions_en": "Completed by a clinician based on clinical knowledge of the client (0=Not at all to 4=Completely).",
    "schema_json": {
      "slug": "swap-200-personality",
      "category": "clinical",
      "ageLabel_fa": "بالینی / بزرگسال (ارزیاب‌محور)",
      "ageLabel_en": "Clinical (Clinician-rated)",
      "durationMin": 30,
      "icon": "bi-clipboard2-pulse",
      "accent": "#1A2D4F",
      "scoringMode": "percentage_profile",
      "pageSize": 10,
      "forms": [
        {
          "key": "clinician",
          "label": "فرم ارزیاب بالینی",
          "label_en": "Clinician form"
        }
      ],
      "ageGroups": [
        {
          "key": "default",
          "label": "بزرگسال",
          "label_en": "Adult"
        }
      ],
      "subscales": [
        {
          "key": "PHF",
          "name": "سلامت روانشناختی",
          "name_en": "Psychological Health",
          "icon": "bi-heart-fill",
          "color": "#1c7a47",
          "itemCount": 22,
          "max": 100,
          "maxScore": 100,
          "direction": "reverse",
          "levels": [
            {
              "max": 39,
              "key": "پایین",
              "label": "سطح پایین",
              "color": "#C0392B",
              "bg": "#FDE8E8",
              "text": "نشانه‌های آشکاری از کاهش سلامت روانشناختی وجود دارد. این فرد ممکن است در برقراری روابط صمیمانه، حفظ تصویر پایدار از خود، یا مقابله مؤثر با فشارهای زندگی با دشواری‌هایی مواجه باشد. ارزیابی دقیق‌تر و مداخله بالینی توصیه می‌شود."
            },
            {
              "max": 64,
              "key": "متوسط",
              "label": "سطح متوسط",
              "color": "#D35400",
              "bg": "#FEF3DF",
              "text": "سطح متوسطی از سلامت روانشناختی دارد. در برخی حوزه‌ها از منابع درونی مناسبی برخوردار است اما ممکن است در زمینه‌هایی مانند مدیریت استرس، عمق روابط یا انسجام هویت با چالش‌هایی مواجه باشد. در مجموع عملکردی می‌کند اما فضا برای رشد و بهبود روانشناختی وجود دارد."
            },
            {
              "max": 100,
              "key": "بالا",
              "label": "سطح بالا",
              "color": "#1C7A47",
              "bg": "#E8F7EF",
              "text": "سطح چشمگیری از سلامت روانشناختی نشان می‌دهد. این فرد قادر است روابط عمیق و رضایت‌بخشی برقرار کند، تصویر واقع‌بینانه و باثباتی از خود داشته باشد و در برابر چالش‌های زندگی با انعطاف‌پذیری واکنش نشان دهد. هیجانات را به شکل مناسب تجربه و بیان می‌کند. رفتارش با ارزش‌های درونی‌اش همخوانی دارد و احساس هدفمندی و معنا در زندگی را تجربه می‌کند. این الگو نشانگر ظرفیت بالای تاب‌آوری و کارکرد انطباقی است."
            }
          ]
        },
        {
          "key": "NAR",
          "name": "خودشیفتگی",
          "name_en": "Narcissistic",
          "icon": "bi-circle-fill",
          "color": "#c0392b",
          "itemCount": 20,
          "max": 100,
          "maxScore": 100,
          "direction": "direct",
          "levels": [
            {
              "max": 34,
              "key": "اندک",
              "label": "اندک",
              "color": "#1C7A47",
              "bg": "#E8F7EF",
              "text": "ویژگی‌های خودشیفتگی در این فرد ناچیز یا در محدوده بهنجار است. این بدان معنا نیست که هیچ‌گاه به تأیید نیاز نداشته باشد، بلکه این الگو اختلال ایجاد نمی‌کند."
            },
            {
              "max": 64,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#D35400",
              "bg": "#FEF3DF",
              "text": "برخی ویژگی‌های خودشیفتگی وجود دارد اما در سطح اختلال کامل نیست. ممکن است گاهی نیاز به تأیید، حساسیت به انتقاد یا احساس برتری در موقعیت‌های خاص ظاهر شود، اما عملکرد کلی حفظ می‌شود."
            },
            {
              "max": 100,
              "key": "برجسته",
              "label": "برجسته",
              "color": "#C0392B",
              "bg": "#FDE8E8",
              "text": "ویژگی‌های خودشیفتگی در سطح بالینی مشهود است. این الگو شامل احساس برتری و خاص‌بودن، نیاز مداوم به تحسین، انتظارات دور از واقعیت از دیگران، ضعف در همدلی و واکنش‌های شدید به انتقاد یا شکست می‌شود. این ویژگی‌ها می‌توانند به روابط بین‌فردی آسیب جدی وارد کرده و کارکرد حرفه‌ای و شخصی را مختل کنند."
            }
          ]
        },
        {
          "key": "BOR",
          "name": "مرزی",
          "name_en": "Borderline",
          "icon": "bi-circle-fill",
          "color": "#8e44ad",
          "itemCount": 20,
          "max": 100,
          "maxScore": 100,
          "direction": "direct",
          "levels": [
            {
              "max": 34,
              "key": "اندک",
              "label": "اندک",
              "color": "#1C7A47",
              "bg": "#E8F7EF",
              "text": "ویژگی‌های شخصیت مرزی در این فرد در محدوده بهنجار است."
            },
            {
              "max": 64,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#D35400",
              "bg": "#FEF3DF",
              "text": "برخی ویژگی‌های مرزی وجود دارد. ممکن است گاهی ناپایداری هیجانی، روابط پرتنش یا رفتارهای تکانشی مشاهده شود، اما الگو به اندازه‌ای که تشخیص کامل شخصیت مرزی داده شود، فراگیر نیست."
            },
            {
              "max": 100,
              "key": "برجسته",
              "label": "برجسته",
              "color": "#C0392B",
              "bg": "#FDE8E8",
              "text": "ویژگی‌های شخصیت مرزی در سطح بالینی آشکار است. ناپایداری هیجانی شدید، روابط آشفته و چرخه‌ای از ایده‌آل‌سازی و بی‌ارزش‌سازی، رفتارهای تکانشی، تصویر ناپایدار از خود، احساس پوچی و مشکلات جدی در کنترل خشم از ویژگی‌های محوری این الگو است. این اختلال نیازمند رویکرد درمانی تخصصی (مانند DBT) است."
            }
          ]
        },
        {
          "key": "ANT",
          "name": "ضداجتماعی",
          "name_en": "Antisocial",
          "icon": "bi-circle-fill",
          "color": "#922b21",
          "itemCount": 18,
          "max": 100,
          "maxScore": 100,
          "direction": "direct",
          "levels": [
            {
              "max": 34,
              "key": "اندک",
              "label": "اندک",
              "color": "#1C7A47",
              "bg": "#E8F7EF",
              "text": "ویژگی‌های ضداجتماعی در این فرد ناچیز است."
            },
            {
              "max": 64,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#D35400",
              "bg": "#FEF3DF",
              "text": "برخی ویژگی‌های ضداجتماعی وجود دارد که ممکن است در روابط و تعهدات اجتماعی اختلال ایجاد کند."
            },
            {
              "max": 100,
              "key": "برجسته",
              "label": "برجسته",
              "color": "#C0392B",
              "bg": "#FDE8E8",
              "text": "الگوی ضداجتماعی در سطح بالینی قابل توجه است. نادیده گرفتن مداوم قوانین و حقوق دیگران، فریبکاری، فقدان احساس گناه، مسئولیت‌ناپذیری و رفتارهای خطرناک از ویژگی‌های اصلی است. این الگو نیازمند ارزیابی دقیق بالینی و در نظر گرفتن پیشینه رفتاری است."
            }
          ]
        },
        {
          "key": "PAR",
          "name": "پارانوئید",
          "name_en": "Paranoid",
          "icon": "bi-circle-fill",
          "color": "#d35400",
          "itemCount": 18,
          "max": 100,
          "maxScore": 100,
          "direction": "direct",
          "levels": [
            {
              "max": 34,
              "key": "اندک",
              "label": "اندک",
              "color": "#1C7A47",
              "bg": "#E8F7EF",
              "text": "ویژگی‌های پارانوئید در این فرد ناچیز است."
            },
            {
              "max": 64,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#D35400",
              "bg": "#FEF3DF",
              "text": "تمایلات پارانوئید در حدی وجود دارد که گاهی در روابط بین‌فردی مشکل ایجاد می‌کند."
            },
            {
              "max": 100,
              "key": "برجسته",
              "label": "برجسته",
              "color": "#C0392B",
              "bg": "#FDE8E8",
              "text": "الگوی پارانوئید در سطح بالینی مشهود است. بدگمانی مزمن به انگیزه‌های دیگران، احساس مداوم تهدید، رفتار دشمنانه و تدافعی، کینه‌توزی و تفسیرهای تهدیدآمیز از رویدادهای خنثی از ویژگی‌های اصلی است. این الگو کارکرد اجتماعی و حرفه‌ای را به شدت مختل می‌کند."
            }
          ]
        },
        {
          "key": "AVD",
          "name": "اجتنابی",
          "name_en": "Avoidant",
          "icon": "bi-circle-fill",
          "color": "#1a5276",
          "itemCount": 18,
          "max": 100,
          "maxScore": 100,
          "direction": "direct",
          "levels": [
            {
              "max": 34,
              "key": "اندک",
              "label": "اندک",
              "color": "#1C7A47",
              "bg": "#E8F7EF",
              "text": "ویژگی‌های شخصیت اجتنابی در این فرد ناچیز است."
            },
            {
              "max": 64,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#D35400",
              "bg": "#FEF3DF",
              "text": "برخی ویژگی‌های اجتنابی وجود دارد. ممکن است در موقعیت‌های جدید اجتماعی اضطراب داشته باشد یا از انتقاد بیش از حد احساسات منفی کند."
            },
            {
              "max": 100,
              "key": "برجسته",
              "label": "برجسته",
              "color": "#C0392B",
              "bg": "#FDE8E8",
              "text": "الگوی شخصیت اجتنابی در سطح بالینی آشکار است. ترس شدید از انتقاد یا رد شدن، احساس ناکافی بودن و حقارت، کناره‌گیری از موقعیت‌های اجتماعی و روابط جدید، و اضطراب اجتماعی مزمن از ویژگی‌های محوری است. این الگو زندگی اجتماعی و حرفه‌ای فرد را به شدت محدود می‌کند."
            }
          ]
        },
        {
          "key": "DEP",
          "name": "وابسته",
          "name_en": "Dependent",
          "icon": "bi-circle-fill",
          "color": "#16a085",
          "itemCount": 16,
          "max": 100,
          "maxScore": 100,
          "direction": "direct",
          "levels": [
            {
              "max": 34,
              "key": "اندک",
              "label": "اندک",
              "color": "#1C7A47",
              "bg": "#E8F7EF",
              "text": "ویژگی‌های شخصیت وابسته در این فرد ناچیز است."
            },
            {
              "max": 64,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#D35400",
              "bg": "#FEF3DF",
              "text": "برخی ویژگی‌های وابستگی وجود دارد که استقلال و خودکارآمدی فرد را گاهی محدود می‌کند."
            },
            {
              "max": 100,
              "key": "برجسته",
              "label": "برجسته",
              "color": "#C0392B",
              "bg": "#FDE8E8",
              "text": "الگوی شخصیت وابسته در سطح بالینی مشهود است. نیاز مفرط به مراقبت و حمایت، ترس شدید از ترک شدن، اتکای کامل به دیگران برای تصمیم‌گیری، تسلیم شدن در برابر خواسته‌های دیگران برای حفظ روابط و احساس درماندگی در تنهایی از ویژگی‌های اصلی است."
            }
          ]
        },
        {
          "key": "OBS",
          "name": "وسواسی-اجباری",
          "name_en": "Obsessive-Compulsive",
          "icon": "bi-circle-fill",
          "color": "#7d3c98",
          "itemCount": 16,
          "max": 100,
          "maxScore": 100,
          "direction": "direct",
          "levels": [
            {
              "max": 34,
              "key": "اندک",
              "label": "اندک",
              "color": "#1C7A47",
              "bg": "#E8F7EF",
              "text": "ویژگی‌های وسواسی-اجباری در این فرد ناچیز است."
            },
            {
              "max": 64,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#D35400",
              "bg": "#FEF3DF",
              "text": "برخی ویژگی‌های وسواسی وجود دارد. کمال‌گرایی یا نظم‌طلبی گاهی کارکرد را تحت‌الشعاع قرار می‌دهد."
            },
            {
              "max": 100,
              "key": "برجسته",
              "label": "برجسته",
              "color": "#C0392B",
              "bg": "#FDE8E8",
              "text": "الگوی وسواسی-اجباری در سطح بالینی آشکار است. تمرکز افراطی بر نظم، کنترل و جزئیات، کمال‌گرایی ناقص‌الکار، انعطاف‌ناپذیری در تفکر و رفتار، ترجیح کار بر روابط و مشکل در واگذاری مسئولیت از ویژگی‌های محوری است. این الگو بهره‌وری و روابط فرد را متناقضانه مختل می‌کند."
            }
          ]
        },
        {
          "key": "DPR",
          "name": "افسرده",
          "name_en": "Depressive",
          "icon": "bi-circle-fill",
          "color": "#2c3e50",
          "itemCount": 20,
          "max": 100,
          "maxScore": 100,
          "direction": "direct",
          "levels": [
            {
              "max": 34,
              "key": "اندک",
              "label": "اندک",
              "color": "#1C7A47",
              "bg": "#E8F7EF",
              "text": "ویژگی‌های شخصیت افسرده در این فرد ناچیز است."
            },
            {
              "max": 64,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#D35400",
              "bg": "#FEF3DF",
              "text": "برخی ویژگی‌های افسرده‌گون وجود دارد که کیفیت زندگی را تحت تأثیر قرار می‌دهد."
            },
            {
              "max": 100,
              "key": "برجسته",
              "label": "برجسته",
              "color": "#C0392B",
              "bg": "#FDE8E8",
              "text": "ویژگی‌های افسردگی مزمن و شخصیت افسرده در سطح بالینی قابل توجه است. غم و ناامیدی پایدار، تصویر منفی از خود، دیدگاه تاریک به آینده، فقدان لذت از فعالیت‌ها، احساس گناه مزمن و احتمالاً افکار مربوط به مرگ یا بی‌ارزشی از یافته‌های اصلی است. مداخله روان‌درمانی و احتمالاً دارودرمانی ضروری است."
            }
          ]
        },
        {
          "key": "HIS",
          "name": "نمایشی",
          "name_en": "Histrionic",
          "icon": "bi-circle-fill",
          "color": "#b7950b",
          "itemCount": 16,
          "max": 100,
          "maxScore": 100,
          "direction": "direct",
          "levels": [
            {
              "max": 34,
              "key": "اندک",
              "label": "اندک",
              "color": "#1C7A47",
              "bg": "#E8F7EF",
              "text": "ویژگی‌های شخصیت نمایشی در این فرد ناچیز است."
            },
            {
              "max": 64,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#D35400",
              "bg": "#FEF3DF",
              "text": "برخی ویژگی‌های نمایشی وجود دارد که گاهی در روابط بین‌فردی ظاهر می‌شود."
            },
            {
              "max": 100,
              "key": "برجسته",
              "label": "برجسته",
              "color": "#C0392B",
              "bg": "#FDE8E8",
              "text": "ویژگی‌های شخصیت نمایشی در سطح بالینی مشهود است. بیان اغراق‌آمیز احساسات، نیاز مداوم به مرکز توجه بودن، رفتار اغواگرانه نامتناسب، احساسات سطحی و سریعاً متغیر، و پذیرپذیری افراطی از دیگران از ویژگی‌های اصلی است. این الگو عمق روابط را مختل می‌کند."
            }
          ]
        },
        {
          "key": "SZD",
          "name": "اسکیزوئید / اسکیزوتایپال",
          "name_en": "Schizoid / Schizotypal",
          "icon": "bi-record-circle",
          "color": "#5d6d7e",
          "itemCount": 16,
          "max": 100,
          "maxScore": 100,
          "direction": "direct",
          "levels": [
            {
              "max": 34,
              "key": "اندک",
              "label": "اندک",
              "color": "#1C7A47",
              "bg": "#E8F7EF",
              "text": "ویژگی‌های اسکیزوئید یا اسکیزوتایپال در این فرد ناچیز است. روابط اجتماعی و ادراک واقعیت در محدوده بهنجار قرار دارد."
            },
            {
              "max": 64,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#D35400",
              "bg": "#FEF3DF",
              "text": "برخی ویژگی‌های اسکیزوئید یا اسکیزوتایپال وجود دارد. ممکن است تمایل به انزوا، کمبود گرمای هیجانی در روابط، یا افکار و رفتارهای کمی نامتعارف مشاهده شود. این سطح از ویژگی‌ها لزوماً نشانه‌ی اختلال نیست اما باید در کنار سایر یافته‌های بالینی تفسیر شود."
            },
            {
              "max": 100,
              "key": "برجسته",
              "label": "برجسته",
              "color": "#C0392B",
              "bg": "#FDE8E8",
              "text": "الگوی اسکیزوئید یا اسکیزوتایپال در سطح بالینی قابل توجه است. این الگو شامل دو بُعد است: بُعد اسکیزوئید با کناره‌گیری عاطفی عمیق، بی‌تفاوتی نسبت به روابط اجتماعی، بیان هیجانی محدود و ترجیح قاطع برای انزوا مشخص می‌شود. بُعد اسکیزوتایپال با ویژگی‌های شناختی و ادراکی غیرمعمول مانند تفکر جادویی، باورهای عجیب، تجربیات ادراکی غیرمعمول، رفتار و ظاهر نامتعارف و احساس بیگانگی عمیق از دیگران توصیف می‌شود. این الگو نشانگر آسیب‌پذیری زیستی-روانی و در موارد شدید، خطر گذار به طیف سایکوتیک را مطرح می‌کند. ارزیابی دقیق بالینی و پایش منظم ضروری است."
            }
          ]
        }
      ],
      "questions": [
        {
          "id": "sw1",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PHF",
          "text_fa": "روابط نزدیک، صمیمانه و رضایت‌بخشی با دیگران دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw2",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PHF",
          "text_fa": "درک واقع‌بینانه و منسجمی از خود دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw3",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PHF",
          "text_fa": "احساساتش را به شکل مناسب تجربه و بیان می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw4",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PHF",
          "text_fa": "در مواجهه با مشکلات و فشارهای زندگی انعطاف‌پذیر است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw5",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PHF",
          "text_fa": "رفتارش با ارزش‌ها و اصول اخلاقی‌اش همخوانی دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw6",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PHF",
          "text_fa": "احساس می‌کند زندگی‌اش معنادار و هدفمند است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw7",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PHF",
          "text_fa": "می‌تواند از موضع دیگران به مسائل نگاه کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw8",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PHF",
          "text_fa": "هنگام رویارویی با اشتباهاتش، مسئولیت آن‌ها را می‌پذیرد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw9",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PHF",
          "text_fa": "در روابط صمیمانه، تعادل سالمی بین دادن و گرفتن برقرار می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw10",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PHF",
          "text_fa": "با وجود سختی‌ها، شوخ‌طبعی‌اش را حفظ می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw11",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PHF",
          "text_fa": "به احساسات درونی‌اش دسترسی دارد و از آن‌ها آگاه است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw12",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PHF",
          "text_fa": "در تعاملات اجتماعی کارآمد و اطمینان‌بخش به نظر می‌رسد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw13",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PHF",
          "text_fa": "نقاط قوت و ضعف خود را واقع‌بینانه می‌شناسد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw14",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PHF",
          "text_fa": "در بیان نیازها و احساساتش در روابط صادقانه است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw15",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PHF",
          "text_fa": "می‌تواند در صورت نیاز بدون احساس حقارت از دیگران کمک بخواهد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw16",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PHF",
          "text_fa": "از نظر روانشناختی زندگی درونی غنی و پیچیده‌ای دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw17",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PHF",
          "text_fa": "اهداف و ارزش‌های منسجم و پایداری در زندگی دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw18",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PHF",
          "text_fa": "در روابط عاطفی، صمیمت واقعی ایجاد می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw19",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PHF",
          "text_fa": "با تجربیات دشوار و آسیب‌زا به شکل سازنده کنار می‌آید",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw20",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PHF",
          "text_fa": "احساس امنیت درونی پایداری دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw21",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PHF",
          "text_fa": "کنجکاو، باز ذهن و علاقه‌مند به یادگیری و رشد است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw22",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PHF",
          "text_fa": "می‌تواند با احساسات ناخوشایند مانند اضطراب یا غم کنار بیاید بدون اینکه آن‌ها را سرکوب کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw23",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "NAR",
          "text_fa": "احساس می‌کند از نظر توانایی یا موقعیت از دیگران برتر یا خاص‌تر است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw24",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "NAR",
          "text_fa": "انتظار دارد دیگران نیازهایش را بدون چون‌وچرا تأمین کنند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw25",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "NAR",
          "text_fa": "به تحسین و ستایش مداوم دیگران نیاز دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw26",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "NAR",
          "text_fa": "در درک احساسات دیگران یا همدردی با آن‌ها مشکل دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw27",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "NAR",
          "text_fa": "برای پیشبرد اهدافش از دیگران بهره‌برداری می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw28",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "NAR",
          "text_fa": "در برابر انتقاد یا شکست واکنش‌های شدید و آسیب‌رسان نشان می‌دهد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw29",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "NAR",
          "text_fa": "درباره دستاوردها، استعدادها یا وضعیتش مبالغه می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw30",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "NAR",
          "text_fa": "به جاه‌طلبی‌های نامحدود در زمینه موفقیت، قدرت، زیبایی یا عشق ایده‌آل فکر می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw31",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "NAR",
          "text_fa": "فقط با افراد خاص یا با موقعیت بالا رابطه برقرار می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw32",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "NAR",
          "text_fa": "احساس حق ویژه دارد - انتظار دارد بدون دلیل موجه با او متفاوت رفتار شود",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw33",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "NAR",
          "text_fa": "حسادت به دیگران دارد یا می‌پندارد که دیگران به او حسادت می‌کنند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw34",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "NAR",
          "text_fa": "رفتارهای متکبرانه و تحقیرآمیز نسبت به دیگران از خود نشان می‌دهد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw35",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "NAR",
          "text_fa": "به احساس خودبزرگ‌بینی پنهان یا آشکار دارد که فراتر از واقعیت است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw36",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "NAR",
          "text_fa": "بی‌توجهی یا رد شدن را در جایی که انتظار تحسین داشته تاب نمی‌آورد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw37",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "NAR",
          "text_fa": "می‌خواهد تأثیر قدرتمند و ماندگاری بر دیگران بگذارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw38",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "NAR",
          "text_fa": "در برابر انتقاد ظاهراً سرد و بی‌تفاوت است اما در درون احساس تحقیر می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw39",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "NAR",
          "text_fa": "دیگران را یا ایده‌آل می‌بیند یا کاملاً بی‌ارزش (ایده‌آل‌سازی و بی‌ارزش‌سازی)",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw40",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "NAR",
          "text_fa": "ارتباطاتش با دیگران اغلب یک‌طرفه و بر محور نیازهای خودش است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw41",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "NAR",
          "text_fa": "احساس می‌کند قوانین عمومی برای او نوشته نشده‌اند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw42",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "NAR",
          "text_fa": "اغلب ضعف یا نیاز درونی خود را پشت نمایی از اعتماد به نفس پنهان می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw43",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "BOR",
          "text_fa": "روابطش ناپایدار، پرتنش و همراه با تعارض شدید است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw44",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "BOR",
          "text_fa": "دچار احساسات شدید، متناقض یا سریعاً متغیر می‌شود",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw45",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "BOR",
          "text_fa": "رفتارهای تکانشی دارد که می‌تواند به خود یا دیگران آسیب برساند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw46",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "BOR",
          "text_fa": "تصویر متغیر، ناپایدار یا منفی از خود دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw47",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "BOR",
          "text_fa": "احساس پوچی مزمن یا خلاء درونی می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw48",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "BOR",
          "text_fa": "در کنترل خشم یا رفتارهای پرخاشگرانه مشکل جدی دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw49",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "BOR",
          "text_fa": "برای اجتناب از ترک شدن واقعی یا تصوری تلاش شدید می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw50",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "BOR",
          "text_fa": "افراد را کاملاً خوب یا کاملاً بد می‌بیند (تفکر سیاه-سفید)",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw51",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "BOR",
          "text_fa": "رفتارهای خودآزاری یا تهدید به خودکشی دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw52",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "BOR",
          "text_fa": "در موقعیت‌های استرس‌زا دچار تجربیات تجزیه‌ای گذرا می‌شود",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw53",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "BOR",
          "text_fa": "احساسات درونی خود را به شکل‌های جسمانی (دردهای مبهم، خستگی) ابراز می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw54",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "BOR",
          "text_fa": "در درون احساس خشم شدیدی دارد که به سختی کنترل می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw55",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "BOR",
          "text_fa": "روابطش به سرعت و با شدت عاطفی بیش از حد شکل می‌گیرد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw56",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "BOR",
          "text_fa": "هنگام جدایی از افراد مهم دچار اضطراب یا پریشانی شدید می‌شود",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw57",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "BOR",
          "text_fa": "گاهی احساس می‌کند واقعی نیست یا اطرافش واقعی نیست (مسخ شخصیت/واقعیت‌زدایی)",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw58",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "BOR",
          "text_fa": "در هویت و حس پایدار از خود بودن دچار سردرگمی و بی‌ثباتی است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw59",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "BOR",
          "text_fa": "از ترس دلزدگی دیگران، نیازها و احساسات واقعی‌اش را پنهان می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw60",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "BOR",
          "text_fa": "زخم‌های گذشته به سرعت و با شدت دوباره تجربه می‌شوند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw61",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "BOR",
          "text_fa": "رفتارهای مخرب مثل پرخوری، مصرف مواد، خرج بی‌رویه یا رانندگی خطرناک دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw62",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "BOR",
          "text_fa": "پس از احساس طرد شدگی، خشم شدید و ناگهانی را تجربه می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw63",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "ANT",
          "text_fa": "قوانین، هنجارها یا محدودیت‌های اجتماعی را نادیده می‌گیرد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw64",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "ANT",
          "text_fa": "برای رسیدن به اهدافش دیگران را فریب می‌دهد یا دروغ می‌گوید",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw65",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "ANT",
          "text_fa": "بدون احساس گناه یا پشیمانی به دیگران آسیب می‌زند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw66",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "ANT",
          "text_fa": "مسئولیت اعمال و عواقب رفتارش را نمی‌پذیرد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw67",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "ANT",
          "text_fa": "حقوق دیگران را نقض می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw68",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "ANT",
          "text_fa": "رفتارهای بی‌پروا، خطرناک یا مخرب دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw69",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "ANT",
          "text_fa": "تاریخچه‌ای از رفتارهای مشکل‌ساز قبل از سن ۱۵ سالگی دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw70",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "ANT",
          "text_fa": "ثبات شغلی ندارد یا به تعهدات مالی‌اش عمل نمی‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw71",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "ANT",
          "text_fa": "از نظر جنسی رابطه‌های متعدد و بدون تعهد پایدار دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw72",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "ANT",
          "text_fa": "به آسانی دیگران را تحت تأثیر قرار می‌دهد و جذابیت سطحی دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw73",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "ANT",
          "text_fa": "برای آرامش و رفاه دیگران همدلی نشان نمی‌دهد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw74",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "ANT",
          "text_fa": "در لحظه زندگی می‌کند و پیامدهای بلندمدت رفتارش را در نظر نمی‌گیرد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw75",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "ANT",
          "text_fa": "در گذشته دچار مشکلات قانونی یا برخورد با مراجع قانونی شده است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw76",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "ANT",
          "text_fa": "سابقه خشونت فیزیکی به دیگران دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw77",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "ANT",
          "text_fa": "در صورت بروز مشکل، دیگران را مقصر می‌داند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw78",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "ANT",
          "text_fa": "تحریک‌پذیر است و به آسانی به خشم و پرخاش می‌رسد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw79",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "ANT",
          "text_fa": "روابطش با دیگران ابزاری است و از آن‌ها برای رسیدن به هدف استفاده می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw80",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "ANT",
          "text_fa": "به عهد و قول‌هایش وفا نمی‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw81",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PAR",
          "text_fa": "نسبت به انگیزه‌ها و نیات دیگران مشکوک و بدبین است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw82",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PAR",
          "text_fa": "احساس می‌کند دیگران قصد دارند به او آسیب بزنند یا تحقیرش کنند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw83",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PAR",
          "text_fa": "رفتار دشمنانه، تدافعی یا پرخاشگرانه دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw84",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PAR",
          "text_fa": "از افشای اطلاعات شخصی می‌ترسد چون احتمال سوءاستفاده می‌دهد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw85",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PAR",
          "text_fa": "کینه‌توز است و اشتباهات دیگران را به سختی می‌بخشد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw86",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PAR",
          "text_fa": "رویدادهای خنثی را به عنوان تهدید یا توهین علیه خود تفسیر می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw87",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PAR",
          "text_fa": "احساس می‌کند تحت نظر یا مورد بررسی قرار دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw88",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PAR",
          "text_fa": "به وفاداری و قابل اعتماد بودن دوستان و همکاران شک دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw89",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PAR",
          "text_fa": "به سرعت و شدت واکنش نشان می‌دهد اگر احساس کند به او حمله شده",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw90",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PAR",
          "text_fa": "سرزنش دیگران را به جای پذیرش مسئولیت ترجیح می‌دهد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw91",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PAR",
          "text_fa": "تاریخچه‌ای از روابط پرتعارض و مناقشه با افراد مختلف دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw92",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PAR",
          "text_fa": "افکار مکرر درباره توطئه‌ای علیه خودش دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw93",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PAR",
          "text_fa": "اتفاقات تصادفی را نشانه‌ای خاص علیه خودش تفسیر می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw94",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PAR",
          "text_fa": "در مواقع فشار، باورهای گذرای شبه‌سایکوتیک پیدا می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw95",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PAR",
          "text_fa": "روی اشتباهات دیگران تمرکز می‌کند و آن‌ها را در ذهن نگه می‌دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw96",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PAR",
          "text_fa": "نگرانی‌های تکرارشونده‌ای درباره صداقت همسر یا شریک زندگی‌اش دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw97",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PAR",
          "text_fa": "سخنان و رفتارهای دیگران را در بدترین حالت ممکن تفسیر می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw98",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "PAR",
          "text_fa": "در تعاملات اجتماعی بیش از حد گوش‌به‌زنگ و هوشیار است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw99",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "AVD",
          "text_fa": "از تعاملات اجتماعی به دلیل ترس از انتقاد یا رد شدن اجتناب می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw100",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "AVD",
          "text_fa": "احساس ناکافی بودن، ضعف یا حقارت مزمن می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw101",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "AVD",
          "text_fa": "بسیار حساس به انتقاد، رد شدن یا تأیید نشدن است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw102",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "AVD",
          "text_fa": "از موقعیت‌ها یا روابط جدید خودداری می‌کند مگر مطمئن باشد پذیرفته می‌شود",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw103",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "AVD",
          "text_fa": "در موقعیت‌های اجتماعی احساس خجالت، ناراحتی یا اضطراب می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw104",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "AVD",
          "text_fa": "خود را کمتر از دیگران می‌بیند و ارزش اجتماعی خود را دست‌کم می‌گیرد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw105",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "AVD",
          "text_fa": "در جمع از بیان ایده‌هایش می‌ترسد مبادا مورد تمسخر قرار گیرد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw106",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "AVD",
          "text_fa": "از خطرپذیری در زمینه‌های شخصی و اجتماعی پرهیز می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw107",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "AVD",
          "text_fa": "ارتباط با دیگران را تنها در صورت اطمینان از دوست داشته شدن شروع می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw108",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "AVD",
          "text_fa": "دوستی‌های صمیمانه بسیار کمی دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw109",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "AVD",
          "text_fa": "احساس می‌کند بقیه جذاب‌تر، باهوش‌تر یا موفق‌تر از او هستند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw110",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "AVD",
          "text_fa": "در محیط کار به خاطر ترس از شکست یا انتقاد بیش از حد محتاط است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw111",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "AVD",
          "text_fa": "اضطراب اجتماعی مزمنی دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw112",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "AVD",
          "text_fa": "از عقاید و احساسات خود دفاع نمی‌کند چون می‌ترسد دیگران ناراحت شوند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw113",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "AVD",
          "text_fa": "حتی با افرادی که می‌شناسد احساس راحتی کامل ندارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw114",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "AVD",
          "text_fa": "خودانتقادی بسیار شدیدی درباره عملکردش در موقعیت‌های اجتماعی دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw115",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "AVD",
          "text_fa": "برای دیده نشدن و در پس‌زمینه ماندن تلاش می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw116",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "AVD",
          "text_fa": "نگرانی‌های مزمنی درباره احمق یا ناکافی به نظر رسیدن دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw117",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DEP",
          "text_fa": "برای تصمیم‌گیری‌های روزمره نیاز به راهنمایی و تأیید دیگران دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw118",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DEP",
          "text_fa": "از ترک شدن یا تنها ماندن هراس دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw119",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DEP",
          "text_fa": "برای جلب حمایت دیگران با درخواست‌های غیرمعقول موافقت می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw120",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DEP",
          "text_fa": "نیاز زیادی به مراقبت و حمایت دیگران دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw121",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DEP",
          "text_fa": "در شروع کارها یا مدیریت امور به تنهایی احساس درماندگی می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw122",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DEP",
          "text_fa": "پس از پایان رابطه، بلافاصله به دنبال رابطه دیگری برای حمایت می‌گردد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw123",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DEP",
          "text_fa": "برای جلب موافقت دیگران از عقاید یا احساساتش کوتاه می‌آید",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw124",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DEP",
          "text_fa": "اقدامات ناخواسته‌ای انجام می‌دهد فقط برای اینکه تنها نماند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw125",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DEP",
          "text_fa": "نسبت به رها شدن وسواس و نگرانی بیش از حد دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw126",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DEP",
          "text_fa": "در تنهایی احساس شدید ناراحتی یا درماندگی می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw127",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DEP",
          "text_fa": "برای حفظ رابطه هر کاری می‌کند حتی اگر رابطه مضر باشد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw128",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DEP",
          "text_fa": "ابتکار عمل کمی دارد و ترجیح می‌دهد دیگران تصمیم بگیرند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw129",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DEP",
          "text_fa": "احساس می‌کند بدون کسی که مراقبش باشد نمی‌تواند زندگی کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw130",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DEP",
          "text_fa": "در موقعیت‌هایی که باید تنها تصمیم بگیرد مضطرب و سردرگم می‌شود",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw131",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DEP",
          "text_fa": "به خود اجازه نمی‌دهد با افراد مورد اتکا مخالفت کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw132",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DEP",
          "text_fa": "از اظهارنظرهای مستقل که ممکن است منجر به عدم تأیید شود پرهیز می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw133",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "OBS",
          "text_fa": "به نظم، جزئیات، قوانین یا کنترل تمرکز افراطی دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw134",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "OBS",
          "text_fa": "آنقدر درگیر جزئیات می‌شود که هدف اصلی کار از بین می‌رود",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw135",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "OBS",
          "text_fa": "معیارهای کمال‌گرایانه‌ای دارد که مانع اتمام موفق کارها می‌شود",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw136",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "OBS",
          "text_fa": "در انعطاف‌پذیری، سازش یا پذیرش تغییر مشکل دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw137",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "OBS",
          "text_fa": "کار و بهره‌وری را بر استراحت، تفریح و روابط ترجیح می‌دهد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw138",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "OBS",
          "text_fa": "در سپردن کارها به دیگران مشکل دارد مگر دقیقاً طبق دستورالعملش انجام شود",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw139",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "OBS",
          "text_fa": "در هزینه کردن برای خود یا دیگران بیش از حد خسیس است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw140",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "OBS",
          "text_fa": "اشیاء کهنه و بی‌ارزش را به جهت احتمال نیاز در آینده دور نمی‌اندازد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw141",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "OBS",
          "text_fa": "در تصمیم‌گیری دچار تردید مزمن است چون می‌ترسد اشتباه کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw142",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "OBS",
          "text_fa": "بیش از حد وجدان‌گرا و بدون انعطاف اخلاقی است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw143",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "OBS",
          "text_fa": "با بیان احساسات عاطفی گرم و صمیمی مشکل دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw144",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "OBS",
          "text_fa": "رفتارها و آیین‌های تکراری دارد که اگر انجام نشوند مضطرب می‌شود",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw145",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "OBS",
          "text_fa": "می‌خواهد همه چیز درست و دقیق باشد و نقص را تحمل نمی‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw146",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "OBS",
          "text_fa": "مستعد انجام دادن بیش از حد کارها است تا از کامل بودن آن‌ها مطمئن شود",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw147",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "OBS",
          "text_fa": "خودانتقادگری بسیار شدیدی نسبت به اشتباهات کوچکش دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw148",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "OBS",
          "text_fa": "در تصمیم‌گیری بیش از حد تردید دارد و به راحتی نمی‌تواند نتیجه‌گیری کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw149",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DPR",
          "text_fa": "احساس غم، ناامیدی یا یأس مزمن دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw150",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DPR",
          "text_fa": "تصویر منفی، انتقادی یا بی‌ارزش از خود دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw151",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DPR",
          "text_fa": "آینده را تاریک، بی‌امید یا بی‌هدف می‌بیند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw152",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DPR",
          "text_fa": "علاقه یا لذت کمی از فعالیت‌هایی که قبلاً دوست داشت احساس می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw153",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DPR",
          "text_fa": "احساس گناه یا شرم مزمن و مفرط دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw154",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DPR",
          "text_fa": "افکار مکرر درباره مرگ، بی‌ارزشی یا آرزوی نبودن دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw155",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DPR",
          "text_fa": "در خواب دچار مشکل مزمن است (بی‌خوابی یا پرخوابی)",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw156",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DPR",
          "text_fa": "اشتها و وزنش بدون دلیل پزشکی به شکل قابل توجهی تغییر کرده است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw157",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DPR",
          "text_fa": "انرژی پایین یا احساس خستگی مزمن دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw158",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DPR",
          "text_fa": "تمرکز و حافظه‌اش ضعیف شده یا دچار کندی ذهنی است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw159",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DPR",
          "text_fa": "احساس بی‌کفایتی و ناتوانی مداوم دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw160",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DPR",
          "text_fa": "در گذشته دوره‌های افسردگی بالینی داشته است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw161",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DPR",
          "text_fa": "خودانتقادگری شدید و مداوم دارد و به خود بیش از حد سخت می‌گیرد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw162",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DPR",
          "text_fa": "از درد و رنج اجتناب می‌کند حتی اگر این اجتناب مانع رشدش شود",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw163",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DPR",
          "text_fa": "بیشتر اوقات احساس بی‌لذتی (آنهدونی) می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw164",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DPR",
          "text_fa": "دیدگاه بدبینانه‌ای نسبت به زندگی، انسان‌ها و آینده دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw165",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DPR",
          "text_fa": "روابطش با دیگران کیفیت مثبتی ندارد و اغلب نتیجه‌ای جز ناامیدی ندارند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw166",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DPR",
          "text_fa": "حتی در مواقع به‌ظاهر خوش، نمی‌تواند کاملاً احساس شادی و رضایت کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw167",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DPR",
          "text_fa": "غالباً احساس درماندگی آموخته‌شده می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw168",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "DPR",
          "text_fa": "دائم به شکست‌ها و اشتباهات گذشته‌اش فکر می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw169",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "HIS",
          "text_fa": "احساساتش را به شکل اغراق‌آمیز یا نمایشی بیان می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw170",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "HIS",
          "text_fa": "دوست دارد مرکز توجه باشد و اگر نباشد ناراحت می‌شود",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw171",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "HIS",
          "text_fa": "رفتار اغواگرانه یا وسوسه‌انگیزی دارد که برای موقعیت اجتماعی مناسب نیست",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw172",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "HIS",
          "text_fa": "احساسات سطحی و سریعاً تغییرپذیری دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw173",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "HIS",
          "text_fa": "از ظاهر جسمی برای جلب توجه دیگران استفاده می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw174",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "HIS",
          "text_fa": "به راحتی تحت تأثیر دیگران یا محیط قرار می‌گیرد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw175",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "HIS",
          "text_fa": "در بیان احساساتش مبالغه می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw176",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "HIS",
          "text_fa": "به شکل کلی و مبهم صحبت می‌کند، بدون جزئیات دقیق",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw177",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "HIS",
          "text_fa": "روابطش را صمیمی‌تر از آنچه هست می‌بیند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw178",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "HIS",
          "text_fa": "می‌خواهد فوری توجه یا تأیید جلب کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw179",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "HIS",
          "text_fa": "از توجه مثبت دیگران برای تنظیم احساس ارزشمندی‌اش استفاده می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw180",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "HIS",
          "text_fa": "می‌خواهد تصویری هیجان‌انگیز، جذاب یا خاص از خود نشان دهد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw181",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "HIS",
          "text_fa": "درباره بیماری‌ها، مشکلات یا آسیب‌هایش اغراق می‌کند تا توجه جلب کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw182",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "HIS",
          "text_fa": "هنگام بی‌توجهی از طرف دیگران، احساسات شدید مثل خشم یا غم نشان می‌دهد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw183",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "HIS",
          "text_fa": "ظاهر و جذابیت فیزیکی برایش اهمیت بیش از حدی دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw184",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "HIS",
          "text_fa": "سبک ارتباطی تأثیرگذار ولی کم‌عمق دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw185",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "SZD",
          "text_fa": "ارتباط عاطفی محدودی با دیگران دارد یا تمایل کمی به برقراری آن نشان می‌دهد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw186",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "SZD",
          "text_fa": "ترجیح می‌دهد تنها باشد و از بودن در جمع دیگران اجتناب می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw187",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "SZD",
          "text_fa": "بیان هیجانی سرد، فاصله‌دار یا بسیار محدودی دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw188",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "SZD",
          "text_fa": "تجربیات ادراکی یا شناختی غیرمعمول دارد (تفکر جادویی، احساس حضور نیرو یا موجودیت خاص)",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw189",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "SZD",
          "text_fa": "رفتار، ظاهر یا گفتار عجیب، غیرمعمول یا نامتعارف اجتماعی دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw190",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "SZD",
          "text_fa": "در موقعیت‌های اجتماعی احساس بیگانگی شدید می‌کند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw191",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "SZD",
          "text_fa": "روابط اجتماعی نزدیک و گرمی ندارد حتی با اعضای خانواده",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw192",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "SZD",
          "text_fa": "تجربیات تجزیه‌ای یا عجیبی دارد که دیگران آن‌ها را تجربه نمی‌کنند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw193",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "SZD",
          "text_fa": "باورهای عجیب یا تفکر جادویی که با هنجارهای فرهنگی سازگار نیست دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw194",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "SZD",
          "text_fa": "به چیزها یا پدیده‌هایی اهمیت می‌دهد که دیگران بی‌معنا می‌یابند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw195",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "SZD",
          "text_fa": "حس می‌کند رویدادهای خارجی پیام یا معنای ویژه‌ای برای او دارند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw196",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "SZD",
          "text_fa": "گاهی صداها، تصاویر یا احساساتی را تجربه می‌کند که دیگران تأیید نمی‌کنند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw197",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "SZD",
          "text_fa": "تفکر و صحبتش نامنظم، گنگ یا افراطی-انتزاعی است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw198",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "SZD",
          "text_fa": "در ارتباط چشمی، زبان بدن یا لحن گفتار مناسب اجتماعی مشکل دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw199",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "SZD",
          "text_fa": "کناره‌گیری عاطفی عمیقی از دنیای اجتماعی و بین‌فردی دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "sw200",
          "form": "clinician",
          "ageGroup": "default",
          "subscale": "SZD",
          "text_fa": "نگرانی‌های شدیدی درباره مرز میان خود و دیگران یا مرز واقعیت دارد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "تا حدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        }
      ],
      "specialAlert": {
        "subscale": "SZD",
        "threshold": 65,
        "message_fa": "نکته بالینی (اسکیزوئید/اسکیزوتایپال): نمره بالا در این مقیاس نیازمند ارزیابی افتراقی با طیف سایکوتیک و اختلالات نوروتوسعه‌ای است."
      }
    }
  },
  {
    "slug": "talent-personality-battery-14plus",
    "title_fa": "بسته جامع استعداد، شخصیت و هدایت شغلی (۱۴+ سال)",
    "title_en": "Comprehensive Talent, Personality & Career Battery (14+)",
    "description_fa": "مجموعه ۴ آزمون معتبر (DISC، MBTI، هوش‌های گاردنر و مدل هالند — ۱۴۶ سؤال) با امکان اجرای کامل یا تکی و موتور هوشمند پیشنهاد رشته تحصیلی و مسیر شغلی.",
    "description_en": "Integrated 4-test battery (DISC, MBTI, Gardner, Holland RIASEC — 146 items) with career & academic major matching.",
    "instructions_fa": "می‌توانید بسته کامل ۴ آزمون را انجام دهید یا فقط یکی از آزمون‌ها (DISC، MBTI، گاردنر یا هالند) را انتخاب کنید.",
    "instructions_en": "Complete all 4 modules for full career matching, or choose a single module.",
    "schema_json": {
      "slug": "talent-personality-battery-14plus",
      "category": "talent",
      "ageLabel_fa": "۱۴ سال به بالا",
      "ageLabel_en": "Ages 14+",
      "durationMin": 25,
      "icon": "bi-bullseye",
      "accent": "#1A237E",
      "scoringMode": "talent_battery",
      "pageSize": 10,
      "forms": [
        {
          "key": "full",
          "label": "بسته کامل ۴ آزمون (۱۴۶ سؤال)",
          "label_en": "Full 4-test battery (146 items)"
        },
        {
          "key": "disc",
          "label": "فقط آزمون DISC (۲۴ سؤال)",
          "label_en": "DISC only (24 items)"
        },
        {
          "key": "mbti",
          "label": "فقط آزمون MBTI (۴۰ سؤال)",
          "label_en": "MBTI only (40 items)"
        },
        {
          "key": "gardner",
          "label": "فقط هوش‌های گاردنر (۴۰ سؤال)",
          "label_en": "Gardner only (40 items)"
        },
        {
          "key": "holland",
          "label": "فقط علاقه شغلی هالند (۴۲ سؤال)",
          "label_en": "Holland only (42 items)"
        }
      ],
      "ageGroups": [
        {
          "key": "default",
          "label": "۱۴ سال به بالا",
          "label_en": "14+"
        }
      ],
      "subscales": [
        {
          "key": "disc",
          "name": "سبک رفتاری DISC",
          "color": "#F44336",
          "max": 100,
          "maxScore": 100,
          "direction": "direct",
          "levels": []
        },
        {
          "key": "mbti",
          "name": "تیپ شخصیتی MBTI",
          "color": "#7B1FA2",
          "max": 100,
          "maxScore": 100,
          "direction": "direct",
          "levels": []
        },
        {
          "key": "gardner",
          "name": "هوش‌های چندگانه گاردنر",
          "color": "#F57F17",
          "max": 100,
          "maxScore": 100,
          "direction": "direct",
          "levels": []
        },
        {
          "key": "holland",
          "name": "رغبت شغلی هالند",
          "color": "#00695C",
          "max": 100,
          "maxScore": 100,
          "direction": "direct",
          "levels": []
        }
      ],
      "questions": [
        {
          "id": "full-disc-1",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "D",
          "subscale": "disc",
          "text_fa": "در مقابل مخالفت، مواضعم را محکم حفظ می‌کنم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-1",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "D",
          "subscale": "disc",
          "text_fa": "در مقابل مخالفت، مواضعم را محکم حفظ می‌کنم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-2",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "D",
          "subscale": "disc",
          "text_fa": "در چالش‌ها مستقیم و قاطعانه عمل می‌کنم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-2",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "D",
          "subscale": "disc",
          "text_fa": "در چالش‌ها مستقیم و قاطعانه عمل می‌کنم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-3",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "D",
          "subscale": "disc",
          "text_fa": "از رقابت و کسب نتیجه انگیزه می‌گیرم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-3",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "D",
          "subscale": "disc",
          "text_fa": "از رقابت و کسب نتیجه انگیزه می‌گیرم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-4",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "D",
          "subscale": "disc",
          "text_fa": "ترجیح می‌دهم رهبری کنم تا دنباله‌روی",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-4",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "D",
          "subscale": "disc",
          "text_fa": "ترجیح می‌دهم رهبری کنم تا دنباله‌روی",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-5",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "D",
          "subscale": "disc",
          "text_fa": "تصمیمات سریع و قاطع می‌گیرم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-5",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "D",
          "subscale": "disc",
          "text_fa": "تصمیمات سریع و قاطع می‌گیرم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-6",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "D",
          "subscale": "disc",
          "text_fa": "وضعیت موجود را به چالش می‌کشم تا بهبود یابد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-6",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "D",
          "subscale": "disc",
          "text_fa": "وضعیت موجود را به چالش می‌کشم تا بهبود یابد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-7",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "I",
          "subscale": "disc",
          "text_fa": "در جمع پرانرژی و اجتماعی هستم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-7",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "I",
          "subscale": "disc",
          "text_fa": "در جمع پرانرژی و اجتماعی هستم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-8",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "I",
          "subscale": "disc",
          "text_fa": "دیگران را به راحتی متقاعد می‌کنم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-8",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "I",
          "subscale": "disc",
          "text_fa": "دیگران را به راحتی متقاعد می‌کنم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-9",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "I",
          "subscale": "disc",
          "text_fa": "ارتباط‌سازی با آدم‌های جدید برایم لذت‌بخش است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-9",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "I",
          "subscale": "disc",
          "text_fa": "ارتباط‌سازی با آدم‌های جدید برایم لذت‌بخش است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-10",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "I",
          "subscale": "disc",
          "text_fa": "خوش‌بینی و شور در کارهایم موج می‌زند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-10",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "I",
          "subscale": "disc",
          "text_fa": "خوش‌بینی و شور در کارهایم موج می‌زند",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-11",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "I",
          "subscale": "disc",
          "text_fa": "دوست دارم مرکز توجه گروه باشم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-11",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "I",
          "subscale": "disc",
          "text_fa": "دوست دارم مرکز توجه گروه باشم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-12",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "I",
          "subscale": "disc",
          "text_fa": "با احساسات و شهود تصمیم می‌گیرم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-12",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "I",
          "subscale": "disc",
          "text_fa": "با احساسات و شهود تصمیم می‌گیرم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-13",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "S",
          "subscale": "disc",
          "text_fa": "از محیط پایدار و قابل پیش‌بینی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-13",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "S",
          "subscale": "disc",
          "text_fa": "از محیط پایدار و قابل پیش‌بینی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-14",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "S",
          "subscale": "disc",
          "text_fa": "صبور و خونسرد هستم حتی در شرایط فشار",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-14",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "S",
          "subscale": "disc",
          "text_fa": "صبور و خونسرد هستم حتی در شرایط فشار",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-15",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "S",
          "subscale": "disc",
          "text_fa": "به تعهداتم بسیار وفادارم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-15",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "S",
          "subscale": "disc",
          "text_fa": "به تعهداتم بسیار وفادارم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-16",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "S",
          "subscale": "disc",
          "text_fa": "از تغییرات ناگهانی ناراحت می‌شوم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-16",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "S",
          "subscale": "disc",
          "text_fa": "از تغییرات ناگهانی ناراحت می‌شوم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-17",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "S",
          "subscale": "disc",
          "text_fa": "کمک و حمایت از دیگران برایم مهم است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-17",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "S",
          "subscale": "disc",
          "text_fa": "کمک و حمایت از دیگران برایم مهم است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-18",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "S",
          "subscale": "disc",
          "text_fa": "قبل از تصمیم‌گیری همه جوانب را می‌سنجم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-18",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "S",
          "subscale": "disc",
          "text_fa": "قبل از تصمیم‌گیری همه جوانب را می‌سنجم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-19",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "C",
          "subscale": "disc",
          "text_fa": "دقت و کیفیت بالا در کار برایم ضروری است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-19",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "C",
          "subscale": "disc",
          "text_fa": "دقت و کیفیت بالا در کار برایم ضروری است",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-20",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "C",
          "subscale": "disc",
          "text_fa": "از قوانین و استانداردها پیروی می‌کنم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-20",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "C",
          "subscale": "disc",
          "text_fa": "از قوانین و استانداردها پیروی می‌کنم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-21",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "C",
          "subscale": "disc",
          "text_fa": "قبل از شروع، برنامه‌ریزی دقیق می‌کنم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-21",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "C",
          "subscale": "disc",
          "text_fa": "قبل از شروع، برنامه‌ریزی دقیق می‌کنم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-22",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "C",
          "subscale": "disc",
          "text_fa": "اشتباه و بی‌دقتی مرا آزار می‌دهد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-22",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "C",
          "subscale": "disc",
          "text_fa": "اشتباه و بی‌دقتی مرا آزار می‌دهد",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-23",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "C",
          "subscale": "disc",
          "text_fa": "در تحلیل داده و اطلاعات مهارت دارم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-23",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "C",
          "subscale": "disc",
          "text_fa": "در تحلیل داده و اطلاعات مهارت دارم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-disc-24",
          "form": "full",
          "ageGroup": "default",
          "section": "disc",
          "dim": "C",
          "subscale": "disc",
          "text_fa": "کار مستقل و متمرکز را بر کار گروهی ترجیح می‌دهم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "only-disc-24",
          "form": "disc",
          "ageGroup": "default",
          "section": "disc",
          "dim": "C",
          "subscale": "disc",
          "text_fa": "کار مستقل و متمرکز را بر کار گروهی ترجیح می‌دهم",
          "options": [
            {
              "value": 0,
              "label": "اصلاً"
            },
            {
              "value": 1,
              "label": "کمی"
            },
            {
              "value": 2,
              "label": "تاحدی"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "کاملاً"
            }
          ]
        },
        {
          "id": "full-mbti-1",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "EI",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "وقتی خسته هستم معاشرت با دیگران انرژی‌ام را بازمی‌گرداند"
            },
            {
              "value": 1,
              "label": "وقتی خسته هستم تنها بودن انرژی‌ام را بازمی‌گرداند"
            }
          ]
        },
        {
          "id": "only-mbti-1",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "EI",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "وقتی خسته هستم معاشرت با دیگران انرژی‌ام را بازمی‌گرداند"
            },
            {
              "value": 1,
              "label": "وقتی خسته هستم تنها بودن انرژی‌ام را بازمی‌گرداند"
            }
          ]
        },
        {
          "id": "full-mbti-2",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "EI",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "در جمع راحت حرف می‌زنم و با دیگران ارتباط می‌گیرم"
            },
            {
              "value": 1,
              "label": "در جمع بیشتر گوش می‌دهم و مراقب هستم"
            }
          ]
        },
        {
          "id": "only-mbti-2",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "EI",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "در جمع راحت حرف می‌زنم و با دیگران ارتباط می‌گیرم"
            },
            {
              "value": 1,
              "label": "در جمع بیشتر گوش می‌دهم و مراقب هستم"
            }
          ]
        },
        {
          "id": "full-mbti-3",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "EI",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "از کار در گروه‌های بزرگ لذت می‌برم"
            },
            {
              "value": 1,
              "label": "به تنهایی یا در گروه‌های کوچک بهتر کار می‌کنم"
            }
          ]
        },
        {
          "id": "only-mbti-3",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "EI",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "از کار در گروه‌های بزرگ لذت می‌برم"
            },
            {
              "value": 1,
              "label": "به تنهایی یا در گروه‌های کوچک بهتر کار می‌کنم"
            }
          ]
        },
        {
          "id": "full-mbti-4",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "EI",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "در موقعیت‌های جدید سریع با آدم‌های جدید آشنا می‌شوم"
            },
            {
              "value": 1,
              "label": "کمی زمان می‌برد تا با دیگران راحت شوم"
            }
          ]
        },
        {
          "id": "only-mbti-4",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "EI",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "در موقعیت‌های جدید سریع با آدم‌های جدید آشنا می‌شوم"
            },
            {
              "value": 1,
              "label": "کمی زمان می‌برد تا با دیگران راحت شوم"
            }
          ]
        },
        {
          "id": "full-mbti-5",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "EI",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "ایده‌هایم را در گفتگو با دیگران می‌پرورانم"
            },
            {
              "value": 1,
              "label": "ایده‌هایم را در ذهن پردازش می‌کنم قبل از گفتن"
            }
          ]
        },
        {
          "id": "only-mbti-5",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "EI",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "ایده‌هایم را در گفتگو با دیگران می‌پرورانم"
            },
            {
              "value": 1,
              "label": "ایده‌هایم را در ذهن پردازش می‌کنم قبل از گفتن"
            }
          ]
        },
        {
          "id": "full-mbti-6",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "EI",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "دوستان زیادی دارم و روابط متنوع را ترجیح می‌دهم"
            },
            {
              "value": 1,
              "label": "دوستان معدودی دارم ولی رابطه‌ای عمیق‌تر"
            }
          ]
        },
        {
          "id": "only-mbti-6",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "EI",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "دوستان زیادی دارم و روابط متنوع را ترجیح می‌دهم"
            },
            {
              "value": 1,
              "label": "دوستان معدودی دارم ولی رابطه‌ای عمیق‌تر"
            }
          ]
        },
        {
          "id": "full-mbti-7",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "EI",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "محیط‌های شلوغ و پرجنب‌وجوش را دوست دارم"
            },
            {
              "value": 1,
              "label": "محیط‌های آرام و خلوت را ترجیح می‌دهم"
            }
          ]
        },
        {
          "id": "only-mbti-7",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "EI",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "محیط‌های شلوغ و پرجنب‌وجوش را دوست دارم"
            },
            {
              "value": 1,
              "label": "محیط‌های آرام و خلوت را ترجیح می‌دهم"
            }
          ]
        },
        {
          "id": "full-mbti-8",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "EI",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "بعد از یک روز کاری دوست دارم با دوستان بیرون بروم"
            },
            {
              "value": 1,
              "label": "بعد از یک روز کاری دوست دارم خانه استراحت کنم"
            }
          ]
        },
        {
          "id": "only-mbti-8",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "EI",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "بعد از یک روز کاری دوست دارم با دوستان بیرون بروم"
            },
            {
              "value": 1,
              "label": "بعد از یک روز کاری دوست دارم خانه استراحت کنم"
            }
          ]
        },
        {
          "id": "full-mbti-9",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "EI",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "وقتی مشکلی دارم با دیگران صحبت می‌کنم"
            },
            {
              "value": 1,
              "label": "وقتی مشکلی دارم ابتدا خودم فکر می‌کنم"
            }
          ]
        },
        {
          "id": "only-mbti-9",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "EI",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "وقتی مشکلی دارم با دیگران صحبت می‌کنم"
            },
            {
              "value": 1,
              "label": "وقتی مشکلی دارم ابتدا خودم فکر می‌کنم"
            }
          ]
        },
        {
          "id": "full-mbti-10",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "EI",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "از فعالیت‌های اجتماعی و مهمانی‌ها انرژی می‌گیرم"
            },
            {
              "value": 1,
              "label": "فعالیت‌های اجتماعی زیاد برایم خسته‌کننده است"
            }
          ]
        },
        {
          "id": "only-mbti-10",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "EI",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "از فعالیت‌های اجتماعی و مهمانی‌ها انرژی می‌گیرم"
            },
            {
              "value": 1,
              "label": "فعالیت‌های اجتماعی زیاد برایم خسته‌کننده است"
            }
          ]
        },
        {
          "id": "full-mbti-11",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "SN",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "در تصمیم‌گیری به تجربیات واقعی و حقایق موجود تکیه می‌کنم"
            },
            {
              "value": 1,
              "label": "در تصمیم‌گیری به احتمالات و ایده‌های جدید توجه می‌کنم"
            }
          ]
        },
        {
          "id": "only-mbti-11",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "SN",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "در تصمیم‌گیری به تجربیات واقعی و حقایق موجود تکیه می‌کنم"
            },
            {
              "value": 1,
              "label": "در تصمیم‌گیری به احتمالات و ایده‌های جدید توجه می‌کنم"
            }
          ]
        },
        {
          "id": "full-mbti-12",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "SN",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "ترجیح می‌دهم روی مسائل عملی و واقعی فعلی کار کنم"
            },
            {
              "value": 1,
              "label": "ترجیح می‌دهم روی مفاهیم انتزاعی و آینده فکر کنم"
            }
          ]
        },
        {
          "id": "only-mbti-12",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "SN",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "ترجیح می‌دهم روی مسائل عملی و واقعی فعلی کار کنم"
            },
            {
              "value": 1,
              "label": "ترجیح می‌دهم روی مفاهیم انتزاعی و آینده فکر کنم"
            }
          ]
        },
        {
          "id": "full-mbti-13",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "SN",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "جزئیات و مراحل گام‌به‌گام را دنبال می‌کنم"
            },
            {
              "value": 1,
              "label": "ابتدا تصویر کلی و الگوها را می‌بینم"
            }
          ]
        },
        {
          "id": "only-mbti-13",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "SN",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "جزئیات و مراحل گام‌به‌گام را دنبال می‌کنم"
            },
            {
              "value": 1,
              "label": "ابتدا تصویر کلی و الگوها را می‌بینم"
            }
          ]
        },
        {
          "id": "full-mbti-14",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "SN",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "من واقع‌بین و عملی هستم"
            },
            {
              "value": 1,
              "label": "من خیال‌پرداز و آینده‌نگر هستم"
            }
          ]
        },
        {
          "id": "only-mbti-14",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "SN",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "من واقع‌بین و عملی هستم"
            },
            {
              "value": 1,
              "label": "من خیال‌پرداز و آینده‌نگر هستم"
            }
          ]
        },
        {
          "id": "full-mbti-15",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "SN",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "در توصیف تجربه دقیق و با جزئیات توضیح می‌دهم"
            },
            {
              "value": 1,
              "label": "در توصیف تجربه کلی و با تمثیل توضیح می‌دهم"
            }
          ]
        },
        {
          "id": "only-mbti-15",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "SN",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "در توصیف تجربه دقیق و با جزئیات توضیح می‌دهم"
            },
            {
              "value": 1,
              "label": "در توصیف تجربه کلی و با تمثیل توضیح می‌دهم"
            }
          ]
        },
        {
          "id": "full-mbti-16",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "SN",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "بیشتر به آنچه هست توجه می‌کنم"
            },
            {
              "value": 1,
              "label": "بیشتر به آنچه می‌تواند باشد فکر می‌کنم"
            }
          ]
        },
        {
          "id": "only-mbti-16",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "SN",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "بیشتر به آنچه هست توجه می‌کنم"
            },
            {
              "value": 1,
              "label": "بیشتر به آنچه می‌تواند باشد فکر می‌کنم"
            }
          ]
        },
        {
          "id": "full-mbti-17",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "SN",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "دوست دارم دستورالعمل واضح داشته باشم"
            },
            {
              "value": 1,
              "label": "ترجیح می‌دهم آزادی عمل داشته باشم"
            }
          ]
        },
        {
          "id": "only-mbti-17",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "SN",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "دوست دارم دستورالعمل واضح داشته باشم"
            },
            {
              "value": 1,
              "label": "ترجیح می‌دهم آزادی عمل داشته باشم"
            }
          ]
        },
        {
          "id": "full-mbti-18",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "SN",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "حقایق و داده‌های مشخص را ترجیح می‌دهم"
            },
            {
              "value": 1,
              "label": "نظریه‌ها و ایده‌های کلی برایم جذاب‌تر است"
            }
          ]
        },
        {
          "id": "only-mbti-18",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "SN",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "حقایق و داده‌های مشخص را ترجیح می‌دهم"
            },
            {
              "value": 1,
              "label": "نظریه‌ها و ایده‌های کلی برایم جذاب‌تر است"
            }
          ]
        },
        {
          "id": "full-mbti-19",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "SN",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "به تجربه و روش‌های آزموده‌شده اعتماد بیشتری دارم"
            },
            {
              "value": 1,
              "label": "به الهام، شهود و روش‌های جدید اعتماد بیشتری دارم"
            }
          ]
        },
        {
          "id": "only-mbti-19",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "SN",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "به تجربه و روش‌های آزموده‌شده اعتماد بیشتری دارم"
            },
            {
              "value": 1,
              "label": "به الهام، شهود و روش‌های جدید اعتماد بیشتری دارم"
            }
          ]
        },
        {
          "id": "full-mbti-20",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "SN",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "آینده چیزی است که باید برای آن برنامه‌ریزی عملی کرد"
            },
            {
              "value": 1,
              "label": "آینده چیزی پر از امکان و فرصت است"
            }
          ]
        },
        {
          "id": "only-mbti-20",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "SN",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "آینده چیزی است که باید برای آن برنامه‌ریزی عملی کرد"
            },
            {
              "value": 1,
              "label": "آینده چیزی پر از امکان و فرصت است"
            }
          ]
        },
        {
          "id": "full-mbti-21",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "TF",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "در تصمیم‌گیری به منطق و تحلیل عینی تکیه می‌کنم"
            },
            {
              "value": 1,
              "label": "در تصمیم‌گیری به ارزش‌ها و احساسات دیگران توجه می‌کنم"
            }
          ]
        },
        {
          "id": "only-mbti-21",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "TF",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "در تصمیم‌گیری به منطق و تحلیل عینی تکیه می‌کنم"
            },
            {
              "value": 1,
              "label": "در تصمیم‌گیری به ارزش‌ها و احساسات دیگران توجه می‌کنم"
            }
          ]
        },
        {
          "id": "full-mbti-22",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "TF",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "وقتی کسی مشکل دارد راه‌حل عملی پیشنهاد می‌دهم"
            },
            {
              "value": 1,
              "label": "وقتی کسی مشکل دارد ابتدا احساساتش را می‌شنوم"
            }
          ]
        },
        {
          "id": "only-mbti-22",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "TF",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "وقتی کسی مشکل دارد راه‌حل عملی پیشنهاد می‌دهم"
            },
            {
              "value": 1,
              "label": "وقتی کسی مشکل دارد ابتدا احساساتش را می‌شنوم"
            }
          ]
        },
        {
          "id": "full-mbti-23",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "TF",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "در بحث، منطق استدلال برایم مهم‌تر است"
            },
            {
              "value": 1,
              "label": "در بحث، هماهنگی و رابطه برایم مهم‌تر است"
            }
          ]
        },
        {
          "id": "only-mbti-23",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "TF",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "در بحث، منطق استدلال برایم مهم‌تر است"
            },
            {
              "value": 1,
              "label": "در بحث، هماهنگی و رابطه برایم مهم‌تر است"
            }
          ]
        },
        {
          "id": "full-mbti-24",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "TF",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "عدالت برایم مهم‌تر از ملایمت است"
            },
            {
              "value": 1,
              "label": "ملایمت برایم مهم‌تر از عدالت است"
            }
          ]
        },
        {
          "id": "only-mbti-24",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "TF",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "عدالت برایم مهم‌تر از ملایمت است"
            },
            {
              "value": 1,
              "label": "ملایمت برایم مهم‌تر از عدالت است"
            }
          ]
        },
        {
          "id": "full-mbti-25",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "TF",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "انتقاد را اگر درست باشد می‌پذیرم حتی اگر تند باشد"
            },
            {
              "value": 1,
              "label": "دوست دارم انتقاد با احترام بیان شود"
            }
          ]
        },
        {
          "id": "only-mbti-25",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "TF",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "انتقاد را اگر درست باشد می‌پذیرم حتی اگر تند باشد"
            },
            {
              "value": 1,
              "label": "دوست دارم انتقاد با احترام بیان شود"
            }
          ]
        },
        {
          "id": "full-mbti-26",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "TF",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "در ارزیابی ابتدا ضعف‌ها و مشکلات را می‌بینم"
            },
            {
              "value": 1,
              "label": "در ارزیابی ابتدا نقاط قوت را می‌بینم"
            }
          ]
        },
        {
          "id": "only-mbti-26",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "TF",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "در ارزیابی ابتدا ضعف‌ها و مشکلات را می‌بینم"
            },
            {
              "value": 1,
              "label": "در ارزیابی ابتدا نقاط قوت را می‌بینم"
            }
          ]
        },
        {
          "id": "full-mbti-27",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "TF",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "در محیط کار بازدهی و نتیجه برایم اولویت دارد"
            },
            {
              "value": 1,
              "label": "در محیط کار روحیه و رضایت تیم برایم اولویت دارد"
            }
          ]
        },
        {
          "id": "only-mbti-27",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "TF",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "در محیط کار بازدهی و نتیجه برایم اولویت دارد"
            },
            {
              "value": 1,
              "label": "در محیط کار روحیه و رضایت تیم برایم اولویت دارد"
            }
          ]
        },
        {
          "id": "full-mbti-28",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "TF",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "واقعیت را می‌گویم حتی اگر ناراحت‌کننده باشد"
            },
            {
              "value": 1,
              "label": "سعی می‌کنم همه را راضی نگه دارم"
            }
          ]
        },
        {
          "id": "only-mbti-28",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "TF",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "واقعیت را می‌گویم حتی اگر ناراحت‌کننده باشد"
            },
            {
              "value": 1,
              "label": "سعی می‌کنم همه را راضی نگه دارم"
            }
          ]
        },
        {
          "id": "full-mbti-29",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "TF",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "تصمیم خوب تصمیمی است که منطقی و مستدل باشد"
            },
            {
              "value": 1,
              "label": "تصمیم خوب تصمیمی است که به افراد توجه کرده باشد"
            }
          ]
        },
        {
          "id": "only-mbti-29",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "TF",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "تصمیم خوب تصمیمی است که منطقی و مستدل باشد"
            },
            {
              "value": 1,
              "label": "تصمیم خوب تصمیمی است که به افراد توجه کرده باشد"
            }
          ]
        },
        {
          "id": "full-mbti-30",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "TF",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "در مدیریت، انتظارات شفاف و اهداف واضح تعیین می‌کنم"
            },
            {
              "value": 1,
              "label": "در مدیریت، الهام‌بخشی و تشویق را ترجیح می‌دهم"
            }
          ]
        },
        {
          "id": "only-mbti-30",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "TF",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "در مدیریت، انتظارات شفاف و اهداف واضح تعیین می‌کنم"
            },
            {
              "value": 1,
              "label": "در مدیریت، الهام‌بخشی و تشویق را ترجیح می‌دهم"
            }
          ]
        },
        {
          "id": "full-mbti-31",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "JP",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "برنامه مشخص داشتن برایم آرامش‌بخش است"
            },
            {
              "value": 1,
              "label": "منعطف و خودانگیخته بودن را ترجیح می‌دهم"
            }
          ]
        },
        {
          "id": "only-mbti-31",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "JP",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "برنامه مشخص داشتن برایم آرامش‌بخش است"
            },
            {
              "value": 1,
              "label": "منعطف و خودانگیخته بودن را ترجیح می‌دهم"
            }
          ]
        },
        {
          "id": "full-mbti-32",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "JP",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "کارم را زودتر تمام می‌کنم تا فشار نداشته باشم"
            },
            {
              "value": 1,
              "label": "زیر فشار ضرب‌الاجل بهتر کار می‌کنم"
            }
          ]
        },
        {
          "id": "only-mbti-32",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "JP",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "کارم را زودتر تمام می‌کنم تا فشار نداشته باشم"
            },
            {
              "value": 1,
              "label": "زیر فشار ضرب‌الاجل بهتر کار می‌کنم"
            }
          ]
        },
        {
          "id": "full-mbti-33",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "JP",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "محیط کار مرتب و سازمان‌یافته را دوست دارم"
            },
            {
              "value": 1,
              "label": "محیط کار انعطاف‌پذیر و خلاقانه را ترجیح می‌دهم"
            }
          ]
        },
        {
          "id": "only-mbti-33",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "JP",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "محیط کار مرتب و سازمان‌یافته را دوست دارم"
            },
            {
              "value": 1,
              "label": "محیط کار انعطاف‌پذیر و خلاقانه را ترجیح می‌دهم"
            }
          ]
        },
        {
          "id": "full-mbti-34",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "JP",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "در پروژه‌ها از ابتدا برنامه دقیق می‌ریزم"
            },
            {
              "value": 1,
              "label": "با پیشرفت کار تطبیق می‌دهم"
            }
          ]
        },
        {
          "id": "only-mbti-34",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "JP",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "در پروژه‌ها از ابتدا برنامه دقیق می‌ریزم"
            },
            {
              "value": 1,
              "label": "با پیشرفت کار تطبیق می‌دهم"
            }
          ]
        },
        {
          "id": "full-mbti-35",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "JP",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "دوست دارم مسائل زودتر حل و تمام شوند"
            },
            {
              "value": 1,
              "label": "دوست دارم گزینه‌ها باز بمانند تا بیشتر بررسی شود"
            }
          ]
        },
        {
          "id": "only-mbti-35",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "JP",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "دوست دارم مسائل زودتر حل و تمام شوند"
            },
            {
              "value": 1,
              "label": "دوست دارم گزینه‌ها باز بمانند تا بیشتر بررسی شود"
            }
          ]
        },
        {
          "id": "full-mbti-36",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "JP",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "برنامه‌ریزی دقیق قبل از تعطیلات را ترجیح می‌دهم"
            },
            {
              "value": 1,
              "label": "در تعطیلات با جریان پیش می‌روم"
            }
          ]
        },
        {
          "id": "only-mbti-36",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "JP",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "برنامه‌ریزی دقیق قبل از تعطیلات را ترجیح می‌دهم"
            },
            {
              "value": 1,
              "label": "در تعطیلات با جریان پیش می‌روم"
            }
          ]
        },
        {
          "id": "full-mbti-37",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "JP",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "پس از تصمیم‌گیری احساس راحتی و قطعیت دارم"
            },
            {
              "value": 1,
              "label": "پس از تصمیم‌گیری گاهی می‌خواهم گزینه‌ها را بررسی کنم"
            }
          ]
        },
        {
          "id": "only-mbti-37",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "JP",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "پس از تصمیم‌گیری احساس راحتی و قطعیت دارم"
            },
            {
              "value": 1,
              "label": "پس از تصمیم‌گیری گاهی می‌خواهم گزینه‌ها را بررسی کنم"
            }
          ]
        },
        {
          "id": "full-mbti-38",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "JP",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "لیست کارها و برنامه روزانه دارم و از آن پیروی می‌کنم"
            },
            {
              "value": 1,
              "label": "لیست کارها محدودکننده به نظر می‌رسد"
            }
          ]
        },
        {
          "id": "only-mbti-38",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "JP",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "لیست کارها و برنامه روزانه دارم و از آن پیروی می‌کنم"
            },
            {
              "value": 1,
              "label": "لیست کارها محدودکننده به نظر می‌رسد"
            }
          ]
        },
        {
          "id": "full-mbti-39",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "JP",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "در پروژه‌های گروهی نقش‌ها و وظایف را از ابتدا مشخص می‌کنم"
            },
            {
              "value": 1,
              "label": "در پروژه‌ها نقش‌ها به صورت طبیعی شکل می‌گیرد"
            }
          ]
        },
        {
          "id": "only-mbti-39",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "JP",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "در پروژه‌های گروهی نقش‌ها و وظایف را از ابتدا مشخص می‌کنم"
            },
            {
              "value": 1,
              "label": "در پروژه‌ها نقش‌ها به صورت طبیعی شکل می‌گیرد"
            }
          ]
        },
        {
          "id": "full-mbti-40",
          "form": "full",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "JP",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "خریدهایم را از قبل برنامه‌ریزی می‌کنم"
            },
            {
              "value": 1,
              "label": "خریدهایم لحظه‌ای و بر اساس حس است"
            }
          ]
        },
        {
          "id": "only-mbti-40",
          "form": "mbti",
          "ageGroup": "default",
          "section": "mbti",
          "dim": "JP",
          "subscale": "mbti",
          "text_fa": "کدام گزینه بیشتر شما را توصیف می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "خریدهایم را از قبل برنامه‌ریزی می‌کنم"
            },
            {
              "value": 1,
              "label": "خریدهایم لحظه‌ای و بر اساس حس است"
            }
          ]
        },
        {
          "id": "full-gardner-1",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "زبانی",
          "subscale": "gardner",
          "text_fa": "از خواندن کتاب، مقاله و نوشتن لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-1",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "زبانی",
          "subscale": "gardner",
          "text_fa": "از خواندن کتاب، مقاله و نوشتن لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-2",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "زبانی",
          "subscale": "gardner",
          "text_fa": "در بیان ایده‌ها با کلمات مهارت دارم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-2",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "زبانی",
          "subscale": "gardner",
          "text_fa": "در بیان ایده‌ها با کلمات مهارت دارم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-3",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "زبانی",
          "subscale": "gardner",
          "text_fa": "داستان‌گویی، شعر و ادبیات برایم جذاب است",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-3",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "زبانی",
          "subscale": "gardner",
          "text_fa": "داستان‌گویی، شعر و ادبیات برایم جذاب است",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-4",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "زبانی",
          "subscale": "gardner",
          "text_fa": "یادگیری زبان‌های جدید برایم نسبتاً آسان است",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-4",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "زبانی",
          "subscale": "gardner",
          "text_fa": "یادگیری زبان‌های جدید برایم نسبتاً آسان است",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-5",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "زبانی",
          "subscale": "gardner",
          "text_fa": "از بازی‌های کلامی، معما و جدول‌کلمات لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-5",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "زبانی",
          "subscale": "gardner",
          "text_fa": "از بازی‌های کلامی، معما و جدول‌کلمات لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-6",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "منطقی",
          "subscale": "gardner",
          "text_fa": "از حل مسائل ریاضی و منطقی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-6",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "منطقی",
          "subscale": "gardner",
          "text_fa": "از حل مسائل ریاضی و منطقی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-7",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "منطقی",
          "subscale": "gardner",
          "text_fa": "در یافتن الگوها و روابط بین پدیده‌ها مهارت دارم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-7",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "منطقی",
          "subscale": "gardner",
          "text_fa": "در یافتن الگوها و روابط بین پدیده‌ها مهارت دارم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-8",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "منطقی",
          "subscale": "gardner",
          "text_fa": "استدلال منطقی قوی دارم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-8",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "منطقی",
          "subscale": "gardner",
          "text_fa": "استدلال منطقی قوی دارم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-9",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "منطقی",
          "subscale": "gardner",
          "text_fa": "از شطرنج، سودوکو و بازی‌های استراتژیک لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-9",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "منطقی",
          "subscale": "gardner",
          "text_fa": "از شطرنج، سودوکو و بازی‌های استراتژیک لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-10",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "منطقی",
          "subscale": "gardner",
          "text_fa": "به دنبال دلیل و توضیح منطقی برای همه چیز هستم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-10",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "منطقی",
          "subscale": "gardner",
          "text_fa": "به دنبال دلیل و توضیح منطقی برای همه چیز هستم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-11",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "فضایی",
          "subscale": "gardner",
          "text_fa": "از هنر، طراحی و نقشه‌کشی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-11",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "فضایی",
          "subscale": "gardner",
          "text_fa": "از هنر، طراحی و نقشه‌کشی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-12",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "فضایی",
          "subscale": "gardner",
          "text_fa": "مکان‌ها و مسیرها را به خوبی در ذهن نگه می‌دارم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-12",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "فضایی",
          "subscale": "gardner",
          "text_fa": "مکان‌ها و مسیرها را به خوبی در ذهن نگه می‌دارم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-13",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "فضایی",
          "subscale": "gardner",
          "text_fa": "از پازل، ماکت‌سازی و تصویرسازی ذهنی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-13",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "فضایی",
          "subscale": "gardner",
          "text_fa": "از پازل، ماکت‌سازی و تصویرسازی ذهنی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-14",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "فضایی",
          "subscale": "gardner",
          "text_fa": "خیال‌پردازی بصری و تجسم قوی دارم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-14",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "فضایی",
          "subscale": "gardner",
          "text_fa": "خیال‌پردازی بصری و تجسم قوی دارم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-15",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "فضایی",
          "subscale": "gardner",
          "text_fa": "از عکاسی، فیلمسازی یا طراحی گرافیک لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-15",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "فضایی",
          "subscale": "gardner",
          "text_fa": "از عکاسی، فیلمسازی یا طراحی گرافیک لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-16",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "موسیقی",
          "subscale": "gardner",
          "text_fa": "از شنیدن موسیقی یا نواختن ساز لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-16",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "موسیقی",
          "subscale": "gardner",
          "text_fa": "از شنیدن موسیقی یا نواختن ساز لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-17",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "موسیقی",
          "subscale": "gardner",
          "text_fa": "آهنگ‌ها و ملودی‌ها را به راحتی حفظ می‌کنم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-17",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "موسیقی",
          "subscale": "gardner",
          "text_fa": "آهنگ‌ها و ملودی‌ها را به راحتی حفظ می‌کنم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-18",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "موسیقی",
          "subscale": "gardner",
          "text_fa": "ریتم‌ها و الگوهای موسیقی را سریع تشخیص می‌دهم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-18",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "موسیقی",
          "subscale": "gardner",
          "text_fa": "ریتم‌ها و الگوهای موسیقی را سریع تشخیص می‌دهم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-19",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "موسیقی",
          "subscale": "gardner",
          "text_fa": "کار کردن همراه با موسیقی برایم کمک‌کننده است",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-19",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "موسیقی",
          "subscale": "gardner",
          "text_fa": "کار کردن همراه با موسیقی برایم کمک‌کننده است",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-20",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "موسیقی",
          "subscale": "gardner",
          "text_fa": "علاقه به آهنگسازی، خوانندگی یا تنظیم موسیقی دارم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-20",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "موسیقی",
          "subscale": "gardner",
          "text_fa": "علاقه به آهنگسازی، خوانندگی یا تنظیم موسیقی دارم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-21",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "جسمانی",
          "subscale": "gardner",
          "text_fa": "با دست کار کردن و ساختن چیزها برایم لذت‌بخش است",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-21",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "جسمانی",
          "subscale": "gardner",
          "text_fa": "با دست کار کردن و ساختن چیزها برایم لذت‌بخش است",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-22",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "جسمانی",
          "subscale": "gardner",
          "text_fa": "از ورزش، رقص یا فعالیت‌های فیزیکی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-22",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "جسمانی",
          "subscale": "gardner",
          "text_fa": "از ورزش، رقص یا فعالیت‌های فیزیکی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-23",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "جسمانی",
          "subscale": "gardner",
          "text_fa": "یادگیری از طریق تجربه و انجام دادن برایم بهتر است",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-23",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "جسمانی",
          "subscale": "gardner",
          "text_fa": "یادگیری از طریق تجربه و انجام دادن برایم بهتر است",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-24",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "جسمانی",
          "subscale": "gardner",
          "text_fa": "به زبان بدن و حرکات دیگران توجه می‌کنم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-24",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "جسمانی",
          "subscale": "gardner",
          "text_fa": "به زبان بدن و حرکات دیگران توجه می‌کنم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-25",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "جسمانی",
          "subscale": "gardner",
          "text_fa": "هماهنگی حرکتی و تعادل جسمانی خوبی دارم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-25",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "جسمانی",
          "subscale": "gardner",
          "text_fa": "هماهنگی حرکتی و تعادل جسمانی خوبی دارم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-26",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "میان‌فردی",
          "subscale": "gardner",
          "text_fa": "فهمیدن احساسات و انگیزه‌های دیگران برایم آسان است",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-26",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "میان‌فردی",
          "subscale": "gardner",
          "text_fa": "فهمیدن احساسات و انگیزه‌های دیگران برایم آسان است",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-27",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "میان‌فردی",
          "subscale": "gardner",
          "text_fa": "در حل تعارض و میانجیگری مهارت دارم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-27",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "میان‌فردی",
          "subscale": "gardner",
          "text_fa": "در حل تعارض و میانجیگری مهارت دارم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-28",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "میان‌فردی",
          "subscale": "gardner",
          "text_fa": "دوستان زیادی دارم و به راحتی با دیگران آشنا می‌شوم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-28",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "میان‌فردی",
          "subscale": "gardner",
          "text_fa": "دوستان زیادی دارم و به راحتی با دیگران آشنا می‌شوم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-29",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "میان‌فردی",
          "subscale": "gardner",
          "text_fa": "در کارهای گروهی و تیمی عملکرد خوبی دارم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-29",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "میان‌فردی",
          "subscale": "gardner",
          "text_fa": "در کارهای گروهی و تیمی عملکرد خوبی دارم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-30",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "میان‌فردی",
          "subscale": "gardner",
          "text_fa": "از آموزش دادن و راهنمایی دیگران لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-30",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "میان‌فردی",
          "subscale": "gardner",
          "text_fa": "از آموزش دادن و راهنمایی دیگران لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-31",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "درون‌فردی",
          "subscale": "gardner",
          "text_fa": "خودشناسی و فهم احساسات خودم برایم مهم است",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-31",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "درون‌فردی",
          "subscale": "gardner",
          "text_fa": "خودشناسی و فهم احساسات خودم برایم مهم است",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-32",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "درون‌فردی",
          "subscale": "gardner",
          "text_fa": "ترجیح می‌دهم مستقل کار کنم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-32",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "درون‌فردی",
          "subscale": "gardner",
          "text_fa": "ترجیح می‌دهم مستقل کار کنم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-33",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "درون‌فردی",
          "subscale": "gardner",
          "text_fa": "از تأمل، مدیتیشن یا نوشتن درباره افکارم لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-33",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "درون‌فردی",
          "subscale": "gardner",
          "text_fa": "از تأمل، مدیتیشن یا نوشتن درباره افکارم لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-34",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "درون‌فردی",
          "subscale": "gardner",
          "text_fa": "اهداف بلندمدت شخصی مشخصی دارم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-34",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "درون‌فردی",
          "subscale": "gardner",
          "text_fa": "اهداف بلندمدت شخصی مشخصی دارم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-35",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "درون‌فردی",
          "subscale": "gardner",
          "text_fa": "توانایی تنظیم احساسات و کنترل خود را دارم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-35",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "درون‌فردی",
          "subscale": "gardner",
          "text_fa": "توانایی تنظیم احساسات و کنترل خود را دارم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-36",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "طبیعت‌گرا",
          "subscale": "gardner",
          "text_fa": "طبیعت، حیوانات و گیاهان برایم جذاب است",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-36",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "طبیعت‌گرا",
          "subscale": "gardner",
          "text_fa": "طبیعت، حیوانات و گیاهان برایم جذاب است",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-37",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "طبیعت‌گرا",
          "subscale": "gardner",
          "text_fa": "از فعالیت‌های فضای باز (کوهنوردی، کمپینگ) لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-37",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "طبیعت‌گرا",
          "subscale": "gardner",
          "text_fa": "از فعالیت‌های فضای باز (کوهنوردی، کمپینگ) لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-38",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "طبیعت‌گرا",
          "subscale": "gardner",
          "text_fa": "به محیط زیست و مسائل زیست‌محیطی اهمیت می‌دهم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-38",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "طبیعت‌گرا",
          "subscale": "gardner",
          "text_fa": "به محیط زیست و مسائل زیست‌محیطی اهمیت می‌دهم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-39",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "طبیعت‌گرا",
          "subscale": "gardner",
          "text_fa": "جانوران، گیاهان یا پدیده‌های طبیعی را به خوبی می‌شناسم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-39",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "طبیعت‌گرا",
          "subscale": "gardner",
          "text_fa": "جانوران، گیاهان یا پدیده‌های طبیعی را به خوبی می‌شناسم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-gardner-40",
          "form": "full",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "طبیعت‌گرا",
          "subscale": "gardner",
          "text_fa": "از علوم زیست‌شناسی، اکولوژی یا جغرافیا لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "only-gardner-40",
          "form": "gardner",
          "ageGroup": "default",
          "section": "gardner",
          "dim": "طبیعت‌گرا",
          "subscale": "gardner",
          "text_fa": "از علوم زیست‌شناسی، اکولوژی یا جغرافیا لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیلی کم"
            },
            {
              "value": 1,
              "label": "کم"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "زیاد"
            },
            {
              "value": 4,
              "label": "خیلی زیاد"
            }
          ]
        },
        {
          "id": "full-holland-1",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "R",
          "subscale": "holland",
          "text_fa": "از کار با ابزارها، ماشین‌آلات و وسایل مکانیکی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-1",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "R",
          "subscale": "holland",
          "text_fa": "از کار با ابزارها، ماشین‌آلات و وسایل مکانیکی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-2",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "R",
          "subscale": "holland",
          "text_fa": "ترجیح می‌دهم بیرون از دفتر و در فضای باز کار کنم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-2",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "R",
          "subscale": "holland",
          "text_fa": "ترجیح می‌دهم بیرون از دفتر و در فضای باز کار کنم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-3",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "R",
          "subscale": "holland",
          "text_fa": "ساختن، تعمیر یا آماده کردن چیزها برایم لذت‌بخش است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-3",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "R",
          "subscale": "holland",
          "text_fa": "ساختن، تعمیر یا آماده کردن چیزها برایم لذت‌بخش است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-4",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "R",
          "subscale": "holland",
          "text_fa": "علاقه به کارهای فیزیکی، عملی و دستی دارم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-4",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "R",
          "subscale": "holland",
          "text_fa": "علاقه به کارهای فیزیکی، عملی و دستی دارم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-5",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "R",
          "subscale": "holland",
          "text_fa": "از ورزش‌های حرفه‌ای یا آموزش فیزیکی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-5",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "R",
          "subscale": "holland",
          "text_fa": "از ورزش‌های حرفه‌ای یا آموزش فیزیکی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-6",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "R",
          "subscale": "holland",
          "text_fa": "مهارت در کار صنعتی، مکانیک یا الکترونیک برایم جذاب است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-6",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "R",
          "subscale": "holland",
          "text_fa": "مهارت در کار صنعتی، مکانیک یا الکترونیک برایم جذاب است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-7",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "R",
          "subscale": "holland",
          "text_fa": "از فعالیت‌های کشاورزی، باغبانی یا دامپروری لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-7",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "R",
          "subscale": "holland",
          "text_fa": "از فعالیت‌های کشاورزی، باغبانی یا دامپروری لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-8",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "I",
          "subscale": "holland",
          "text_fa": "از انجام تحقیقات علمی یا آزمایش‌های آزمایشگاهی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-8",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "I",
          "subscale": "holland",
          "text_fa": "از انجام تحقیقات علمی یا آزمایش‌های آزمایشگاهی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-9",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "I",
          "subscale": "holland",
          "text_fa": "مسائل پیچیده را دوست دارم تحلیل کنم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-9",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "I",
          "subscale": "holland",
          "text_fa": "مسائل پیچیده را دوست دارم تحلیل کنم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-10",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "I",
          "subscale": "holland",
          "text_fa": "از خواندن مطالب علمی، فناوری و تحقیقاتی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-10",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "I",
          "subscale": "holland",
          "text_fa": "از خواندن مطالب علمی، فناوری و تحقیقاتی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-11",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "I",
          "subscale": "holland",
          "text_fa": "به دنبال پاسخ \"چرا؟\" و \"چگونه؟\" برای هر پدیده هستم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-11",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "I",
          "subscale": "holland",
          "text_fa": "به دنبال پاسخ \"چرا؟\" و \"چگونه؟\" برای هر پدیده هستم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-12",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "I",
          "subscale": "holland",
          "text_fa": "ریاضیات، فیزیک و علوم پایه برایم جذاب است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-12",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "I",
          "subscale": "holland",
          "text_fa": "ریاضیات، فیزیک و علوم پایه برایم جذاب است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-13",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "I",
          "subscale": "holland",
          "text_fa": "از حل پازل‌های پیچیده و مسائل منطقی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-13",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "I",
          "subscale": "holland",
          "text_fa": "از حل پازل‌های پیچیده و مسائل منطقی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-14",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "I",
          "subscale": "holland",
          "text_fa": "کنجکاوی ذاتی درباره نحوه کارکرد پدیده‌ها دارم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-14",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "I",
          "subscale": "holland",
          "text_fa": "کنجکاوی ذاتی درباره نحوه کارکرد پدیده‌ها دارم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-15",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "A",
          "subscale": "holland",
          "text_fa": "از خلق آثار هنری (نقاشی، موسیقی، نوشتن) لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-15",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "A",
          "subscale": "holland",
          "text_fa": "از خلق آثار هنری (نقاشی، موسیقی، نوشتن) لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-16",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "A",
          "subscale": "holland",
          "text_fa": "بیان ایده‌های خلاقانه برایم مهم است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-16",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "A",
          "subscale": "holland",
          "text_fa": "بیان ایده‌های خلاقانه برایم مهم است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-17",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "A",
          "subscale": "holland",
          "text_fa": "از تئاتر، فیلم، ادبیات و هنرهای نمایشی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-17",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "A",
          "subscale": "holland",
          "text_fa": "از تئاتر، فیلم، ادبیات و هنرهای نمایشی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-18",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "A",
          "subscale": "holland",
          "text_fa": "محیط‌های خلاقانه و آزاد برایم مناسب‌تر است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-18",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "A",
          "subscale": "holland",
          "text_fa": "محیط‌های خلاقانه و آزاد برایم مناسب‌تر است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-19",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "A",
          "subscale": "holland",
          "text_fa": "از طراحی گرافیک، مد یا طراحی داخلی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-19",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "A",
          "subscale": "holland",
          "text_fa": "از طراحی گرافیک، مد یا طراحی داخلی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-20",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "A",
          "subscale": "holland",
          "text_fa": "قوانین و ساختارهای سفت و سخت مرا محدود می‌کند",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-20",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "A",
          "subscale": "holland",
          "text_fa": "قوانین و ساختارهای سفت و سخت مرا محدود می‌کند",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-21",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "A",
          "subscale": "holland",
          "text_fa": "از تجربه‌های فرهنگی، هنری و ادبی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-21",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "A",
          "subscale": "holland",
          "text_fa": "از تجربه‌های فرهنگی، هنری و ادبی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-22",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "S",
          "subscale": "holland",
          "text_fa": "از کار با مردم و کمک به آن‌ها لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-22",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "S",
          "subscale": "holland",
          "text_fa": "از کار با مردم و کمک به آن‌ها لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-23",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "S",
          "subscale": "holland",
          "text_fa": "آموزش، مشاوره یا کمک به رشد دیگران برایم رضایت‌بخش است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-23",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "S",
          "subscale": "holland",
          "text_fa": "آموزش، مشاوره یا کمک به رشد دیگران برایم رضایت‌بخش است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-24",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "S",
          "subscale": "holland",
          "text_fa": "از فعالیت‌های داوطلبانه و خیرخواهانه لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-24",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "S",
          "subscale": "holland",
          "text_fa": "از فعالیت‌های داوطلبانه و خیرخواهانه لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-25",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "S",
          "subscale": "holland",
          "text_fa": "از کار در محیط‌های درمانی، آموزشی یا مراقبتی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-25",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "S",
          "subscale": "holland",
          "text_fa": "از کار در محیط‌های درمانی، آموزشی یا مراقبتی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-26",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "S",
          "subscale": "holland",
          "text_fa": "بهبود زندگی دیگران برایم انگیزه‌بخش است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-26",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "S",
          "subscale": "holland",
          "text_fa": "بهبود زندگی دیگران برایم انگیزه‌بخش است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-27",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "S",
          "subscale": "holland",
          "text_fa": "در ارتباط، همدلی و حمایت از دیگران مهارت دارم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-27",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "S",
          "subscale": "holland",
          "text_fa": "در ارتباط، همدلی و حمایت از دیگران مهارت دارم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-28",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "S",
          "subscale": "holland",
          "text_fa": "از فعالیت‌های گروهی، تیمی و اجتماعی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-28",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "S",
          "subscale": "holland",
          "text_fa": "از فعالیت‌های گروهی، تیمی و اجتماعی لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-29",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "E",
          "subscale": "holland",
          "text_fa": "از متقاعد کردن و فروش ایده‌ها یا محصولات لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-29",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "E",
          "subscale": "holland",
          "text_fa": "از متقاعد کردن و فروش ایده‌ها یا محصولات لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-30",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "E",
          "subscale": "holland",
          "text_fa": "رهبری گروه‌ها و مدیریت پروژه‌ها برایم جذاب است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-30",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "E",
          "subscale": "holland",
          "text_fa": "رهبری گروه‌ها و مدیریت پروژه‌ها برایم جذاب است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-31",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "E",
          "subscale": "holland",
          "text_fa": "از مذاکره، رقابت و پیروزی انگیزه می‌گیرم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-31",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "E",
          "subscale": "holland",
          "text_fa": "از مذاکره، رقابت و پیروزی انگیزه می‌گیرم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-32",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "E",
          "subscale": "holland",
          "text_fa": "هدفم دستیابی به موقعیت مدیریتی یا کارآفرینی است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-32",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "E",
          "subscale": "holland",
          "text_fa": "هدفم دستیابی به موقعیت مدیریتی یا کارآفرینی است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-33",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "E",
          "subscale": "holland",
          "text_fa": "از کارآفرینی و تأسیس کسب‌وکار جدید لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-33",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "E",
          "subscale": "holland",
          "text_fa": "از کارآفرینی و تأسیس کسب‌وکار جدید لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-34",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "E",
          "subscale": "holland",
          "text_fa": "در جمع‌های بزرگ سخنرانی و ارائه برایم آسان است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-34",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "E",
          "subscale": "holland",
          "text_fa": "در جمع‌های بزرگ سخنرانی و ارائه برایم آسان است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-35",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "E",
          "subscale": "holland",
          "text_fa": "از بازاریابی، روابط عمومی یا سیاست علاقه دارم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-35",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "E",
          "subscale": "holland",
          "text_fa": "از بازاریابی، روابط عمومی یا سیاست علاقه دارم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-36",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "C",
          "subscale": "holland",
          "text_fa": "کار با داده‌ها، اعداد و اسناد برایم آسان است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-36",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "C",
          "subscale": "holland",
          "text_fa": "کار با داده‌ها، اعداد و اسناد برایم آسان است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-37",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "C",
          "subscale": "holland",
          "text_fa": "از ساختار مشخص و دستورالعمل‌های واضح استفاده می‌کنم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-37",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "C",
          "subscale": "holland",
          "text_fa": "از ساختار مشخص و دستورالعمل‌های واضح استفاده می‌کنم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-38",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "C",
          "subscale": "holland",
          "text_fa": "دقت، نظم و ترتیب در کار برایم بسیار مهم است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-38",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "C",
          "subscale": "holland",
          "text_fa": "دقت، نظم و ترتیب در کار برایم بسیار مهم است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-39",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "C",
          "subscale": "holland",
          "text_fa": "از سازماندهی فایل‌ها، اطلاعات و منابع لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-39",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "C",
          "subscale": "holland",
          "text_fa": "از سازماندهی فایل‌ها، اطلاعات و منابع لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-40",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "C",
          "subscale": "holland",
          "text_fa": "محیط کار منظم و قابل پیش‌بینی را ترجیح می‌دهم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-40",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "C",
          "subscale": "holland",
          "text_fa": "محیط کار منظم و قابل پیش‌بینی را ترجیح می‌دهم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-41",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "C",
          "subscale": "holland",
          "text_fa": "از کار با نرم‌افزارهای حسابداری یا مدیریت داده لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-41",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "C",
          "subscale": "holland",
          "text_fa": "از کار با نرم‌افزارهای حسابداری یا مدیریت داده لذت می‌برم",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "full-holland-42",
          "form": "full",
          "ageGroup": "default",
          "section": "holland",
          "dim": "C",
          "subscale": "holland",
          "text_fa": "پیروی از قوانین و رویه‌های تأیید‌شده برایم راحت است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        },
        {
          "id": "only-holland-42",
          "form": "holland",
          "ageGroup": "default",
          "section": "holland",
          "dim": "C",
          "subscale": "holland",
          "text_fa": "پیروی از قوانین و رویه‌های تأیید‌شده برایم راحت است",
          "options": [
            {
              "value": 0,
              "label": "خیر"
            },
            {
              "value": 1,
              "label": "شاید"
            },
            {
              "value": 2,
              "label": "بله"
            }
          ]
        }
      ],
      "metaTables": {
        "DISC_INFO": {
          "D": {
            "name": "غالب (Dominance)",
            "color": "#F44336",
            "icon": "bi-circle-fill",
            "traits": "قاطع، نتیجه‌محور، رقابت‌جو، مستقیم، کنترل‌گر",
            "strengths": "رهبری، تصمیم‌گیری سریع، مدیریت چالش",
            "challenges": "صبر کم، می‌تواند تند باشد، گاهی بی‌توجه به احساسات دیگران",
            "careers": "مدیریت، کارآفرینی، حقوق، سیاست، سرپرستی",
            "work": "محیط‌های رقابتی با آزادی عمل"
          },
          "I": {
            "name": "تأثیرگذار (Influence)",
            "color": "#FF9800",
            "icon": "bi-circle-fill",
            "traits": "پرشور، اجتماعی، خوش‌بین، متقاعدکننده، خلاق",
            "strengths": "ارتباط‌سازی، انگیزه‌دهی، تیم‌سازی",
            "challenges": "بی‌نظمی، ممکن است بیش از حد خوش‌بین باشد",
            "careers": "فروش، بازاریابی، روابط عمومی، آموزش، مشاوره",
            "work": "محیط‌های اجتماعی و خلاق"
          },
          "S": {
            "name": "ثابت (Steadiness)",
            "color": "#4CAF50",
            "icon": "bi-circle-fill",
            "traits": "صبور، وفادار، تیم‌گرا، همدل، پایدار",
            "strengths": "همکاری، حمایت، ثبات و قابلیت اطمینان",
            "challenges": "مقاومت در برابر تغییر، ممکن است قاطع نباشد",
            "careers": "پرستاری، آموزش، مشاوره، خدمات اجتماعی، منابع انسانی",
            "work": "محیط‌های ساختارمند و حمایتی"
          },
          "C": {
            "name": "وظیفه‌شناس (Conscientiousness)",
            "color": "#2196F3",
            "icon": "bi-circle-fill",
            "traits": "دقیق، تحلیلگر، سیستماتیک، کیفیت‌محور",
            "strengths": "دقت، تحلیل داده، برنامه‌ریزی",
            "challenges": "کمال‌گرایی، ممکن است در تصمیم‌گیری کند باشد",
            "careers": "مهندسی، حسابداری، پژوهش، برنامه‌نویسی، آمار",
            "work": "محیط‌های دقیق و ساختارمند"
          }
        },
        "MBTI_INFO": {
          "INTJ": {
            "name": "معمار",
            "color": "#1A237E",
            "icon": "bi-grid-3x3",
            "desc": "استراتژیست با تفکر مستقل و دید بلندمدت",
            "careers": [
              "مهندسی نرم‌افزار",
              "پژوهش علمی",
              "استراتژی سازمانی",
              "معماری",
              "فلسفه"
            ]
          },
          "INTP": {
            "name": "منطق‌دان",
            "color": "#283593",
            "icon": "bi-binoculars",
            "desc": "نظریه‌پرداز کنجکاو با تحلیل عمیق",
            "careers": [
              "ریاضیات",
              "فیزیک",
              "برنامه‌نویسی",
              "فلسفه",
              "تحقیق"
            ]
          },
          "ENTJ": {
            "name": "فرمانده",
            "color": "#B71C1C",
            "icon": "bi-award",
            "desc": "رهبر قوی با برنامه‌ریزی استراتژیک",
            "careers": [
              "مدیریت اجرایی",
              "کارآفرینی",
              "حقوق",
              "مدیریت پروژه",
              "مشاوره"
            ]
          },
          "ENTP": {
            "name": "مناظره‌گر",
            "color": "#E65100",
            "icon": "bi-lightbulb",
            "desc": "نوآور با تفکر واگرا و علاقه به چالش",
            "careers": [
              "کارآفرینی",
              "قانون",
              "بازاریابی",
              "نوآوری محصول",
              "مشاوره"
            ]
          },
          "INFJ": {
            "name": "مدافع",
            "color": "#4A148C",
            "icon": "bi-stars",
            "desc": "ایده‌آلیست با بینش عمیق به انسان‌ها",
            "careers": [
              "روانشناسی",
              "مشاوره",
              "نویسندگی",
              "آموزش",
              "مددکاری اجتماعی"
            ]
          },
          "INFP": {
            "name": "میانجی",
            "color": "#6A1B9A",
            "icon": "bi-rainbow",
            "desc": "رویاپرداز با ارزش‌های عمیق شخصی",
            "careers": [
              "نویسندگی",
              "هنر",
              "روانشناسی",
              "آموزش",
              "مددکاری"
            ]
          },
          "ENFJ": {
            "name": "قهرمان",
            "color": "#1B5E20",
            "icon": "bi-tree",
            "desc": "رهبر کاریزماتیک با توجه به دیگران",
            "careers": [
              "آموزش",
              "مشاوره",
              "منابع انسانی",
              "روانشناسی",
              "فروش"
            ]
          },
          "ENFP": {
            "name": "قهرمان‌گرا",
            "color": "#2E7D32",
            "icon": "bi-flower2",
            "desc": "پرشور و خلاق با ارتباطات قوی",
            "careers": [
              "بازاریابی",
              "روزنامه‌نگاری",
              "آموزش",
              "هنر",
              "کارآفرینی"
            ]
          },
          "ISTJ": {
            "name": "بازرس",
            "color": "#37474F",
            "icon": "bi-bank",
            "desc": "قابل اطمینان، دقیق و سیستماتیک",
            "careers": [
              "حسابداری",
              "حقوق",
              "مدیریت پروژه",
              "ارتش",
              "مهندسی صنایع"
            ]
          },
          "ISFJ": {
            "name": "مدافع",
            "color": "#455A64",
            "icon": "bi-shield-check",
            "desc": "پشتیبان مراقب با احساس مسئولیت بالا",
            "careers": [
              "پرستاری",
              "آموزش ابتدایی",
              "مددکاری",
              "منابع انسانی",
              "اداری"
            ]
          },
          "ESTJ": {
            "name": "مجری",
            "color": "#BF360C",
            "icon": "bi-clipboard2-pulse",
            "desc": "مدیر سازمان‌یافته با نظم و قوانین",
            "careers": [
              "مدیریت",
              "حقوق",
              "مالی",
              "نظامی",
              "امنیت"
            ]
          },
          "ESFJ": {
            "name": "کنسول",
            "color": "#33691E",
            "icon": "bi-people",
            "desc": "مراقب اجتماعی با خدمت به دیگران",
            "careers": [
              "آموزش",
              "پزشکی",
              "مددکاری",
              "منابع انسانی",
              "مدیریت رویداد"
            ]
          },
          "ISTP": {
            "name": "مجازی‌ساز",
            "color": "#004D40",
            "icon": "bi-tools",
            "desc": "استاد عملی با مهارت‌های فنی",
            "careers": [
              "مهندسی مکانیک",
              "جراحی",
              "الکترونیک",
              "ورزش",
              "مهندسی نرم‌افزار"
            ]
          },
          "ISFP": {
            "name": "ماجراجو",
            "color": "#558B2F",
            "icon": "bi-palette",
            "desc": "هنرمند آرام با حس زیبایی‌شناسی",
            "careers": [
              "هنرهای تجسمی",
              "موسیقی",
              "طراحی مد",
              "درمانگری هنری",
              "پرستاری"
            ]
          },
          "ESTP": {
            "name": "کارآفرین",
            "color": "#E65100",
            "icon": "bi-lightning-charge-fill",
            "desc": "عملگرا با انرژی بالا و ریسک‌پذیری",
            "careers": [
              "کارآفرینی",
              "فروش",
              "ورزش",
              "مدیریت بحران",
              "بازاریابی"
            ]
          },
          "ESFP": {
            "name": "سرگرم‌کننده",
            "color": "#AD1457",
            "icon": "bi-mask",
            "desc": "خودانگیخته با حضور اجتماعی قوی",
            "careers": [
              "هنرهای نمایشی",
              "آموزش",
              "رویداد",
              "فروش",
              "گردشگری"
            ]
          }
        },
        "GARDNER_INFO": {
          "زبانی": {
            "name": "هوش زبانی-کلامی",
            "icon": "bi-journal-text",
            "color": "#1565C0",
            "careers": [
              "نویسندگی",
              "روزنامه‌نگاری",
              "حقوق",
              "آموزش",
              "ترجمه",
              "ادبیات",
              "روابط عمومی"
            ]
          },
          "منطقی": {
            "name": "هوش منطقی-ریاضی",
            "icon": "bi-calculator",
            "color": "#6A1B9A",
            "careers": [
              "ریاضیات",
              "فیزیک",
              "مهندسی",
              "برنامه‌نویسی",
              "حسابداری",
              "آمار",
              "اقتصاد"
            ]
          },
          "فضایی": {
            "name": "هوش فضایی-بصری",
            "icon": "bi-palette",
            "color": "#E65100",
            "careers": [
              "معماری",
              "طراحی گرافیک",
              "نقاشی",
              "مهندسی عمران",
              "طراحی صنعتی",
              "عکاسی"
            ]
          },
          "موسیقی": {
            "name": "هوش موسیقیایی",
            "icon": "bi-music-note-beamed",
            "color": "#1B5E20",
            "careers": [
              "موسیقی",
              "آهنگسازی",
              "صداگذاری",
              "درمان با موسیقی",
              "تهیه‌کنندگی"
            ]
          },
          "جسمانی": {
            "name": "هوش جسمانی-حرکتی",
            "icon": "bi-dribbble",
            "color": "#BF360C",
            "careers": [
              "ورزش حرفه‌ای",
              "رقص",
              "جراحی",
              "فیزیوتراپی",
              "کاردرمانی",
              "تئاتر"
            ]
          },
          "میان‌فردی": {
            "name": "هوش میان‌فردی",
            "icon": "bi-people",
            "color": "#004D40",
            "careers": [
              "مشاوره",
              "روانشناسی",
              "آموزش",
              "مدیریت",
              "فروش",
              "دیپلماسی",
              "منابع انسانی"
            ]
          },
          "درون‌فردی": {
            "name": "هوش درون‌فردی",
            "icon": "bi-peace",
            "color": "#4A148C",
            "careers": [
              "روانشناسی",
              "فلسفه",
              "تحقیق",
              "نویسندگی",
              "کارآفرینی",
              "رهبری سازمانی"
            ]
          },
          "طبیعت‌گرا": {
            "name": "هوش طبیعت‌گرا",
            "icon": "bi-tree",
            "color": "#33691E",
            "careers": [
              "زیست‌شناسی",
              "محیط زیست",
              "کشاورزی",
              "دامپزشکی",
              "اکولوژی",
              "گردشگری طبیعی"
            ]
          }
        },
        "HOLLAND_NAMES": {
          "R": "واقع‌بین",
          "I": "کاوشگر",
          "A": "هنری",
          "S": "اجتماعی",
          "E": "کارآفرین",
          "C": "قراردادی"
        },
        "HOLLAND_COLORS": {
          "R": "#795548",
          "I": "#1565C0",
          "A": "#AD1457",
          "S": "#2E7D32",
          "E": "#E65100",
          "C": "#37474F"
        },
        "CAREER_DB": [
          {
            "name": "مهندسی کامپیوتر و نرم‌افزار",
            "majors": [
              "مهندسی نرم‌افزار",
              "مهندسی کامپیوتر",
              "هوش مصنوعی",
              "علم داده",
              "امنیت سایبری"
            ],
            "jobs": [
              "برنامه‌نویس",
              "مهندس نرم‌افزار",
              "متخصص AI",
              "تحلیل‌گر داده"
            ],
            "h": [
              "I",
              "R",
              "C"
            ],
            "g": [
              "منطقی",
              "فضایی"
            ],
            "m": [
              "INTJ",
              "INTP",
              "ISTJ",
              "ISTP"
            ],
            "d": [
              "C",
              "D"
            ]
          },
          {
            "name": "پزشکی و علوم پزشکی",
            "majors": [
              "پزشکی",
              "داروسازی",
              "دندانپزشکی",
              "پیراپزشکی"
            ],
            "jobs": [
              "پزشک",
              "داروساز",
              "جراح",
              "متخصص"
            ],
            "h": [
              "I",
              "S",
              "R"
            ],
            "g": [
              "منطقی",
              "میان‌فردی"
            ],
            "m": [
              "ISTJ",
              "INTJ",
              "INFJ",
              "ESTJ"
            ],
            "d": [
              "C",
              "S"
            ]
          },
          {
            "name": "روانشناسی و مشاوره",
            "majors": [
              "روانشناسی",
              "مشاوره",
              "روانپزشکی",
              "مددکاری اجتماعی"
            ],
            "jobs": [
              "روانشناس",
              "مشاور",
              "درمانگر",
              "مدد کار"
            ],
            "h": [
              "S",
              "I",
              "A"
            ],
            "g": [
              "میان‌فردی",
              "درون‌فردی"
            ],
            "m": [
              "INFJ",
              "ENFJ",
              "INFP",
              "ENFP"
            ],
            "d": [
              "S",
              "I"
            ]
          },
          {
            "name": "مهندسی و فناوری",
            "majors": [
              "مهندسی مکانیک",
              "مهندسی برق",
              "مهندسی عمران",
              "مهندسی صنایع"
            ],
            "jobs": [
              "مهندس طراح",
              "مهندس صنایع",
              "سرپرست پروژه"
            ],
            "h": [
              "R",
              "I",
              "C"
            ],
            "g": [
              "منطقی",
              "فضایی"
            ],
            "m": [
              "ISTJ",
              "ESTJ",
              "INTJ",
              "ISTP"
            ],
            "d": [
              "C",
              "D"
            ]
          },
          {
            "name": "معماری و طراحی",
            "majors": [
              "معماری",
              "طراحی داخلی",
              "طراحی شهری",
              "طراحی صنعتی"
            ],
            "jobs": [
              "معمار",
              "طراح داخلی",
              "طراح صنعتی"
            ],
            "h": [
              "A",
              "R",
              "I"
            ],
            "g": [
              "فضایی",
              "منطقی"
            ],
            "m": [
              "INTP",
              "ISFP",
              "INFP",
              "INTJ"
            ],
            "d": [
              "C",
              "I"
            ]
          },
          {
            "name": "هنرهای تجسمی و گرافیک",
            "majors": [
              "نقاشی",
              "طراحی گرافیک",
              "انیمیشن",
              "عکاسی",
              "تصویرسازی"
            ],
            "jobs": [
              "طراح گرافیک",
              "هنرمند",
              "انیماتور",
              "عکاس"
            ],
            "h": [
              "A",
              "I",
              "S"
            ],
            "g": [
              "فضایی",
              "درون‌فردی"
            ],
            "m": [
              "ISFP",
              "INFP",
              "ENFP",
              "ISTP"
            ],
            "d": [
              "I",
              "C"
            ]
          },
          {
            "name": "موسیقی و هنرهای نمایشی",
            "majors": [
              "موسیقی",
              "تئاتر",
              "سینما",
              "رقص"
            ],
            "jobs": [
              "نوازنده",
              "بازیگر",
              "کارگردان",
              "آهنگساز"
            ],
            "h": [
              "A",
              "E",
              "S"
            ],
            "g": [
              "موسیقی",
              "جسمانی"
            ],
            "m": [
              "ENFP",
              "ISFP",
              "ENFJ",
              "INFP"
            ],
            "d": [
              "I",
              "S"
            ]
          },
          {
            "name": "ادبیات و زبان‌شناسی",
            "majors": [
              "ادبیات فارسی",
              "زبان انگلیسی",
              "ترجمه",
              "زبان‌شناسی"
            ],
            "jobs": [
              "نویسنده",
              "مترجم",
              "ویراستار",
              "روزنامه‌نگار"
            ],
            "h": [
              "A",
              "I",
              "S"
            ],
            "g": [
              "زبانی",
              "درون‌فردی"
            ],
            "m": [
              "INFJ",
              "INFP",
              "ENFP",
              "INTJ"
            ],
            "d": [
              "C",
              "I"
            ]
          },
          {
            "name": "علوم اقتصاد و مالی",
            "majors": [
              "اقتصاد",
              "مدیریت مالی",
              "حسابداری",
              "بانکداری"
            ],
            "jobs": [
              "تحلیل‌گر مالی",
              "حسابدار",
              "اقتصاددان"
            ],
            "h": [
              "C",
              "E",
              "I"
            ],
            "g": [
              "منطقی",
              "درون‌فردی"
            ],
            "m": [
              "INTJ",
              "ESTJ",
              "ISTJ",
              "ENTJ"
            ],
            "d": [
              "C",
              "D"
            ]
          },
          {
            "name": "مدیریت و کارآفرینی",
            "majors": [
              "مدیریت بازرگانی",
              "MBA",
              "کارآفرینی",
              "مدیریت منابع انسانی"
            ],
            "jobs": [
              "مدیر",
              "کارآفرین",
              "مشاور کسب‌وکار"
            ],
            "h": [
              "E",
              "S",
              "C"
            ],
            "g": [
              "میان‌فردی",
              "درون‌فردی"
            ],
            "m": [
              "ENTJ",
              "ENFJ",
              "ESTJ",
              "ENTP"
            ],
            "d": [
              "D",
              "I"
            ]
          },
          {
            "name": "بازاریابی و تبلیغات",
            "majors": [
              "بازاریابی",
              "روابط عمومی",
              "تبلیغات",
              "ارتباطات"
            ],
            "jobs": [
              "کارشناس بازاریابی",
              "مدیر تبلیغات",
              "برندینگ"
            ],
            "h": [
              "E",
              "A",
              "S"
            ],
            "g": [
              "زبانی",
              "میان‌فردی"
            ],
            "m": [
              "ENFP",
              "ENTJ",
              "ENTP",
              "ESFP"
            ],
            "d": [
              "I",
              "D"
            ]
          },
          {
            "name": "آموزش و تدریس",
            "majors": [
              "علوم تربیتی",
              "آموزش زبان",
              "برنامه‌ریزی آموزشی"
            ],
            "jobs": [
              "معلم",
              "استاد دانشگاه",
              "مدرس",
              "طراح برنامه آموزشی"
            ],
            "h": [
              "S",
              "A",
              "E"
            ],
            "g": [
              "میان‌فردی",
              "زبانی"
            ],
            "m": [
              "ENFJ",
              "INFJ",
              "ESFJ",
              "ENFP"
            ],
            "d": [
              "S",
              "I"
            ]
          },
          {
            "name": "علوم طبیعی و زیست‌شناسی",
            "majors": [
              "زیست‌شناسی",
              "بیوتکنولوژی",
              "ژنتیک",
              "میکروبیولوژی",
              "محیط زیست"
            ],
            "jobs": [
              "محقق",
              "زیست‌شناس",
              "متخصص محیط زیست"
            ],
            "h": [
              "I",
              "R",
              "S"
            ],
            "g": [
              "منطقی",
              "طبیعت‌گرا"
            ],
            "m": [
              "INTP",
              "INTJ",
              "INFJ",
              "ISTP"
            ],
            "d": [
              "C",
              "S"
            ]
          },
          {
            "name": "فیزیک و ریاضیات",
            "majors": [
              "فیزیک",
              "ریاضیات",
              "آمار",
              "علوم شناختی"
            ],
            "jobs": [
              "محقق",
              "داده‌کاو",
              "ریاضیدان",
              "متخصص آمار"
            ],
            "h": [
              "I",
              "C",
              "R"
            ],
            "g": [
              "منطقی",
              "فضایی"
            ],
            "m": [
              "INTP",
              "INTJ",
              "ISTP",
              "ISTJ"
            ],
            "d": [
              "C",
              "I"
            ]
          },
          {
            "name": "حقوق و علوم قضایی",
            "majors": [
              "حقوق",
              "علوم قضایی",
              "حقوق بین‌الملل"
            ],
            "jobs": [
              "وکیل",
              "قاضی",
              "مشاور حقوقی",
              "کارشناس حقوقی"
            ],
            "h": [
              "E",
              "I",
              "C"
            ],
            "g": [
              "زبانی",
              "منطقی"
            ],
            "m": [
              "ENTJ",
              "ESTJ",
              "INTJ",
              "ENTP"
            ],
            "d": [
              "D",
              "C"
            ]
          },
          {
            "name": "علوم اجتماعی و جامعه‌شناسی",
            "majors": [
              "جامعه‌شناسی",
              "علوم سیاسی",
              "روابط بین‌الملل",
              "مطالعات فرهنگی"
            ],
            "jobs": [
              "پژوهشگر اجتماعی",
              "تحلیل‌گر سیاسی",
              "دیپلمات"
            ],
            "h": [
              "S",
              "I",
              "E"
            ],
            "g": [
              "میان‌فردی",
              "زبانی"
            ],
            "m": [
              "ENFJ",
              "INFJ",
              "ENTJ",
              "INFP"
            ],
            "d": [
              "S",
              "I"
            ]
          },
          {
            "name": "گردشگری و هتلداری",
            "majors": [
              "مدیریت گردشگری",
              "هتلداری",
              "برنامه‌ریزی گردشگری"
            ],
            "jobs": [
              "راهنمای گردشگری",
              "مدیر هتل",
              "برگزارکننده تور"
            ],
            "h": [
              "E",
              "S",
              "A"
            ],
            "g": [
              "میان‌فردی",
              "جسمانی"
            ],
            "m": [
              "ESFP",
              "ENFP",
              "ESFJ",
              "ESTP"
            ],
            "d": [
              "I",
              "S"
            ]
          },
          {
            "name": "دامپزشکی و کشاورزی",
            "majors": [
              "دامپزشکی",
              "کشاورزی",
              "زراعت",
              "محیط زیست"
            ],
            "jobs": [
              "دامپزشک",
              "محقق کشاورزی",
              "کارشناس محیط زیست"
            ],
            "h": [
              "R",
              "I",
              "S"
            ],
            "g": [
              "طبیعت‌گرا",
              "منطقی"
            ],
            "m": [
              "ISFJ",
              "ISTP",
              "ISTJ",
              "INFP"
            ],
            "d": [
              "S",
              "C"
            ]
          },
          {
            "name": "ورزش و تربیت بدنی",
            "majors": [
              "تربیت بدنی",
              "علوم ورزشی",
              "فیزیوتراپی",
              "مربیگری"
            ],
            "jobs": [
              "مربی ورزشی",
              "فیزیوتراپیست",
              "متخصص تغذیه ورزشی"
            ],
            "h": [
              "R",
              "S",
              "E"
            ],
            "g": [
              "جسمانی",
              "میان‌فردی"
            ],
            "m": [
              "ESTP",
              "ESFP",
              "ISFP",
              "ISTP"
            ],
            "d": [
              "D",
              "I"
            ]
          },
          {
            "name": "رسانه و ارتباطات",
            "majors": [
              "روزنامه‌نگاری",
              "سینما",
              "رادیو و تلویزیون",
              "ارتباطات رسانه‌ای"
            ],
            "jobs": [
              "خبرنگار",
              "تهیه‌کننده",
              "کارگردان",
              "برنامه‌ساز"
            ],
            "h": [
              "A",
              "E",
              "S"
            ],
            "g": [
              "زبانی",
              "فضایی"
            ],
            "m": [
              "ENFP",
              "ENTP",
              "ESFP",
              "ENTJ"
            ],
            "d": [
              "I",
              "D"
            ]
          }
        ]
      }
    }
  },
  {
    "slug": "royesh-omid-student-assessment",
    "title_fa": "طرح جامع ارزیابی دانش‌آموزی رویش امید (۱۰ تا ۲۰ سال)",
    "title_en": "Royesh Omid Student Assessment Package (Ages 10–20)",
    "description_fa": "بسته ۹۹ سؤالی ویژه دانش‌آموزان و مدارس (چهارم دبستان تا دوازدهم) شامل ارزیابی هوش‌های چندگانه، توانایی شناختی، رغبت شغلی هالند و تیپ شخصیتی MBTI و پنج عامل بزرگ.",
    "description_en": "99-item school assessment package covering Multiple Intelligences, Cognitive Abilities, Holland RIASEC, and MBTI + Big Five.",
    "instructions_fa": "این طرح شامل ۴ بخش پیوسته است (استعداد، توانایی شناختی، رغبت و شخصیت). به همهٔ سؤالات صادقانه پاسخ دهید.",
    "instructions_en": "Complete all 4 sequential sections (Talent, Cognitive Ability, Interest, Personality) honestly.",
    "schema_json": {
      "slug": "royesh-omid-student-assessment",
      "category": "talent",
      "ageLabel_fa": "۱۰ تا ۲۰ سال (مدارس)",
      "ageLabel_en": "Ages 10–20 (Schools)",
      "durationMin": 18,
      "icon": "bi-flower1",
      "accent": "#1a7a2e",
      "scoringMode": "royesh_omid",
      "pageSize": 10,
      "forms": [
        {
          "key": "student",
          "label": "فرم دانش‌آموزی (۱۰ تا ۲۰ سال)",
          "label_en": "Student form (10–20)"
        }
      ],
      "ageGroups": [
        {
          "key": "default",
          "label": "چهارم دبستان تا دوازدهم",
          "label_en": "Grades 4–12"
        }
      ],
      "subscales": [
        {
          "key": "talent",
          "name": "استعداد (هوش چندگانه گاردنر)",
          "color": "#2eaa3f",
          "max": 100,
          "maxScore": 100,
          "direction": "direct",
          "levels": []
        },
        {
          "key": "ability",
          "name": "توانایی‌های شناختی",
          "color": "#2a7abf",
          "max": 100,
          "maxScore": 100,
          "direction": "direct",
          "levels": []
        },
        {
          "key": "interest",
          "name": "رغبت‌سنجی هالند (RIASEC)",
          "color": "#f59e0b",
          "max": 100,
          "maxScore": 100,
          "direction": "direct",
          "levels": []
        },
        {
          "key": "personality",
          "name": "تیپ شخصیتی (MBTI + پنج عامل)",
          "color": "#7c3aed",
          "max": 100,
          "maxScore": 100,
          "direction": "direct",
          "levels": []
        }
      ],
      "questions": [
        {
          "id": "ro-talent-1",
          "form": "student",
          "section": "talent",
          "category": "زبانی-ادبی",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "از خواندن کتاب، داستان و شعر لذت می‌برم.",
          "options": [
            {
              "value": 0,
              "label": "خیلی زیاد"
            },
            {
              "value": 1,
              "label": "زیاد"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "کم"
            }
          ]
        },
        {
          "id": "ro-talent-2",
          "form": "student",
          "section": "talent",
          "category": "زبانی-ادبی",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "می‌توانم افکارم را به‌خوبی با کلمات بیان کنم.",
          "options": [
            {
              "value": 0,
              "label": "بله، عالی"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "نسبتاً"
            },
            {
              "value": 3,
              "label": "خیر"
            }
          ]
        },
        {
          "id": "ro-talent-3",
          "form": "student",
          "section": "talent",
          "category": "زبانی-ادبی",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "کلمات جدید را سریع یاد می‌گیرم و به‌کار می‌برم.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت"
            }
          ]
        },
        {
          "id": "ro-talent-4",
          "form": "student",
          "section": "talent",
          "category": "زبانی-ادبی",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "هنگام نوشتن انشا یا داستان احساس راحتی می‌کنم.",
          "options": [
            {
              "value": 0,
              "label": "خیلی زیاد"
            },
            {
              "value": 1,
              "label": "زیاد"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "کم"
            }
          ]
        },
        {
          "id": "ro-talent-5",
          "form": "student",
          "section": "talent",
          "category": "منطقی-ریاضی",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "حل مسائل ریاضی و منطقی برایم جذاب است.",
          "options": [
            {
              "value": 0,
              "label": "خیلی زیاد"
            },
            {
              "value": 1,
              "label": "زیاد"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "کم"
            }
          ]
        },
        {
          "id": "ro-talent-6",
          "form": "student",
          "section": "talent",
          "category": "منطقی-ریاضی",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "دوست دارم الگو و قانون پشت پدیده‌ها را کشف کنم.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت"
            }
          ]
        },
        {
          "id": "ro-talent-7",
          "form": "student",
          "section": "talent",
          "category": "منطقی-ریاضی",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "می‌توانم اعداد و داده‌ها را در ذهنم پردازش کنم.",
          "options": [
            {
              "value": 0,
              "label": "بله، راحت"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "نسبتاً"
            },
            {
              "value": 3,
              "label": "خیر"
            }
          ]
        },
        {
          "id": "ro-talent-8",
          "form": "student",
          "section": "talent",
          "category": "منطقی-ریاضی",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "از بازی‌های فکری مثل شطرنج یا جدول لذت می‌برم.",
          "options": [
            {
              "value": 0,
              "label": "خیلی زیاد"
            },
            {
              "value": 1,
              "label": "زیاد"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "کم"
            }
          ]
        },
        {
          "id": "ro-talent-9",
          "form": "student",
          "section": "talent",
          "category": "فضایی-بصری",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "از نقاشی، طراحی و ساختن اشکال هندسی لذت می‌برم.",
          "options": [
            {
              "value": 0,
              "label": "خیلی زیاد"
            },
            {
              "value": 1,
              "label": "زیاد"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "کم"
            }
          ]
        },
        {
          "id": "ro-talent-10",
          "form": "student",
          "section": "talent",
          "category": "فضایی-بصری",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "می‌توانم مسیر و نقشه را به‌خوبی در ذهن تصور کنم.",
          "options": [
            {
              "value": 0,
              "label": "بله، عالی"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "نسبتاً"
            },
            {
              "value": 3,
              "label": "خیر"
            }
          ]
        },
        {
          "id": "ro-talent-11",
          "form": "student",
          "section": "talent",
          "category": "فضایی-بصری",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "رنگ‌ها و اشکال توجهم را جلب می‌کنند.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت"
            }
          ]
        },
        {
          "id": "ro-talent-12",
          "form": "student",
          "section": "talent",
          "category": "فضایی-بصری",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "می‌توانم اجسام سه‌بعدی را در ذهن بچرخانم.",
          "options": [
            {
              "value": 0,
              "label": "بله، راحت"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "نسبتاً"
            },
            {
              "value": 3,
              "label": "خیر"
            }
          ]
        },
        {
          "id": "ro-talent-13",
          "form": "student",
          "section": "talent",
          "category": "موسیقایی",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "آهنگ‌ها و ریتم‌ها را سریع حفظ می‌کنم.",
          "options": [
            {
              "value": 0,
              "label": "بله، خیلی سریع"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "نسبتاً"
            },
            {
              "value": 3,
              "label": "خیر"
            }
          ]
        },
        {
          "id": "ro-talent-14",
          "form": "student",
          "section": "talent",
          "category": "موسیقایی",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "اشتباه در نت یا ریتم موسیقی را فوری متوجه می‌شوم.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت"
            }
          ]
        },
        {
          "id": "ro-talent-15",
          "form": "student",
          "section": "talent",
          "category": "موسیقایی",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "دوست دارم آواز بخوانم یا ساز بنوازم.",
          "options": [
            {
              "value": 0,
              "label": "خیلی زیاد"
            },
            {
              "value": 1,
              "label": "زیاد"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "کم"
            }
          ]
        },
        {
          "id": "ro-talent-16",
          "form": "student",
          "section": "talent",
          "category": "جسمی-حرکتی",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "در ورزش، رقص یا فعالیت‌های بدنی توانمند هستم.",
          "options": [
            {
              "value": 0,
              "label": "بله، خیلی"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "نسبتاً"
            },
            {
              "value": 3,
              "label": "خیر"
            }
          ]
        },
        {
          "id": "ro-talent-17",
          "form": "student",
          "section": "talent",
          "category": "جسمی-حرکتی",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "با دست‌هایم می‌توانم چیزهای ظریف بسازم یا تعمیر کنم.",
          "options": [
            {
              "value": 0,
              "label": "بله، راحت"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "نسبتاً"
            },
            {
              "value": 3,
              "label": "خیر"
            }
          ]
        },
        {
          "id": "ro-talent-18",
          "form": "student",
          "section": "talent",
          "category": "جسمی-حرکتی",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "حرکات ورزشی یا رقص را با تماشا یاد می‌گیرم.",
          "options": [
            {
              "value": 0,
              "label": "بله، سریع"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "نسبتاً"
            },
            {
              "value": 3,
              "label": "خیر"
            }
          ]
        },
        {
          "id": "ro-talent-19",
          "form": "student",
          "section": "talent",
          "category": "میان‌فردی",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "دوست دارم با گروه کار کنم و دیگران را هدایت کنم.",
          "options": [
            {
              "value": 0,
              "label": "خیلی زیاد"
            },
            {
              "value": 1,
              "label": "زیاد"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "کم"
            }
          ]
        },
        {
          "id": "ro-talent-20",
          "form": "student",
          "section": "talent",
          "category": "میان‌فردی",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "احساسات دیگران را به‌خوبی درک می‌کنم.",
          "options": [
            {
              "value": 0,
              "label": "بله، خیلی خوب"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "نسبتاً"
            },
            {
              "value": 3,
              "label": "خیر"
            }
          ]
        },
        {
          "id": "ro-talent-21",
          "form": "student",
          "section": "talent",
          "category": "میان‌فردی",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "دوستانم برای مشورت و حل مشکل پیش من می‌آیند.",
          "options": [
            {
              "value": 0,
              "label": "بله، اغلب"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت"
            }
          ]
        },
        {
          "id": "ro-talent-22",
          "form": "student",
          "section": "talent",
          "category": "درون‌فردی",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "احساسات و انگیزه‌های خودم را خوب می‌شناسم.",
          "options": [
            {
              "value": 0,
              "label": "بله، خیلی خوب"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "نسبتاً"
            },
            {
              "value": 3,
              "label": "خیر"
            }
          ]
        },
        {
          "id": "ro-talent-23",
          "form": "student",
          "section": "talent",
          "category": "درون‌فردی",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "هنگام تنهایی بهتر فکر می‌کنم و تمرکز دارم.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت"
            }
          ]
        },
        {
          "id": "ro-talent-24",
          "form": "student",
          "section": "talent",
          "category": "درون‌فردی",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "اهداف بلندمدتم را مشخص کرده‌ام و دنبال می‌کنم.",
          "options": [
            {
              "value": 0,
              "label": "بله، کاملاً"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "نسبتاً"
            },
            {
              "value": 3,
              "label": "خیر"
            }
          ]
        },
        {
          "id": "ro-talent-25",
          "form": "student",
          "section": "talent",
          "category": "طبیعت‌گرایانه",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "از بودن در طبیعت، باغ و محیط‌های سبز لذت می‌برم.",
          "options": [
            {
              "value": 0,
              "label": "خیلی زیاد"
            },
            {
              "value": 1,
              "label": "زیاد"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "کم"
            }
          ]
        },
        {
          "id": "ro-talent-26",
          "form": "student",
          "section": "talent",
          "category": "طبیعت‌گرایانه",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "گونه‌های مختلف گیاهان، حیوانات یا سنگ‌ها را تشخیص می‌دهم.",
          "options": [
            {
              "value": 0,
              "label": "بله، خوب"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "نسبتاً"
            },
            {
              "value": 3,
              "label": "خیر"
            }
          ]
        },
        {
          "id": "ro-talent-27",
          "form": "student",
          "section": "talent",
          "category": "طبیعت‌گرایانه",
          "ageGroup": "default",
          "subscale": "talent",
          "text_fa": "به مسائل محیط‌زیست و حفاظت از طبیعت اهمیت می‌دهم.",
          "options": [
            {
              "value": 0,
              "label": "خیلی زیاد"
            },
            {
              "value": 1,
              "label": "زیاد"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "کم"
            }
          ]
        },
        {
          "id": "ro-ability-1",
          "form": "student",
          "section": "ability",
          "category": "درک مطلب",
          "ageGroup": "default",
          "subscale": "ability",
          "text_fa": "وقتی متنی می‌خوانم، ایده اصلی آن را به‌خوبی درک می‌کنم.",
          "options": [
            {
              "value": 0,
              "label": "همیشه"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت"
            }
          ]
        },
        {
          "id": "ro-ability-2",
          "form": "student",
          "section": "ability",
          "category": "درک مطلب",
          "ageGroup": "default",
          "subscale": "ability",
          "text_fa": "می‌توانم مطلب خوانده‌شده را با کلمات خودم توضیح دهم.",
          "options": [
            {
              "value": 0,
              "label": "بله، راحت"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "نسبتاً"
            },
            {
              "value": 3,
              "label": "خیر"
            }
          ]
        },
        {
          "id": "ro-ability-3",
          "form": "student",
          "section": "ability",
          "category": "درک مطلب",
          "ageGroup": "default",
          "subscale": "ability",
          "text_fa": "بین خواندن و درک کردن مطلب مشکل دارم.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            }
          ]
        },
        {
          "id": "ro-ability-4",
          "form": "student",
          "section": "ability",
          "category": "استدلال",
          "ageGroup": "default",
          "subscale": "ability",
          "text_fa": "در دنباله ۲، ۶، ۱۸، ۵۴ عدد بعدی چیست؟",
          "options": [
            {
              "value": 0,
              "label": "۱۶۲"
            },
            {
              "value": 1,
              "label": "۱۰۸"
            },
            {
              "value": 2,
              "label": "۷۲"
            },
            {
              "value": 3,
              "label": "۹۶"
            }
          ]
        },
        {
          "id": "ro-ability-5",
          "form": "student",
          "section": "ability",
          "category": "استدلال",
          "ageGroup": "default",
          "subscale": "ability",
          "text_fa": "می‌توانم دلیل منطقی پشت یک ادعا را پیدا کنم.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت"
            }
          ]
        },
        {
          "id": "ro-ability-6",
          "form": "student",
          "section": "ability",
          "category": "استدلال",
          "ageGroup": "default",
          "subscale": "ability",
          "text_fa": "اگر A بزرگ‌تر از B و B بزرگ‌تر از C باشد، آیا A از C بزرگ‌تر است؟",
          "options": [
            {
              "value": 0,
              "label": "بله، مطمئناً"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "شاید"
            },
            {
              "value": 3,
              "label": "نه"
            }
          ]
        },
        {
          "id": "ro-ability-7",
          "form": "student",
          "section": "ability",
          "category": "حل مسئله",
          "ageGroup": "default",
          "subscale": "ability",
          "text_fa": "وقتی مشکلی پیش می‌آید، چند راه‌حل متفاوت به ذهنم می‌رسد.",
          "options": [
            {
              "value": 0,
              "label": "همیشه"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت"
            }
          ]
        },
        {
          "id": "ro-ability-8",
          "form": "student",
          "section": "ability",
          "category": "حل مسئله",
          "ageGroup": "default",
          "subscale": "ability",
          "text_fa": "مشکلات پیچیده را به بخش‌های کوچک‌تر تقسیم می‌کنم.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت"
            }
          ]
        },
        {
          "id": "ro-ability-9",
          "form": "student",
          "section": "ability",
          "category": "توجه و تمرکز",
          "ageGroup": "default",
          "subscale": "ability",
          "text_fa": "می‌توانم بیش از ۲۰ دقیقه روی یک موضوع تمرکز کنم.",
          "options": [
            {
              "value": 0,
              "label": "بله، راحت"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "نسبتاً"
            },
            {
              "value": 3,
              "label": "خیر"
            }
          ]
        },
        {
          "id": "ro-ability-10",
          "form": "student",
          "section": "ability",
          "category": "توجه و تمرکز",
          "ageGroup": "default",
          "subscale": "ability",
          "text_fa": "حواسم به‌راحتی پرت می‌شود.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            }
          ]
        },
        {
          "id": "ro-ability-11",
          "form": "student",
          "section": "ability",
          "category": "حافظه",
          "ageGroup": "default",
          "subscale": "ability",
          "text_fa": "مطالب مهم را پس از یک‌بار خواندن به‌خاطر می‌سپارم.",
          "options": [
            {
              "value": 0,
              "label": "بله، عالی"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "نسبتاً"
            },
            {
              "value": 3,
              "label": "خیر"
            }
          ]
        },
        {
          "id": "ro-ability-12",
          "form": "student",
          "section": "ability",
          "category": "حافظه",
          "ageGroup": "default",
          "subscale": "ability",
          "text_fa": "اطلاعات آموخته‌شده را در موقعیت‌های جدید به‌کار می‌برم.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت"
            }
          ]
        },
        {
          "id": "ro-ability-13",
          "form": "student",
          "section": "ability",
          "category": "خلاقیت",
          "ageGroup": "default",
          "subscale": "ability",
          "text_fa": "ایده‌های بدیع و غیرمعمول در ذهنم می‌آید.",
          "options": [
            {
              "value": 0,
              "label": "خیلی زیاد"
            },
            {
              "value": 1,
              "label": "زیاد"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "کم"
            }
          ]
        },
        {
          "id": "ro-ability-14",
          "form": "student",
          "section": "ability",
          "category": "خلاقیت",
          "ageGroup": "default",
          "subscale": "ability",
          "text_fa": "برای یک مشکل می‌توانم راه‌حل‌های خلاقانه و نو پیشنهاد دهم.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت"
            }
          ]
        },
        {
          "id": "ro-ability-15",
          "form": "student",
          "section": "ability",
          "category": "برنامه‌ریزی",
          "ageGroup": "default",
          "subscale": "ability",
          "text_fa": "زمانم را برنامه‌ریزی می‌کنم و به برنامه پایبند هستم.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت"
            }
          ]
        },
        {
          "id": "ro-ability-16",
          "form": "student",
          "section": "ability",
          "category": "برنامه‌ریزی",
          "ageGroup": "default",
          "subscale": "ability",
          "text_fa": "قبل از شروع کار مراحل آن را در ذهن مرور می‌کنم.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت"
            }
          ]
        },
        {
          "id": "ro-ability-17",
          "form": "student",
          "section": "ability",
          "category": "سبک یادگیری",
          "ageGroup": "default",
          "subscale": "ability",
          "text_fa": "بهترین روش یادگیری من کدام است؟",
          "options": [
            {
              "value": 0,
              "label": "دیدن و خواندن"
            },
            {
              "value": 1,
              "label": "شنیدن"
            },
            {
              "value": 2,
              "label": "عمل کردن"
            },
            {
              "value": 3,
              "label": "ترکیبی"
            }
          ]
        },
        {
          "id": "ro-ability-18",
          "form": "student",
          "section": "ability",
          "category": "سبک یادگیری",
          "ageGroup": "default",
          "subscale": "ability",
          "text_fa": "وقتی درس می‌خوانم، از نمودار و تصویر کمک می‌گیرم.",
          "options": [
            {
              "value": 0,
              "label": "همیشه"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "هرگز"
            }
          ]
        },
        {
          "id": "ro-ability-19",
          "form": "student",
          "section": "ability",
          "category": "سرعت پردازش",
          "ageGroup": "default",
          "subscale": "ability",
          "text_fa": "سوالات امتحانی را در زمان مقرر تمام می‌کنم.",
          "options": [
            {
              "value": 0,
              "label": "همیشه"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت"
            }
          ]
        },
        {
          "id": "ro-ability-20",
          "form": "student",
          "section": "ability",
          "category": "سرعت پردازش",
          "ageGroup": "default",
          "subscale": "ability",
          "text_fa": "در محاسبات ذهنی سریع هستم.",
          "options": [
            {
              "value": 0,
              "label": "بله، خیلی"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "نسبتاً"
            },
            {
              "value": 3,
              "label": "خیر"
            }
          ]
        },
        {
          "id": "ro-interest-1",
          "form": "student",
          "section": "interest",
          "category": "واقع‌گرا (R)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "از تعمیر وسایل، ساختن اشیاء و کار با دست لذت می‌برم.",
          "options": [
            {
              "value": 0,
              "label": "خیلی زیاد"
            },
            {
              "value": 1,
              "label": "زیاد"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "کم"
            }
          ]
        },
        {
          "id": "ro-interest-2",
          "form": "student",
          "section": "interest",
          "category": "واقع‌گرا (R)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "دوست دارم با ابزار، ماشین‌آلات یا تجهیزات کار کنم.",
          "options": [
            {
              "value": 0,
              "label": "بله"
            },
            {
              "value": 1,
              "label": "معمولاً"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "نه"
            }
          ]
        },
        {
          "id": "ro-interest-3",
          "form": "student",
          "section": "interest",
          "category": "واقع‌گرا (R)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "به کارهای فنی مثل برق، مکانیک یا کامپیوتر علاقه دارم.",
          "options": [
            {
              "value": 0,
              "label": "خیلی زیاد"
            },
            {
              "value": 1,
              "label": "زیاد"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "کم"
            }
          ]
        },
        {
          "id": "ro-interest-4",
          "form": "student",
          "section": "interest",
          "category": "واقع‌گرا (R)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "ترجیح می‌دهم در فضای باز یا کارگاه کار کنم.",
          "options": [
            {
              "value": 0,
              "label": "بله"
            },
            {
              "value": 1,
              "label": "معمولاً"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "نه"
            }
          ]
        },
        {
          "id": "ro-interest-5",
          "form": "student",
          "section": "interest",
          "category": "پژوهشگر (I)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "از کشف مجهولات علمی و پاسخ به سوالات «چرا» لذت می‌برم.",
          "options": [
            {
              "value": 0,
              "label": "خیلی زیاد"
            },
            {
              "value": 1,
              "label": "زیاد"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "کم"
            }
          ]
        },
        {
          "id": "ro-interest-6",
          "form": "student",
          "section": "interest",
          "category": "پژوهشگر (I)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "دوست دارم آزمایش طراحی کنم و نتایج را تحلیل کنم.",
          "options": [
            {
              "value": 0,
              "label": "بله"
            },
            {
              "value": 1,
              "label": "معمولاً"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "نه"
            }
          ]
        },
        {
          "id": "ro-interest-7",
          "form": "student",
          "section": "interest",
          "category": "پژوهشگر (I)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "مطالعه کتاب‌های علمی برایم جذاب است.",
          "options": [
            {
              "value": 0,
              "label": "خیلی زیاد"
            },
            {
              "value": 1,
              "label": "زیاد"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "کم"
            }
          ]
        },
        {
          "id": "ro-interest-8",
          "form": "student",
          "section": "interest",
          "category": "پژوهشگر (I)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "دوست دارم مسائل پیچیده را به‌صورت مستقل حل کنم.",
          "options": [
            {
              "value": 0,
              "label": "بله"
            },
            {
              "value": 1,
              "label": "معمولاً"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "نه"
            }
          ]
        },
        {
          "id": "ro-interest-9",
          "form": "student",
          "section": "interest",
          "category": "هنری (A)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "از خلق آثار هنری، موسیقی، نوشتن یا بازیگری لذت می‌برم.",
          "options": [
            {
              "value": 0,
              "label": "خیلی زیاد"
            },
            {
              "value": 1,
              "label": "زیاد"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "کم"
            }
          ]
        },
        {
          "id": "ro-interest-10",
          "form": "student",
          "section": "interest",
          "category": "هنری (A)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "ایده‌های خلاقانه‌ام را دوست دارم آزادانه بیان کنم.",
          "options": [
            {
              "value": 0,
              "label": "بله"
            },
            {
              "value": 1,
              "label": "معمولاً"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "نه"
            }
          ]
        },
        {
          "id": "ro-interest-11",
          "form": "student",
          "section": "interest",
          "category": "هنری (A)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "به طراحی، عکاسی یا فیلمسازی علاقه دارم.",
          "options": [
            {
              "value": 0,
              "label": "خیلی زیاد"
            },
            {
              "value": 1,
              "label": "زیاد"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "کم"
            }
          ]
        },
        {
          "id": "ro-interest-12",
          "form": "student",
          "section": "interest",
          "category": "هنری (A)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "محیط‌های آزاد و بدون قانون سخت برایم راحت‌تر است.",
          "options": [
            {
              "value": 0,
              "label": "بله"
            },
            {
              "value": 1,
              "label": "معمولاً"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "نه"
            }
          ]
        },
        {
          "id": "ro-interest-13",
          "form": "student",
          "section": "interest",
          "category": "اجتماعی (S)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "از کمک به دیگران و حل مشکلاتشان لذت می‌برم.",
          "options": [
            {
              "value": 0,
              "label": "خیلی زیاد"
            },
            {
              "value": 1,
              "label": "زیاد"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "کم"
            }
          ]
        },
        {
          "id": "ro-interest-14",
          "form": "student",
          "section": "interest",
          "category": "اجتماعی (S)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "تدریس، آموزش یا مشاوره دادن برایم جذاب است.",
          "options": [
            {
              "value": 0,
              "label": "بله"
            },
            {
              "value": 1,
              "label": "معمولاً"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "نه"
            }
          ]
        },
        {
          "id": "ro-interest-15",
          "form": "student",
          "section": "interest",
          "category": "اجتماعی (S)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "با افراد مختلف به‌راحتی ارتباط برقرار می‌کنم.",
          "options": [
            {
              "value": 0,
              "label": "بله، خیلی راحت"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "نسبتاً"
            },
            {
              "value": 3,
              "label": "خیر"
            }
          ]
        },
        {
          "id": "ro-interest-16",
          "form": "student",
          "section": "interest",
          "category": "اجتماعی (S)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "نگران احساسات و رفاه دیگران هستم.",
          "options": [
            {
              "value": 0,
              "label": "همیشه"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت"
            }
          ]
        },
        {
          "id": "ro-interest-17",
          "form": "student",
          "section": "interest",
          "category": "متهور (E)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "دوست دارم رهبر گروه باشم و تصمیم بگیرم.",
          "options": [
            {
              "value": 0,
              "label": "خیلی زیاد"
            },
            {
              "value": 1,
              "label": "زیاد"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "کم"
            }
          ]
        },
        {
          "id": "ro-interest-18",
          "form": "student",
          "section": "interest",
          "category": "متهور (E)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "از فروش، بازاریابی یا متقاعد کردن دیگران لذت می‌برم.",
          "options": [
            {
              "value": 0,
              "label": "بله"
            },
            {
              "value": 1,
              "label": "معمولاً"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "نه"
            }
          ]
        },
        {
          "id": "ro-interest-19",
          "form": "student",
          "section": "interest",
          "category": "متهور (E)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "در موقعیت‌های رقابتی بهتر عمل می‌کنم.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت"
            }
          ]
        },
        {
          "id": "ro-interest-20",
          "form": "student",
          "section": "interest",
          "category": "متهور (E)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "آینده‌ام را در مدیریت یا کارآفرینی می‌بینم.",
          "options": [
            {
              "value": 0,
              "label": "بله، قطعاً"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "شاید"
            },
            {
              "value": 3,
              "label": "خیر"
            }
          ]
        },
        {
          "id": "ro-interest-21",
          "form": "student",
          "section": "interest",
          "category": "قراردادی (C)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "از کارهای دقیق مثل حسابداری، بایگانی یا داده‌پردازی لذت می‌برم.",
          "options": [
            {
              "value": 0,
              "label": "خیلی زیاد"
            },
            {
              "value": 1,
              "label": "زیاد"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "کم"
            }
          ]
        },
        {
          "id": "ro-interest-22",
          "form": "student",
          "section": "interest",
          "category": "قراردادی (C)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "ترجیح می‌دهم کارم قوانین و دستورالعمل مشخص داشته باشد.",
          "options": [
            {
              "value": 0,
              "label": "بله"
            },
            {
              "value": 1,
              "label": "معمولاً"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "نه"
            }
          ]
        },
        {
          "id": "ro-interest-23",
          "form": "student",
          "section": "interest",
          "category": "قراردادی (C)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "همه چیز را منظم، مرتب و سازماندهی شده نگه می‌دارم.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت"
            }
          ]
        },
        {
          "id": "ro-interest-24",
          "form": "student",
          "section": "interest",
          "category": "قراردادی (C)",
          "ageGroup": "default",
          "subscale": "interest",
          "text_fa": "کار با اعداد، جدول و آمار برایم راحت است.",
          "options": [
            {
              "value": 0,
              "label": "بله، خیلی"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "نسبتاً"
            },
            {
              "value": 3,
              "label": "خیر"
            }
          ]
        },
        {
          "id": "ro-personality-1",
          "form": "student",
          "section": "personality",
          "category": "E/I",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "در جمع‌های شلوغ انرژی می‌گیرم، نه خسته می‌شوم.",
          "options": [
            {
              "value": 0,
              "label": "کاملاً موافق (E)"
            },
            {
              "value": 1,
              "label": "موافق"
            },
            {
              "value": 2,
              "label": "خنثی"
            },
            {
              "value": 3,
              "label": "مخالف (I)"
            }
          ]
        },
        {
          "id": "ro-personality-2",
          "form": "student",
          "section": "personality",
          "category": "E/I",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "ترجیح می‌دهم با جمع زیاد وقت بگذرانم تا تنها باشم.",
          "options": [
            {
              "value": 0,
              "label": "بله (E)"
            },
            {
              "value": 1,
              "label": "بیشتر وقت‌ها"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "نه (I)"
            }
          ]
        },
        {
          "id": "ro-personality-3",
          "form": "student",
          "section": "personality",
          "category": "E/I",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "در موقعیت‌های اجتماعی جدید راحت هستم.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه (E)"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت (I)"
            }
          ]
        },
        {
          "id": "ro-personality-4",
          "form": "student",
          "section": "personality",
          "category": "E/I",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "قبل از صحبت کردن افکارم را در ذهن مرتب می‌کنم.",
          "options": [
            {
              "value": 0,
              "label": "نه، فوری صحبت (E)"
            },
            {
              "value": 1,
              "label": "بیشتر وقت‌ها نه"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "بله، همیشه (I)"
            }
          ]
        },
        {
          "id": "ro-personality-5",
          "form": "student",
          "section": "personality",
          "category": "E/I",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "پس از مهمانی‌های طولانی احساس خستگی می‌کنم.",
          "options": [
            {
              "value": 0,
              "label": "هرگز (E)"
            },
            {
              "value": 1,
              "label": "به ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب (I)"
            }
          ]
        },
        {
          "id": "ro-personality-6",
          "form": "student",
          "section": "personality",
          "category": "S/N",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "به جزئیات و واقعیت‌های ملموس بیشتر توجه می‌کنم.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه (S)"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "نه، کلیات (N)"
            }
          ]
        },
        {
          "id": "ro-personality-7",
          "form": "student",
          "section": "personality",
          "category": "S/N",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "از تجربه‌های عملی بیشتر از نظریه‌ها یاد می‌گیرم.",
          "options": [
            {
              "value": 0,
              "label": "بله (S)"
            },
            {
              "value": 1,
              "label": "بیشتر وقت‌ها"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "نه، نظریه (N)"
            }
          ]
        },
        {
          "id": "ro-personality-8",
          "form": "student",
          "section": "personality",
          "category": "S/N",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "وقتی داستانی می‌خوانم به معنای پنهان آن فکر می‌کنم.",
          "options": [
            {
              "value": 0,
              "label": "نه، ظاهر مهم‌تر (S)"
            },
            {
              "value": 1,
              "label": "بیشتر وقت‌ها نه"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "بله، همیشه (N)"
            }
          ]
        },
        {
          "id": "ro-personality-9",
          "form": "student",
          "section": "personality",
          "category": "S/N",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "ترجیح می‌دهم کار آشنا و مطمئن انجام دهم.",
          "options": [
            {
              "value": 0,
              "label": "بله (S)"
            },
            {
              "value": 1,
              "label": "بیشتر وقت‌ها"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "نه، نو و خلاقانه (N)"
            }
          ]
        },
        {
          "id": "ro-personality-10",
          "form": "student",
          "section": "personality",
          "category": "S/N",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "آینده و امکانات نامعلوم هیجان‌زده‌ام می‌کند.",
          "options": [
            {
              "value": 0,
              "label": "نه (S)"
            },
            {
              "value": 1,
              "label": "به ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "بله، خیلی (N)"
            }
          ]
        },
        {
          "id": "ro-personality-11",
          "form": "student",
          "section": "personality",
          "category": "T/F",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "وقتی تصمیم می‌گیرم منطق برایم مهم‌تر از احساس است.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه (T)"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "نه، احساس (F)"
            }
          ]
        },
        {
          "id": "ro-personality-12",
          "form": "student",
          "section": "personality",
          "category": "T/F",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "ترجیح می‌دهم انتقاد صادقانه بشنوم تا تعریف بی‌اساس.",
          "options": [
            {
              "value": 0,
              "label": "بله (T)"
            },
            {
              "value": 1,
              "label": "معمولاً"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "نه (F)"
            }
          ]
        },
        {
          "id": "ro-personality-13",
          "form": "student",
          "section": "personality",
          "category": "T/F",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "وقتی کسی ناراحت است، اول دلیل را می‌پرسم نه احساساتش را.",
          "options": [
            {
              "value": 0,
              "label": "بله (T)"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "نه، احساساتش (F)"
            }
          ]
        },
        {
          "id": "ro-personality-14",
          "form": "student",
          "section": "personality",
          "category": "T/F",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "انصاف و برابری برایم مهم‌تر از همدلی است.",
          "options": [
            {
              "value": 0,
              "label": "بله (T)"
            },
            {
              "value": 1,
              "label": "معمولاً"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "نه (F)"
            }
          ]
        },
        {
          "id": "ro-personality-15",
          "form": "student",
          "section": "personality",
          "category": "T/F",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "در بحث‌ها سعی می‌کنم احساساتم را کنار بگذارم.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه (T)"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "نه (F)"
            }
          ]
        },
        {
          "id": "ro-personality-16",
          "form": "student",
          "section": "personality",
          "category": "J/P",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "ترجیح می‌دهم برنامه مشخص داشته باشم و از آن پیروی کنم.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه (J)"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "نه (P)"
            }
          ]
        },
        {
          "id": "ro-personality-17",
          "form": "student",
          "section": "personality",
          "category": "J/P",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "تصمیم‌گیری زودهنگام برایم آرامش‌بخش است.",
          "options": [
            {
              "value": 0,
              "label": "بله (J)"
            },
            {
              "value": 1,
              "label": "معمولاً"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "نه، ترجیح انعطاف (P)"
            }
          ]
        },
        {
          "id": "ro-personality-18",
          "form": "student",
          "section": "personality",
          "category": "J/P",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "دوست دارم کارها را قبل از موعد تمام کنم.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه (J)"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "نه (P)"
            }
          ]
        },
        {
          "id": "ro-personality-19",
          "form": "student",
          "section": "personality",
          "category": "J/P",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "تغییر برنامه آخرین لحظه‌ای ناراحتم می‌کند.",
          "options": [
            {
              "value": 0,
              "label": "بله، خیلی (J)"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "نه، اشکالی ندارد (P)"
            }
          ]
        },
        {
          "id": "ro-personality-20",
          "form": "student",
          "section": "personality",
          "category": "J/P",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "ترجیح می‌دهم گزینه‌ها باز باشند تا بتوانم تغییر دهم.",
          "options": [
            {
              "value": 0,
              "label": "نه، قطعیت (J)"
            },
            {
              "value": 1,
              "label": "معمولاً نه"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "بله، همیشه (P)"
            }
          ]
        },
        {
          "id": "ro-personality-21",
          "form": "student",
          "section": "personality",
          "category": "ثبات هیجانی",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "در موقعیت‌های استرس‌زا آرام و متعادل می‌مانم.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت"
            }
          ]
        },
        {
          "id": "ro-personality-22",
          "form": "student",
          "section": "personality",
          "category": "ثبات هیجانی",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "نگرانی‌هایم بر کیفیت خواب و زندگی‌ام تأثیر می‌گذارند.",
          "options": [
            {
              "value": 0,
              "label": "هرگز"
            },
            {
              "value": 1,
              "label": "به ندرت"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "اغلب"
            }
          ]
        },
        {
          "id": "ro-personality-23",
          "form": "student",
          "section": "personality",
          "category": "وظیفه‌شناسی",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "تکالیف و وظایفم را همیشه به موقع انجام می‌دهم.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت"
            }
          ]
        },
        {
          "id": "ro-personality-24",
          "form": "student",
          "section": "personality",
          "category": "وظیفه‌شناسی",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "به‌دقت کارها را بررسی می‌کنم تا اشتباهی نباشد.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت"
            }
          ]
        },
        {
          "id": "ro-personality-25",
          "form": "student",
          "section": "personality",
          "category": "توافق‌پذیری",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "با دیگران مهربان، دلسوز و همکار هستم.",
          "options": [
            {
              "value": 0,
              "label": "بله، خیلی"
            },
            {
              "value": 1,
              "label": "بله"
            },
            {
              "value": 2,
              "label": "نسبتاً"
            },
            {
              "value": 3,
              "label": "خیر"
            }
          ]
        },
        {
          "id": "ro-personality-26",
          "form": "student",
          "section": "personality",
          "category": "توافق‌پذیری",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "از کمک به غریبه‌ها و افراد نیازمند لذت می‌برم.",
          "options": [
            {
              "value": 0,
              "label": "بله، همیشه"
            },
            {
              "value": 1,
              "label": "اغلب"
            },
            {
              "value": 2,
              "label": "گاهی"
            },
            {
              "value": 3,
              "label": "به ندرت"
            }
          ]
        },
        {
          "id": "ro-personality-27",
          "form": "student",
          "section": "personality",
          "category": "گشودگی",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "به تجربه‌های جدید، فرهنگ‌ها و ایده‌های نو علاقه دارم.",
          "options": [
            {
              "value": 0,
              "label": "خیلی زیاد"
            },
            {
              "value": 1,
              "label": "زیاد"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "کم"
            }
          ]
        },
        {
          "id": "ro-personality-28",
          "form": "student",
          "section": "personality",
          "category": "گشودگی",
          "ageGroup": "default",
          "subscale": "personality",
          "text_fa": "از هنر، فلسفه یا موضوعات انتزاعی لذت می‌برم.",
          "options": [
            {
              "value": 0,
              "label": "خیلی زیاد"
            },
            {
              "value": 1,
              "label": "زیاد"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "کم"
            }
          ]
        }
      ],
      "metaTables": {
        "MBTI_NAMES": {
          "INTJ": "معمار",
          "INTP": "منطق‌دان",
          "ENTJ": "فرمانده",
          "ENTP": "نوآور",
          "INFJ": "مشاور",
          "INFP": "میانجی",
          "ENFJ": "قهرمان",
          "ENFP": "مبلّغ",
          "ISTJ": "لجستیکر",
          "ISFJ": "مدافع",
          "ESTJ": "مدیر",
          "ESFJ": "کنسول",
          "ISTP": "فیزیکدان مجازی",
          "ISFP": "ماجراجو",
          "ESTP": "کارآفرین",
          "ESFP": "سرگرم‌کننده"
        },
        "MBTI_DESCS": {
          "INTJ": "افرادی با تفکر استراتژیک و اهداف بلندمدت. مستقل، خلاق و قاطع. علاقه‌مند به برنامه‌ریزی و اجرای ایده‌های نوآورانه.",
          "INTP": "کاوشگران ایده‌های پیچیده. منطقی، کنجکاو و مستقل. از حل مسائل نظری لذت می‌برند.",
          "ENTJ": "رهبران طبیعی با اعتمادبه‌نفس بالا. تصمیم‌گیر، سازمان‌یافته و هدفمند.",
          "ENTP": "کارآفرینان ایده‌پرداز. سریع‌الذهن، جسور و علاقه‌مند به بحث و چالش فکری.",
          "INFJ": "ایده‌آلیست‌های آرمان‌گرا. دلسوز، متعهد و بینشمند با ارزش‌های عمیق.",
          "INFP": "شاعر درون. پر از ارزش‌های درونی، همدلی و خلاقیت. جویای معنا.",
          "ENFJ": "رهبران الهام‌بخش. گرم، قاطع و مشتاق رشد و توسعه دیگران.",
          "ENFP": "پرشور و خلاق. با انرژی بالا، دوستانه و مشتاق کشف امکانات جدید.",
          "ISTJ": "کارکنان مطمئن. دقیق، وظیفه‌شناس، صادق و منطقی.",
          "ISFJ": "مدافع آرام. محبت‌آمیز، مسئولیت‌پذیر و دلسوز برای دیگران.",
          "ESTJ": "سازمان‌دهنده ماهر. عملی، قاطع و علاقه‌مند به نظم و مدیریت.",
          "ESFJ": "مراقبت‌کننده جامعه. مهربان، وفادار و مشتاق کمک به دیگران.",
          "ISTP": "مکانیک ماهر. مشاهده‌گر، منطقی و علاقه‌مند به فهمیدن چگونگی کارکرد اشیاء.",
          "ISFP": "هنرمند آرام. انعطاف‌پذیر، دلسوز و خلاق با ارزش‌های درونی قوی.",
          "ESTP": "کارآفرین پرانرژی. خودانگیخته، مستقیم و علاقه‌مند به لحظه حال.",
          "ESFP": "سرگرم‌کننده محبوب. خودجوش، پرانرژی و علاقه‌مند به زندگی جمعی."
        },
        "INTEREST_CAREERS": {
          "واقع‌گرا (R)": [
            "مهندسی",
            "معماری",
            "مکانیک",
            "کشاورزی",
            "پزشکی عملی"
          ],
          "پژوهشگر (I)": [
            "علوم پایه",
            "پزشکی",
            "داروسازی",
            "فناوری",
            "تحقیق"
          ],
          "هنری (A)": [
            "طراحی",
            "موسیقی",
            "ادبیات",
            "معماری",
            "فیلمسازی"
          ],
          "اجتماعی (S)": [
            "تدریس",
            "مشاوره",
            "روانشناسی",
            "کار اجتماعی",
            "پرستاری"
          ],
          "متهور (E)": [
            "مدیریت",
            "بازاریابی",
            "حقوق",
            "سیاست",
            "کسب‌وکار"
          ],
          "قراردادی (C)": [
            "حسابداری",
            "امور اداری",
            "آمار",
            "مدیریت اطلاعات",
            "بانکداری"
          ]
        },
        "TALENT_RECOMMENDATIONS": {
          "زبانی-ادبی": [
            "شرکت در مسابقات انشا",
            "خواندن کتاب‌های ادبی",
            "یادگیری زبان خارجی",
            "نوشتن وبلاگ یا دفترچه"
          ],
          "منطقی-ریاضی": [
            "المپیاد ریاضی",
            "برنامه‌نویسی",
            "شطرنج",
            "حل جدول"
          ],
          "فضایی-بصری": [
            "نقاشی و طراحی",
            "رباتیک",
            "معماری مدل",
            "عکاسی"
          ],
          "موسیقایی": [
            "آموزش ساز",
            "شرکت در گروه سرود",
            "ترکیب موسیقی"
          ],
          "جسمی-حرکتی": [
            "ورزش تیمی",
            "دانس",
            "هنرهای رزمی",
            "جیمناستیک"
          ],
          "میان‌فردی": [
            "رهبری گروه",
            "کار داوطلبانه",
            "مذاکره و ارتباط‌گری"
          ],
          "درون‌فردی": [
            "یوگا",
            "خودنگاری",
            "مدیتیشن",
            "هدف‌گذاری شخصی"
          ],
          "طبیعت‌گرایانه": [
            "باغبانی",
            "پرنده‌نگری",
            "کمپینگ",
            "آزمایشگاه علوم"
          ]
        }
      }
    }
  },
  {
    "slug": "sahebi-couple-compatibility",
    "title_fa": "مقیاس سازگاری زوجین و نیازهای اساسی (دکتر صاحبی)",
    "title_en": "Sahebi Couple Compatibility & Basic Needs Scale",
    "description_fa": "ارزیابی ۲۵ سؤالی ۵ نیاز اساسی تئوری انتخاب (محبت، بقا، آزادی، قدرت و تفریح) با قابلیت «کد زوج» برای تطبیق خودکار پروفایل زن و مرد و نمودار رادار مقایسه‌ای.",
    "description_en": "25-item Choice Theory basic needs assessment with Couple Code matching and dual radar comparison.",
    "instructions_fa": "برای مقایسهٔ خودکار نیمرخ زوجین، هر دو نفر هنگام تکمیل فرم یک «کد زوج» یکسان وارد کنند تا درصد سازگاری و نمودار رادار مقایسه‌ای دو نفر ساخته شود.",
    "instructions_en": "Enter the same Couple Code for both partners to automatically compute compatibility percentage and dual radar comparison.",
    "schema_json": {
      "slug": "sahebi-couple-compatibility",
      "category": "couple",
      "ageLabel_fa": "زوجین و پیش از ازدواج",
      "ageLabel_en": "Couples & Premarital",
      "durationMin": 7,
      "icon": "bi-heart-pulse",
      "accent": "#c9455e",
      "scoringMode": "sahebi_couple",
      "supportsCoupleCode": true,
      "pageSize": 5,
      "forms": [
        {
          "key": "self",
          "label": "فرم ارزیابی فردی / زوجی",
          "label_en": "Individual / Couple form"
        }
      ],
      "ageGroups": [
        {
          "key": "default",
          "label": "بزرگسال",
          "label_en": "Adult"
        }
      ],
      "subscales": [
        {
          "key": "L",
          "name": "نیاز به محبت",
          "color": "#c9455e",
          "max": 5,
          "maxScore": 5,
          "direction": "direct",
          "levels": [
            {
              "max": 1.5,
              "key": "بسیار کم",
              "label": "بسیار کم",
              "color": "#c1483f",
              "bg": "#f4f7f5",
              "text": "سطح گزارش‌شده نیاز به محبت در دامنه بسیار پایین قرار دارد. این الگو می‌تواند با سبک دلبستگی اجتناب‌گرا، تجربه‌ی روابط اولیه‌ی کم‌گرم یا تمایل به استقلال عاطفی بالا مرتبط باشد. بررسی توانایی فرد در ابراز و دریافت صمیمیت عاطفی در جلسات مشاوره پیش از ازدواج توصیه می‌شود."
            },
            {
              "max": 2.5,
              "key": "کم",
              "label": "کم",
              "color": "#c98a2c",
              "bg": "#f4f7f5",
              "text": "نیاز به محبت در سطح پایین‌تر از میانگین است. فرد ممکن است ارتباطات نزدیک و صمیمانه را کم‌اهمیت‌تر از سایر حیطه‌ها ارزیابی کند. توصیه می‌شود انتظارات وی از میزان ابراز محبت در رابطه با شریک زندگی به‌صورت شفاف گفت‌وگو شود تا از سوءتفاهم درباره‌ی «کم‌محبتی» جلوگیری شود."
            },
            {
              "max": 3.5,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#3d7ec4",
              "bg": "#f4f7f5",
              "text": "نیاز به محبت در محدوده‌ی متعادل قرار دارد و فرد از ظرفیت متوازنی برای ابراز و دریافت صمیمیت برخوردار است. این پروفایل معمولاً با انعطاف‌پذیری بیشتر در تطبیق با سبک ارتباطی شریک زندگی همراه است."
            },
            {
              "max": 4.5,
              "key": "زیاد",
              "label": "زیاد",
              "color": "#3f8f5f",
              "bg": "#f4f7f5",
              "text": "نیاز به محبت و صمیمیت در سطح بالایی گزارش شده است. فرد احتمالاً برای احساس امنیت رابطه به ابراز مکرر عاطفه و همراهی نیاز دارد. توصیه می‌شود این نیاز به‌صراحت با شریک زندگی در میان گذاشته شود تا سازوکارهای برآورده‌سازی آن در زندگی مشترک تعریف گردد."
            },
            {
              "max": 5.01,
              "key": "بسیار زیاد",
              "label": "بسیار زیاد",
              "color": "#2f6f6b",
              "bg": "#f4f7f5",
              "text": "نیاز بسیار بالا به محبت می‌تواند در مواردی با وابستگی عاطفی افراطی، حساسیت به طرد یا نیاز مکرر به تأیید همراه باشد. ارزیابی بالینی سطح استقلال عاطفی و الگوهای دلبستگی فرد، همراه با آموزش مهارت‌های خودتنظیمی هیجانی توصیه می‌شود."
            }
          ]
        },
        {
          "key": "S",
          "name": "نیاز به بقا",
          "color": "#2f6f6b",
          "max": 5,
          "maxScore": 5,
          "direction": "direct",
          "levels": [
            {
              "max": 1.5,
              "key": "بسیار کم",
              "label": "بسیار کم",
              "color": "#c1483f",
              "bg": "#f4f7f5",
              "text": "دغدغه‌ی پایین نسبت به مسائل مالی، امنیتی و سلامت جسمانی گزارش شده است. این الگو می‌تواند نشانه‌ی روحیه‌ی ماجراجو و ریسک‌پذیر یا در مواردی بی‌توجهی به برنامه‌ریزی آینده باشد. بررسی میزان مسئولیت‌پذیری عملی فرد در امور مالی و سلامت توصیه می‌شود."
            },
            {
              "max": 2.5,
              "key": "کم",
              "label": "کم",
              "color": "#c98a2c",
              "bg": "#f4f7f5",
              "text": "نیاز به بقا و امنیت در سطحی پایین‌تر از میانگین قرار دارد. فرد ممکن است اهمیت کمتری برای پس‌انداز، برنامه‌ریزی مالی بلندمدت یا احتیاط در تصمیمات پرمخاطره قائل باشد."
            },
            {
              "max": 3.5,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#3d7ec4",
              "bg": "#f4f7f5",
              "text": "سطح دغدغه نسبت به امنیت مالی، سلامت جسمانی و احتیاط در تصمیم‌گیری در محدوده‌ی متعادل است که معمولاً با توازن مناسب بین ریسک‌پذیری و احتیاط همراه است."
            },
            {
              "max": 4.5,
              "key": "زیاد",
              "label": "زیاد",
              "color": "#3f8f5f",
              "bg": "#f4f7f5",
              "text": "نگرانی از آینده‌ی مالی، سلامت و امنیت در سطح بالایی گزارش شده است. این الگو می‌تواند به رفتارهای محتاطانه و برنامه‌ریزی دقیق منجر شود، اما در صورت تشدید ممکن است با اضطراب پیش‌بین همراه گردد که پیگیری آن توصیه می‌شود."
            },
            {
              "max": 5.01,
              "key": "بسیار زیاد",
              "label": "بسیار زیاد",
              "color": "#2f6f6b",
              "bg": "#f4f7f5",
              "text": "سطح بسیار بالای دغدغه نسبت به امنیت و بقا می‌تواند با اضطراب مزمن، وسواس در کنترل مسائل مالی/سلامت یا اجتناب افراطی از موقعیت‌های نو همراه باشد. ارزیابی تخصصی علائم اضطرابی و آموزش راهبردهای مدیریت نگرانی توصیه می‌شود."
            }
          ]
        },
        {
          "key": "F1",
          "name": "نیاز به آزادی",
          "color": "#3d7ec4",
          "max": 5,
          "maxScore": 5,
          "direction": "direct",
          "levels": [
            {
              "max": 1.5,
              "key": "بسیار کم",
              "label": "بسیار کم",
              "color": "#c1483f",
              "bg": "#f4f7f5",
              "text": "نیاز به استقلال و آزادی فردی در سطح بسیار پایینی گزارش شده است. فرد احتمالاً تمایل بالایی به هم‌راستایی با تصمیمات مشترک و پذیرش راهنمایی دیگران دارد که می‌تواند در کنار خطر وابستگی بیش‌ازحد به شریک زندگی بررسی شود."
            },
            {
              "max": 2.5,
              "key": "کم",
              "label": "کم",
              "color": "#c98a2c",
              "bg": "#f4f7f5",
              "text": "نیاز به استقلال فردی پایین‌تر از میانگین است. فرد معمولاً راحت‌تر تصمیمات را به‌صورت مشترک اتخاذ می‌کند و کمتر نیاز به فضای شخصی مستقل احساس می‌کند."
            },
            {
              "max": 3.5,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#3d7ec4",
              "bg": "#f4f7f5",
              "text": "سطح نیاز به آزادی و استقلال فردی متعادل است، به‌گونه‌ای که فرد می‌تواند هم در تصمیمات مشترک مشارکت کند و هم فضای شخصی مورد نیاز خود را حفظ نماید."
            },
            {
              "max": 4.5,
              "key": "زیاد",
              "label": "زیاد",
              "color": "#3f8f5f",
              "bg": "#f4f7f5",
              "text": "نیاز به استقلال، تصمیم‌گیری مستقل و داشتن فضای شخصی در سطح بالایی گزارش شده است. توصیه می‌شود مرزهای مشخصی برای «زمان و فضای فردی» در توافق با شریک زندگی تعریف شود تا این نیاز بدون آسیب به صمیمیت رابطه برآورده گردد."
            },
            {
              "max": 5.01,
              "key": "بسیار زیاد",
              "label": "بسیار زیاد",
              "color": "#2f6f6b",
              "bg": "#f4f7f5",
              "text": "نیاز بسیار بالا به آزادی عمل و استقلال می‌تواند در تعامل با یک رابطه‌ی متعهدانه چالش‌برانگیز باشد و در مواردی با مقاومت در برابر محدودیت‌های مشترک زندگی زناشویی همراه شود. کار بر روی مهارت‌های مذاکره و سازش در حیطه‌ی استقلال-تعهد توصیه می‌شود."
            }
          ]
        },
        {
          "key": "P",
          "name": "نیاز به قدرت",
          "color": "#c98a2c",
          "max": 5,
          "maxScore": 5,
          "direction": "direct",
          "levels": [
            {
              "max": 1.5,
              "key": "بسیار کم",
              "label": "بسیار کم",
              "color": "#c1483f",
              "bg": "#f4f7f5",
              "text": "نیاز به قدرت، تأثیرگذاری و کسب جایگاه در سطح بسیار پایینی گزارش شده است. فرد ممکن است در تصمیم‌گیری‌های خانواده نقش کم‌رنگ‌تری ایفا کند که در صورت عدم تعادل با نیاز شریک زندگی، بررسی سهم مشارکت در تصمیمات مشترک توصیه می‌شود."
            },
            {
              "max": 2.5,
              "key": "کم",
              "label": "کم",
              "color": "#c98a2c",
              "bg": "#f4f7f5",
              "text": "نیاز به قدرت و رقابت پایین‌تر از میانگین است. فرد معمولاً تمایل کمتری به کنترل روند تصمیم‌گیری‌ها یا اثبات برتری نظر خود دارد."
            },
            {
              "max": 3.5,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#3d7ec4",
              "bg": "#f4f7f5",
              "text": "سطح نیاز به قدرت، پیشرفت شغلی و تأثیرگذاری در محدوده‌ی متعادل قرار دارد که معمولاً با مشارکت سالم در تصمیم‌گیری‌های مشترک همراه است."
            },
            {
              "max": 4.5,
              "key": "زیاد",
              "label": "زیاد",
              "color": "#3f8f5f",
              "bg": "#f4f7f5",
              "text": "نیاز به کسب جایگاه، تأثیرگذاری و پیروی دیگران از نظرات فرد در سطح بالایی گزارش شده است. توصیه می‌شود مهارت‌های گفت‌وگوی برد-برد و تصمیم‌گیری مشارکتی آموزش داده شود تا این نیاز به تعارض قدرت در رابطه منجر نشود."
            },
            {
              "max": 5.01,
              "key": "بسیار زیاد",
              "label": "بسیار زیاد",
              "color": "#2f6f6b",
              "bg": "#f4f7f5",
              "text": "نیاز بسیار بالا به قدرت و کنترل می‌تواند در روابط زناشویی با تمایل به تسلط بر تصمیمات، دشواری در پذیرش نظر مخالف یا رقابت مداوم همراه باشد. ارزیابی سبک ارتباطی و آموزش مهارت‌های تفویض کنترل و شنیدن فعال توصیه می‌شود."
            }
          ]
        },
        {
          "key": "F2",
          "name": "نیاز به تفریح",
          "color": "#7a4fc9",
          "max": 5,
          "maxScore": 5,
          "direction": "direct",
          "levels": [
            {
              "max": 1.5,
              "key": "بسیار کم",
              "label": "بسیار کم",
              "color": "#c1483f",
              "bg": "#f4f7f5",
              "text": "نیاز به تفریح، شوخ‌طبعی و سرگرمی در سطح بسیار پایینی گزارش شده است. این الگو می‌تواند با جدیت بالا در نگرش به زندگی یا محدودیت در ظرفیت لذت‌جویی همراه باشد که بررسی آن در کنار سطح رضایت کلی از زندگی توصیه می‌شود."
            },
            {
              "max": 2.5,
              "key": "کم",
              "label": "کم",
              "color": "#c98a2c",
              "bg": "#f4f7f5",
              "text": "نیاز به تفریح و اوقات فراغت پایین‌تر از میانگین است. فرد ممکن است اولویت کمتری برای فعالیت‌های غیررسمی و سرگرم‌کننده در برنامه‌ی روزمره قائل شود."
            },
            {
              "max": 3.5,
              "key": "متوسط",
              "label": "متوسط",
              "color": "#3d7ec4",
              "bg": "#f4f7f5",
              "text": "سطح نیاز به تفریح و شوخ‌طبعی متعادل است که معمولاً با توانایی مناسب در ایجاد تعادل میان مسئولیت‌ها و لحظات شادی همراه است."
            },
            {
              "max": 4.5,
              "key": "زیاد",
              "label": "زیاد",
              "color": "#3f8f5f",
              "bg": "#f4f7f5",
              "text": "نیاز به تفریح، بازی و سرگرمی در سطح بالایی گزارش شده است. توصیه می‌شود فعالیت‌های تفریحی مشترک به‌طور منظم در برنامه‌ی زندگی مشترک گنجانده شود تا این نیاز به‌صورت سالم در رابطه برآورده گردد."
            },
            {
              "max": 5.01,
              "key": "بسیار زیاد",
              "label": "بسیار زیاد",
              "color": "#2f6f6b",
              "bg": "#f4f7f5",
              "text": "نیاز بسیار بالا به تفریح و هیجان می‌تواند در صورت عدم تعادل با مسئولیت‌های زندگی مشترک، با اجتناب از وظایف جدی یا نیاز مداوم به تحریک و تنوع همراه باشد. بررسی توازن میان مسئولیت‌پذیری و لذت‌جویی در فرآیند مشاوره توصیه می‌شود."
            }
          ]
        }
      ],
      "questions": [
        {
          "id": "sah-1",
          "form": "self",
          "ageGroup": "default",
          "subscale": "L",
          "text_fa": "احساس می‌کنید به چه میزان عشق، صمیمیت و مهرورزی نیاز دارید؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-2",
          "form": "self",
          "ageGroup": "default",
          "subscale": "L",
          "text_fa": "تاچه اندازه رفاه و سعادت انسان‌های دیگر برایتان مهم است؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-3",
          "form": "self",
          "ageGroup": "default",
          "subscale": "L",
          "text_fa": "چه مقدار نیاز دارید که دیگران شما را پذیرفته و دوستتان بدارند؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-4",
          "form": "self",
          "ageGroup": "default",
          "subscale": "L",
          "text_fa": "چه مقدار نیاز دارید که دیگران شما را مورد لطف و مهر و محبت قرار داده و شما نیز متقابلاً به آن‌ها محبت کنید و به آن‌ها احساس تعلق نمایید؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-5",
          "form": "self",
          "ageGroup": "default",
          "subscale": "L",
          "text_fa": "چه اندازه نیاز دارید که با دیگران بجوشید و در مجالس، مراسم و فعالیت‌های گروهی شرکت فعال داشته باشید؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-6",
          "form": "self",
          "ageGroup": "default",
          "subscale": "S",
          "text_fa": "مسائلی مثل پس‌انداز، مخارج زندگی، مسکن، امنیت مالی، آینده شغلی و... تا چه اندازه ذهن شما را مشغول می‌دارد؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-7",
          "form": "self",
          "ageGroup": "default",
          "subscale": "S",
          "text_fa": "تا چه اندازه به سلامت جسمانی، بهداشت و احتمال ابتلا به بیماری فکر می‌کنید؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-8",
          "form": "self",
          "ageGroup": "default",
          "subscale": "S",
          "text_fa": "میل جنسی خود را چگونه ارزیابی می‌کنید؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-9",
          "form": "self",
          "ageGroup": "default",
          "subscale": "S",
          "text_fa": "در انجام کارها و اقدامات مخاطره‌آمیز تا چه اندازه محتاطانه عمل می‌کنید؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-10",
          "form": "self",
          "ageGroup": "default",
          "subscale": "S",
          "text_fa": "از رویارویی با تجارب جدید و شروع راه‌های ناشناخته تا چه اندازه اجتناب می‌کنید؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-11",
          "form": "self",
          "ageGroup": "default",
          "subscale": "F1",
          "text_fa": "تا چه میزان نیاز دارید که تمام چیزهایی را که انجام می‌دهید، حتماً خودتان انتخاب کنید؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-12",
          "form": "self",
          "ageGroup": "default",
          "subscale": "F1",
          "text_fa": "تا چه میزان نیاز دارید که هیچ‌کس نباید به شما بگوید چگونه زندگی خود را اداره کنید (یعنی بگوید چه بکنید و چه نکنید)؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-13",
          "form": "self",
          "ageGroup": "default",
          "subscale": "F1",
          "text_fa": "تا چه میزان تمایل دارید آنچه را می‌خواهید بدون توجه به دخالت‌ها و فشارهای همسرتان/شریکتان حتماً به انجام رسانید؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-14",
          "form": "self",
          "ageGroup": "default",
          "subscale": "F1",
          "text_fa": "تا چه میزان اصرار دارید آنچه را می‌خواهید بدون توجه به محدودیت‌های بیرونی و درونی حتماً به انجام برسانید؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-15",
          "form": "self",
          "ageGroup": "default",
          "subscale": "F1",
          "text_fa": "فکر می‌کنید تا چه اندازه نیاز دارید که بدون دخالت و مزاحمت و حتی حضور دیگران زمان‌هایی را برای خودتان در اختیار داشته باشید که هرگونه دلتان می‌خواهد وقت بگذارید؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-16",
          "form": "self",
          "ageGroup": "default",
          "subscale": "P",
          "text_fa": "تا چه اندازه تلاش می‌کنید در زمینه کار خود به عنوان یک فرد توانمند و با لیاقت خود را نشان دهید و معروف شوید؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-17",
          "form": "self",
          "ageGroup": "default",
          "subscale": "P",
          "text_fa": "تا چه اندازه دوست دارید (تمایل دارید) که به دیگران دستور بدهید؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-18",
          "form": "self",
          "ageGroup": "default",
          "subscale": "P",
          "text_fa": "فکر می‌کنید تا چه اندازه اهل رقابت هستید؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-19",
          "form": "self",
          "ageGroup": "default",
          "subscale": "P",
          "text_fa": "تا چه اندازه دوست دارید همسرتان به حرف شما گوش دهد و از آن پیروی کند؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-20",
          "form": "self",
          "ageGroup": "default",
          "subscale": "P",
          "text_fa": "تا چه میزان تلاش می‌کنید تا ثابت کنید فکر و راه شما درست است و اصرار دارید دیگران را متقاعد کنید که آن را قبول کنند؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-21",
          "form": "self",
          "ageGroup": "default",
          "subscale": "F2",
          "text_fa": "چقدر به شوخی، مزاح و لطیفه‌گویی علاقه‌مندید؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-22",
          "form": "self",
          "ageGroup": "default",
          "subscale": "F2",
          "text_fa": "تا چه اندازه به اوقات فراغت و سرگرمی‌های مخصوص به خودتان نیاز دارید؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-23",
          "form": "self",
          "ageGroup": "default",
          "subscale": "F2",
          "text_fa": "میزان شوخ‌طبعی و خوش‌مشربی خود را چگونه ارزیابی می‌کنید؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-24",
          "form": "self",
          "ageGroup": "default",
          "subscale": "F2",
          "text_fa": "تا چه میزان احساس می‌کنید نیاز دارید به کارهای غیرجدی و غیررسمی از قبیل دوچرخه‌سواری، ماهی‌گیری، تماشای فیلم و دیگر سرگرمی‌های لذت‌بخش بپردازید؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        },
        {
          "id": "sah-25",
          "form": "self",
          "ageGroup": "default",
          "subscale": "F2",
          "text_fa": "تا چه اندازه به دنبال اوقات سرگرم‌کننده و موقعیت‌های شادی‌بخش از قبیل جشن‌ها، مهمانی‌ها، مراسم سرگرم‌کننده و بازی و ... هستید؟",
          "options": [
            {
              "value": 1,
              "label": "بسیار کم"
            },
            {
              "value": 2,
              "label": "کم"
            },
            {
              "value": 3,
              "label": "متوسط"
            },
            {
              "value": 4,
              "label": "زیاد"
            },
            {
              "value": 5,
              "label": "بسیار زیاد"
            }
          ]
        }
      ],
      "metaTables": {
        "RECOMMEND_LOW": {
          "L": "در صورت پایین بودن نیاز به محبت در یکی از طرفین نسبت به دیگری، توصیه می‌شود زمان‌های مشخصی برای صمیمیت کلامی و ابراز محبت متقابل در برنامه هفتگی زوجین گنجانده شود.",
          "S": "اختلاف در نیاز به بقا معمولاً به نگرانی‌های مالی و امنیتی مربوط می‌شود؛ تدوین یک برنامه مالی مشترک و شفاف می‌تواند این شکاف را کاهش دهد.",
          "F1": "تفاوت در نیاز به آزادی می‌تواند منشأ تعارض در حوزه استقلال فردی باشد؛ توافق بر سر «فضای شخصی» مشخص برای هر یک از طرفین توصیه می‌شود.",
          "P": "اختلاف در نیاز به قدرت اغلب به رقابت در تصمیم‌گیری‌های خانواده منجر می‌شود؛ آموزش مهارت‌های تصمیم‌گیری مشترک و گفت‌وگوی برد-برد توصیه می‌شود.",
          "F2": "تفاوت در نیاز به تفریح می‌تواند باعث احساس فاصله عاطفی شود؛ برنامه‌ریزی فعالیت‌های تفریحی مشترک با در نظر گرفتن سلیقه هر دو طرف پیشنهاد می‌شود."
        }
      }
    }
  },
  {
    "slug": "child-cognitive-screening",
    "title_fa": "غربالگری شناختی و هوش کودکان (۷ حیطه تعاملی)",
    "title_en": "Child Cognitive & Intelligence Screening (7 Domains)",
    "description_fa": "آزمون غربالگری شناختی همراه با آزمونگر در ۷ حیطه (استدلال کلامی، حافظه فعال ارقام، بازی ۶۰ ثانیه‌ای سرعت پردازش، ماتریس‌های دیداری، توجه، کارکرد اجرایی و دانش عمومی) با نمره ترکیبی ۱۰۰.",
    "description_en": "7-domain interactive cognitive screening including symbol matching game and visual matrix tasks.",
    "instructions_fa": "این غربالگری در ۷ حیطه اجرا می‌شود؛ در بخش‌های کلامی، ارقام و توجه، آزمونگر نمره را ثبت می‌کند و در بازی سرعت پردازش و ماتریس‌های تصویری خود کودک پاسخ می‌دهد.",
    "instructions_en": "Examiner-assisted 7-domain cognitive screening including interactive symbol matching and visual matrices.",
    "schema_json": {
      "slug": "child-cognitive-screening",
      "category": "cognitive",
      "ageLabel_fa": "کودکان (همراه آزمونگر)",
      "ageLabel_en": "Children (Examiner-assisted)",
      "durationMin": 20,
      "icon": "bi-cpu",
      "accent": "#2a6f6f",
      "scoringMode": "cognitive_screening",
      "pageSize": 10,
      "forms": [
        {
          "key": "examiner",
          "label": "اجرای تعاملی با آزمونگر / والد",
          "label_en": "Examiner / Parent assisted"
        }
      ],
      "ageGroups": [
        {
          "key": "default",
          "label": "کودک",
          "label_en": "Child"
        }
      ],
      "subscales": [
        {
          "key": "verbal",
          "name": "استدلال کلامی و دانش واژگانی",
          "icon": "bi-chat-dots",
          "mode": "examiner",
          "instructions": "این بخش توسط آزمونگر اجرا می‌شود. هر سؤال را شفاهی از کودک بپرسید و پاسخ را بر اساس کیفیت پاسخ نمره‌گذاری کنید (۰ = نادرست، ۱ = نسبتاً درست، ۲ = کاملاً درست).",
          "color": "#2a6f6f",
          "max": 19,
          "maxScore": 19,
          "direction": "direct",
          "plain": {
            "low": "کودک در بیان و درک مفاهیم کلامی نسبت به هم‌سالان خود کمی کندتر عمل می‌کند و ممکن است برای توضیح دادن ایده‌هایش به کمک بیشتری نیاز داشته باشد.",
            "mid": "توانایی درک و بیان کلامی کودک در سطح مورد انتظار برای سنش قرار دارد.",
            "high": "کودک در درک و بیان مفاهیم کلامی توانمندی بالاتر از حد معمول نشان می‌دهد."
          },
          "tips": {
            "low": "پیشنهاد می‌شود هر روز چند دقیقه با کودک گفتگو و کتاب‌خوانی مشترک داشته باشید و از او بخواهید داستان را با کلمات خودش بازگو کند.",
            "mid": "ادامه گفتگوهای روزانه و کتاب‌خوانی مشترک به تقویت بیشتر این توانایی کمک می‌کند.",
            "high": "می‌توانید با معرفی کتاب‌های متنوع‌تر و بحث درباره موضوعات جدید، این توانمندی را بیشتر شکوفا کنید."
          },
          "levels": [
            {
              "max": 6,
              "key": "پایین‌تر از میانگین",
              "label": "پایین‌تر از میانگین",
              "color": "#c0392b",
              "bg": "#fbe6e3",
              "text": "کودک در بیان و درک مفاهیم کلامی نسبت به هم‌سالان خود کمی کندتر عمل می‌کند و ممکن است برای توضیح دادن ایده‌هایش به کمک بیشتری نیاز داشته باشد."
            },
            {
              "max": 12,
              "key": "در محدوده میانگین",
              "label": "در محدوده میانگین",
              "color": "#d68910",
              "bg": "#fdf1de",
              "text": "توانایی درک و بیان کلامی کودک در سطح مورد انتظار برای سنش قرار دارد."
            },
            {
              "max": 19,
              "key": "بالاتر از میانگین",
              "label": "بالاتر از میانگین",
              "color": "#2e8b57",
              "bg": "#e3f5ea",
              "text": "کودک در درک و بیان مفاهیم کلامی توانمندی بالاتر از حد معمول نشان می‌دهد."
            }
          ]
        },
        {
          "key": "working_memory",
          "name": "حافظه فعال (فراخوانی ارقام)",
          "icon": "bi-cpu",
          "mode": "span",
          "instructions": "ارقام زیر را با فاصله یک ثانیه، شمرده و با صدای واضح برای کودک بخوانید (یا از حافظه بگویید) سپس بخواهید آن را تکرار کند. بالاترین طولی که کودک صحیح تکرار کرد را ثبت کنید.",
          "color": "#1b5e8a",
          "max": 19,
          "maxScore": 19,
          "direction": "direct",
          "plain": {
            "low": "کودک در نگه‌داشتن و کار کردن هم‌زمان با چند اطلاعات در ذهن (مثل به‌خاطر سپردن چند دستور پشت سر هم) دچار مشکل می‌شود.",
            "mid": "ظرفیت حافظه فعال کودک متناسب با سن او است.",
            "high": "کودک در نگه‌داشتن و پردازش هم‌زمان اطلاعات در ذهن توانایی خوبی دارد."
          },
          "tips": {
            "low": "دستورها را کوتاه و مرحله‌به‌مرحله بدهید و از بازی‌های حافظه (مانند بازی کارت‌های جفتی) استفاده کنید.",
            "mid": "بازی‌های حافظه و فعالیت‌هایی مانند به‌خاطر سپردن لیست خرید می‌تواند این مهارت را تقویت کند.",
            "high": "می‌توانید با بازی‌های فکری پیچیده‌تر (مانند شطرنج ساده) این توانمندی را حفظ و تقویت کنید."
          },
          "levels": [
            {
              "max": 6,
              "key": "پایین‌تر از میانگین",
              "label": "پایین‌تر از میانگین",
              "color": "#c0392b",
              "bg": "#fbe6e3",
              "text": "کودک در نگه‌داشتن و کار کردن هم‌زمان با چند اطلاعات در ذهن (مثل به‌خاطر سپردن چند دستور پشت سر هم) دچار مشکل می‌شود."
            },
            {
              "max": 12,
              "key": "در محدوده میانگین",
              "label": "در محدوده میانگین",
              "color": "#d68910",
              "bg": "#fdf1de",
              "text": "ظرفیت حافظه فعال کودک متناسب با سن او است."
            },
            {
              "max": 19,
              "key": "بالاتر از میانگین",
              "label": "بالاتر از میانگین",
              "color": "#2e8b57",
              "bg": "#e3f5ea",
              "text": "کودک در نگه‌داشتن و پردازش هم‌زمان اطلاعات در ذهن توانایی خوبی دارد."
            }
          ]
        },
        {
          "key": "processing_speed",
          "name": "سرعت پردازش (تطبیق نمادها)",
          "icon": "bi-lightning-charge-fill",
          "mode": "game",
          "instructions": "کودک باید در مدت ۶۰ ثانیه، نمادهای مشابه با نماد هدف بالای صفحه را در شبکه پیدا کرده و لمس کند. تعداد پاسخ صحیح و اشتباه ثبت می‌شود.",
          "color": "#e6a54a",
          "max": 19,
          "maxScore": 19,
          "direction": "direct",
          "plain": {
            "low": "کودک برای انجام تکالیف ساده و تکراری به زمان بیشتری نسبت به هم‌سالانش نیاز دارد.",
            "mid": "سرعت انجام تکالیف ساده در کودک در حد معمول است.",
            "high": "کودک تکالیف ساده و تکراری را با سرعت بالاتر از حد معمول انجام می‌دهد."
          },
          "tips": {
            "low": "در انجام تکالیف، زمان کافی و بدون فشار به کودک بدهید و از مقایسه سرعت او با دیگران خودداری کنید.",
            "mid": "فعالیت‌های تایم‌دار و سرگرم‌کننده مانند پازل‌های ساده می‌تواند این مهارت را حفظ کند.",
            "high": "بازی‌های استراتژیک تایم‌دار می‌تواند این توانمندی را به چالش بکشد و پرورش دهد."
          },
          "levels": [
            {
              "max": 6,
              "key": "پایین‌تر از میانگین",
              "label": "پایین‌تر از میانگین",
              "color": "#c0392b",
              "bg": "#fbe6e3",
              "text": "کودک برای انجام تکالیف ساده و تکراری به زمان بیشتری نسبت به هم‌سالانش نیاز دارد."
            },
            {
              "max": 12,
              "key": "در محدوده میانگین",
              "label": "در محدوده میانگین",
              "color": "#d68910",
              "bg": "#fdf1de",
              "text": "سرعت انجام تکالیف ساده در کودک در حد معمول است."
            },
            {
              "max": 19,
              "key": "بالاتر از میانگین",
              "label": "بالاتر از میانگین",
              "color": "#2e8b57",
              "bg": "#e3f5ea",
              "text": "کودک تکالیف ساده و تکراری را با سرعت بالاتر از حد معمول انجام می‌دهد."
            }
          ]
        },
        {
          "key": "visual_reasoning",
          "name": "استدلال دیداری-فضایی (تکمیل الگو)",
          "icon": "bi-diamond-fill",
          "mode": "matrix",
          "instructions": "در هر آیتم، الگوی سه‌خانه‌ای را مشاهده کرده و گزینه‌ای که الگو را کامل می‌کند انتخاب کنید.",
          "color": "#7d5ba6",
          "max": 19,
          "maxScore": 19,
          "direction": "direct",
          "plain": {
            "low": "کودک در تشخیص الگوها و روابط بین شکل‌ها کمی مشکل دارد و ممکن است در دروسی مانند ریاضی به حمایت بیشتری نیاز داشته باشد.",
            "mid": "توانایی کودک در تشخیص الگوهای دیداری و فضایی متناسب با سن او است.",
            "high": "کودک در تشخیص الگوها و روابط دیداری-فضایی توانمندی بالایی دارد."
          },
          "tips": {
            "low": "پازل‌های تصویری، بازی‌های ساختنی (لگو) و فعالیت‌های دسته‌بندی اشکال می‌تواند کمک‌کننده باشد.",
            "mid": "ادامه بازی‌های فکری تصویری و پازل به حفظ این توانمندی کمک می‌کند.",
            "high": "می‌توانید با معماها و پازل‌های پیچیده‌تر این استعداد را بیشتر پرورش دهید."
          },
          "levels": [
            {
              "max": 6,
              "key": "پایین‌تر از میانگین",
              "label": "پایین‌تر از میانگین",
              "color": "#c0392b",
              "bg": "#fbe6e3",
              "text": "کودک در تشخیص الگوها و روابط بین شکل‌ها کمی مشکل دارد و ممکن است در دروسی مانند ریاضی به حمایت بیشتری نیاز داشته باشد."
            },
            {
              "max": 12,
              "key": "در محدوده میانگین",
              "label": "در محدوده میانگین",
              "color": "#d68910",
              "bg": "#fdf1de",
              "text": "توانایی کودک در تشخیص الگوهای دیداری و فضایی متناسب با سن او است."
            },
            {
              "max": 19,
              "key": "بالاتر از میانگین",
              "label": "بالاتر از میانگین",
              "color": "#2e8b57",
              "bg": "#e3f5ea",
              "text": "کودک در تشخیص الگوها و روابط دیداری-فضایی توانمندی بالایی دارد."
            }
          ]
        },
        {
          "key": "attention",
          "name": "توجه و تمرکز پایدار",
          "icon": "bi-bullseye",
          "mode": "rawentry",
          "instructions": "یک برگه حذف علامت (کنسلیشن) کاغذی حاوی ۲۰ هدف را در مدت ۲ دقیقه به کودک بدهید یا به‌صورت شفاهی یک فهرست ۲۰تایی از اعداد/کلمات را بخوانید و از او بخواهید هر بار که هدف مشخص‌شده را شنید علامت بزند. نتایج را زیر ثبت کنید.",
          "color": "#c0392b",
          "max": 19,
          "maxScore": 19,
          "direction": "direct",
          "plain": {
            "low": "کودک در حفظ تمرکز طولانی‌مدت روی یک فعالیت دچار مشکل می‌شود و ممکن است زود حواسش پرت شود.",
            "mid": "توجه و تمرکز کودک در حد قابل قبولی برای سن او قرار دارد.",
            "high": "کودک توانایی خوبی در حفظ توجه و تمرکز طولانی‌مدت نشان می‌دهد."
          },
          "tips": {
            "low": "محیط مطالعه و بازی را از عوامل حواس‌پرت‌کننده (صدا، گوشی) دور نگه دارید و فعالیت‌ها را به بخش‌های کوتاه‌تر تقسیم کنید.",
            "mid": "فعالیت‌هایی که نیاز به تمرکز تدریجی دارند (مانند نقاشی یا پازل) می‌تواند این مهارت را تقویت کند.",
            "high": "می‌توانید فعالیت‌های نیازمند تمرکز طولانی‌تر مانند مطالعه کتاب‌های داستانی بلندتر را معرفی کنید."
          },
          "levels": [
            {
              "max": 6,
              "key": "پایین‌تر از میانگین",
              "label": "پایین‌تر از میانگین",
              "color": "#c0392b",
              "bg": "#fbe6e3",
              "text": "کودک در حفظ تمرکز طولانی‌مدت روی یک فعالیت دچار مشکل می‌شود و ممکن است زود حواسش پرت شود."
            },
            {
              "max": 12,
              "key": "در محدوده میانگین",
              "label": "در محدوده میانگین",
              "color": "#d68910",
              "bg": "#fdf1de",
              "text": "توجه و تمرکز کودک در حد قابل قبولی برای سن او قرار دارد."
            },
            {
              "max": 19,
              "key": "بالاتر از میانگین",
              "label": "بالاتر از میانگین",
              "color": "#2e8b57",
              "bg": "#e3f5ea",
              "text": "کودک توانایی خوبی در حفظ توجه و تمرکز طولانی‌مدت نشان می‌دهد."
            }
          ]
        },
        {
          "key": "executive",
          "name": "کارکرد اجرایی (برنامه‌ریزی و توالی)",
          "icon": "bi-puzzle",
          "mode": "mcq",
          "instructions": "",
          "color": "#2e8b57",
          "max": 19,
          "maxScore": 19,
          "direction": "direct",
          "plain": {
            "low": "کودک در برنامه‌ریزی، رعایت ترتیب کارها و پیش‌بینی نتیجه اعمال خود نیاز به راهنمایی بیشتری دارد.",
            "mid": "توانایی برنامه‌ریزی و سازمان‌دهی فعالیت‌ها در کودک متناسب با سن او است.",
            "high": "کودک در برنامه‌ریزی و سازمان‌دهی کارها توانمندی خوبی از خود نشان می‌دهد."
          },
          "tips": {
            "low": "با کمک تصویری (مانند برنامه روزانه چسبانده‌شده روی دیوار) به کودک در یادگیری ترتیب و برنامه‌ریزی کارها کمک کنید.",
            "mid": "تشویق کودک به تهیه فهرست کارهای روزانه ساده می‌تواند این مهارت را تقویت کند.",
            "high": "می‌توانید مسئولیت‌های بیشتری با چند مرحله برنامه‌ریزی به او بسپارید."
          },
          "levels": [
            {
              "max": 6,
              "key": "پایین‌تر از میانگین",
              "label": "پایین‌تر از میانگین",
              "color": "#c0392b",
              "bg": "#fbe6e3",
              "text": "کودک در برنامه‌ریزی، رعایت ترتیب کارها و پیش‌بینی نتیجه اعمال خود نیاز به راهنمایی بیشتری دارد."
            },
            {
              "max": 12,
              "key": "در محدوده میانگین",
              "label": "در محدوده میانگین",
              "color": "#d68910",
              "bg": "#fdf1de",
              "text": "توانایی برنامه‌ریزی و سازمان‌دهی فعالیت‌ها در کودک متناسب با سن او است."
            },
            {
              "max": 19,
              "key": "بالاتر از میانگین",
              "label": "بالاتر از میانگین",
              "color": "#2e8b57",
              "bg": "#e3f5ea",
              "text": "کودک در برنامه‌ریزی و سازمان‌دهی کارها توانمندی خوبی از خود نشان می‌دهد."
            }
          ]
        },
        {
          "key": "general_knowledge",
          "name": "دانش عمومی و درک محیط",
          "icon": "bi-globe2",
          "mode": "mcq",
          "instructions": "",
          "color": "#d68910",
          "max": 19,
          "maxScore": 19,
          "direction": "direct",
          "plain": {
            "low": "آگاهی کودک از اطلاعات عمومی و محیط پیرامونش کمتر از حد انتظار است؛ افزایش تعامل و گفتگو با او می‌تواند کمک‌کننده باشد.",
            "mid": "دانش عمومی کودک نسبت به محیط پیرامون در سطح مناسبی قرار دارد.",
            "high": "کودک آگاهی خوبی از اطلاعات عمومی و محیط پیرامون خود دارد."
          },
          "tips": {
            "low": "گفتگو درباره اتفاقات روزمره، طبیعت و محیط اطراف و پاسخ‌دادن صبورانه به سؤالات کودک بسیار کمک‌کننده است.",
            "mid": "ادامه گفتگوهای روزانه و پاسخ به کنجکاوی‌های کودک این دانش را گسترش می‌دهد.",
            "high": "می‌توانید با مستندهای متناسب با سن و بازدید از موزه‌ها این کنجکاوی را بیشتر تغذیه کنید."
          },
          "levels": [
            {
              "max": 6,
              "key": "پایین‌تر از میانگین",
              "label": "پایین‌تر از میانگین",
              "color": "#c0392b",
              "bg": "#fbe6e3",
              "text": "آگاهی کودک از اطلاعات عمومی و محیط پیرامونش کمتر از حد انتظار است؛ افزایش تعامل و گفتگو با او می‌تواند کمک‌کننده باشد."
            },
            {
              "max": 12,
              "key": "در محدوده میانگین",
              "label": "در محدوده میانگین",
              "color": "#d68910",
              "bg": "#fdf1de",
              "text": "دانش عمومی کودک نسبت به محیط پیرامون در سطح مناسبی قرار دارد."
            },
            {
              "max": 19,
              "key": "بالاتر از میانگین",
              "label": "بالاتر از میانگین",
              "color": "#2e8b57",
              "bg": "#e3f5ea",
              "text": "کودک آگاهی خوبی از اطلاعات عمومی و محیط پیرامون خود دارد."
            }
          ]
        }
      ],
      "questions": [
        {
          "id": "verbal-1",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "verbal",
          "qType": "likert",
          "text_fa": "دو مورد شباهت بین «سیب» و «موز» را نام ببرید.",
          "options": [
            {
              "value": 0,
              "label": "۰ — نادرست"
            },
            {
              "value": 1,
              "label": "۱ — نسبتاً درست"
            },
            {
              "value": 2,
              "label": "۲ — کاملاً درست"
            }
          ]
        },
        {
          "id": "verbal-2",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "verbal",
          "qType": "likert",
          "text_fa": "کلمه «شجاع» یعنی چه؟ توضیح دهید.",
          "options": [
            {
              "value": 0,
              "label": "۰ — نادرست"
            },
            {
              "value": 1,
              "label": "۱ — نسبتاً درست"
            },
            {
              "value": 2,
              "label": "۲ — کاملاً درست"
            }
          ]
        },
        {
          "id": "verbal-3",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "verbal",
          "qType": "likert",
          "text_fa": "چرا باید قبل از عبور از خیابان به دو طرف نگاه کنیم؟",
          "options": [
            {
              "value": 0,
              "label": "۰ — نادرست"
            },
            {
              "value": 1,
              "label": "۱ — نسبتاً درست"
            },
            {
              "value": 2,
              "label": "۲ — کاملاً درست"
            }
          ]
        },
        {
          "id": "verbal-4",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "verbal",
          "qType": "likert",
          "text_fa": "شباهت «میز» و «صندلی» در چیست؟",
          "options": [
            {
              "value": 0,
              "label": "۰ — نادرست"
            },
            {
              "value": 1,
              "label": "۱ — نسبتاً درست"
            },
            {
              "value": 2,
              "label": "۲ — کاملاً درست"
            }
          ]
        },
        {
          "id": "verbal-5",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "verbal",
          "qType": "likert",
          "text_fa": "کلمه «صبور» به چه کسی گفته می‌شود؟",
          "options": [
            {
              "value": 0,
              "label": "۰ — نادرست"
            },
            {
              "value": 1,
              "label": "۱ — نسبتاً درست"
            },
            {
              "value": 2,
              "label": "۲ — کاملاً درست"
            }
          ]
        },
        {
          "id": "verbal-6",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "verbal",
          "qType": "likert",
          "text_fa": "اگر دوستت غمگین باشد چه کار می‌کنی؟ (درک اجتماعی)",
          "options": [
            {
              "value": 0,
              "label": "۰ — نادرست"
            },
            {
              "value": 1,
              "label": "۱ — نسبتاً درست"
            },
            {
              "value": 2,
              "label": "۲ — کاملاً درست"
            }
          ]
        },
        {
          "id": "verbal-7",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "verbal",
          "qType": "likert",
          "text_fa": "شباهت «کتاب» و «دفتر» چیست؟",
          "options": [
            {
              "value": 0,
              "label": "۰ — نادرست"
            },
            {
              "value": 1,
              "label": "۱ — نسبتاً درست"
            },
            {
              "value": 2,
              "label": "۲ — کاملاً درست"
            }
          ]
        },
        {
          "id": "verbal-8",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "verbal",
          "qType": "likert",
          "text_fa": "معنی «مسئولیت‌پذیر بودن» را توضیح بده.",
          "options": [
            {
              "value": 0,
              "label": "۰ — نادرست"
            },
            {
              "value": 1,
              "label": "۱ — نسبتاً درست"
            },
            {
              "value": 2,
              "label": "۲ — کاملاً درست"
            }
          ]
        },
        {
          "id": "wm-forward",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "working_memory",
          "qType": "span",
          "maxVal": 5,
          "sequences": [
            "۵-۸",
            "۶-۲-۹",
            "۴-۷-۱-۸",
            "۹-۳-۵-۲-۷",
            "۲-۸-۴-۹-۶-۱"
          ],
          "text_fa": "فراخوانی مستقیم ارقام (بالاترین طول صحیح از ۰ تا ۵)",
          "options": [
            {
              "value": 0,
              "label": "0"
            },
            {
              "value": 1,
              "label": "1"
            },
            {
              "value": 2,
              "label": "2"
            },
            {
              "value": 3,
              "label": "3"
            },
            {
              "value": 4,
              "label": "4"
            },
            {
              "value": 5,
              "label": "5"
            }
          ]
        },
        {
          "id": "wm-backward",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "working_memory",
          "qType": "span",
          "maxVal": 4,
          "sequences": [
            "۲-۵",
            "۹-۴-۱",
            "۷-۲-۸-۳",
            "۵-۱-۹-۴-۶"
          ],
          "text_fa": "فراخوانی معکوس ارقام (بالاترین طول صحیح از ۰ تا ۴)",
          "options": [
            {
              "value": 0,
              "label": "0"
            },
            {
              "value": 1,
              "label": "1"
            },
            {
              "value": 2,
              "label": "2"
            },
            {
              "value": 3,
              "label": "3"
            },
            {
              "value": 4,
              "label": "4"
            }
          ]
        },
        {
          "id": "speed-net",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "processing_speed",
          "qType": "speed_game",
          "maxVal": 24,
          "durationSec": 60,
          "symbols": [
            "bi-star-fill",
            "bi-clipboard2-pulse",
            "bi-clipboard2-pulse",
            "bi-clipboard2-pulse",
            "bi-clipboard2-pulse",
            "bi-heart-fill",
            "bi-suit-club-fill",
            "bi-sun-fill"
          ],
          "text_fa": "بازی ۶۰ ثانیه‌ای تطبیق نمادها (سرعت پردازش)",
          "options": [
            {
              "value": 0,
              "label": "0"
            },
            {
              "value": 24,
              "label": "24"
            }
          ]
        },
        {
          "id": "matrix-1",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "visual_reasoning",
          "qType": "matrix",
          "shape": "circle",
          "color": "#e6a54a",
          "correctValue": 1,
          "text_fa": "الگوی دیداری شماره 1: کدام اندازه الگو را کامل می‌کند؟",
          "options": [
            {
              "value": 1,
              "label": "کوچک"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "بزرگ"
            }
          ]
        },
        {
          "id": "matrix-2",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "visual_reasoning",
          "qType": "matrix",
          "shape": "square",
          "color": "#c0392b",
          "correctValue": 2,
          "text_fa": "الگوی دیداری شماره 2: کدام اندازه الگو را کامل می‌کند؟",
          "options": [
            {
              "value": 1,
              "label": "کوچک"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "بزرگ"
            }
          ]
        },
        {
          "id": "matrix-3",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "visual_reasoning",
          "qType": "matrix",
          "shape": "triangle",
          "color": "#7d5ba6",
          "correctValue": 3,
          "text_fa": "الگوی دیداری شماره 3: کدام اندازه الگو را کامل می‌کند؟",
          "options": [
            {
              "value": 1,
              "label": "کوچک"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "بزرگ"
            }
          ]
        },
        {
          "id": "matrix-4",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "visual_reasoning",
          "qType": "matrix",
          "shape": "diamond",
          "color": "#2a6f6f",
          "correctValue": 1,
          "text_fa": "الگوی دیداری شماره 4: کدام اندازه الگو را کامل می‌کند؟",
          "options": [
            {
              "value": 1,
              "label": "کوچک"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "بزرگ"
            }
          ]
        },
        {
          "id": "matrix-5",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "visual_reasoning",
          "qType": "matrix",
          "shape": "circle",
          "color": "#e6a54a",
          "correctValue": 2,
          "text_fa": "الگوی دیداری شماره 5: کدام اندازه الگو را کامل می‌کند؟",
          "options": [
            {
              "value": 1,
              "label": "کوچک"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "بزرگ"
            }
          ]
        },
        {
          "id": "matrix-6",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "visual_reasoning",
          "qType": "matrix",
          "shape": "square",
          "color": "#c0392b",
          "correctValue": 3,
          "text_fa": "الگوی دیداری شماره 6: کدام اندازه الگو را کامل می‌کند؟",
          "options": [
            {
              "value": 1,
              "label": "کوچک"
            },
            {
              "value": 2,
              "label": "متوسط"
            },
            {
              "value": 3,
              "label": "بزرگ"
            }
          ]
        },
        {
          "id": "att-hits",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "attention",
          "qType": "number",
          "maxVal": 20,
          "text_fa": "تعداد اهداف درست‌یافت‌شده در آزمون حذف علامت (از ۲۰)",
          "options": [
            {
              "value": 0,
              "label": "0"
            },
            {
              "value": 20,
              "label": "20"
            }
          ]
        },
        {
          "id": "att-comm",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "attention",
          "qType": "number",
          "maxVal": 20,
          "text_fa": "تعداد علامت‌های اشتباه / خطای ارتکاب (از ۲۰)",
          "options": [
            {
              "value": 0,
              "label": "0"
            },
            {
              "value": 20,
              "label": "20"
            }
          ]
        },
        {
          "id": "executive-1",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "executive",
          "qType": "mcq",
          "correctValue": 1,
          "text_fa": "برای پختن یک تخم‌مرغ آب‌پز، کدام ترتیب صحیح است؟",
          "options": [
            {
              "value": 0,
              "label": "پوست کندن، جوشاندن آب، گذاشتن تخم‌مرغ"
            },
            {
              "value": 1,
              "label": "جوشاندن آب، گذاشتن تخم‌مرغ، صبر کردن"
            },
            {
              "value": 2,
              "label": "خوردن، جوشاندن، گذاشتن"
            },
            {
              "value": 3,
              "label": "صبر کردن، جوشاندن، خوردن"
            }
          ]
        },
        {
          "id": "executive-2",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "executive",
          "qType": "mcq",
          "correctValue": 0,
          "text_fa": "قبل از رفتن به مدرسه، اول باید چه کاری انجام داد؟",
          "options": [
            {
              "value": 0,
              "label": "تکالیف شب قبل را آماده کرد"
            },
            {
              "value": 1,
              "label": "درِ خانه را قفل کرد و رفت"
            },
            {
              "value": 2,
              "label": "به مدرسه زنگ زد"
            },
            {
              "value": 3,
              "label": "هیچ‌کدام"
            }
          ]
        },
        {
          "id": "executive-3",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "executive",
          "qType": "mcq",
          "correctValue": 0,
          "text_fa": "اگر بخواهی یک اتاق را مرتب کنی، اول چه کاری می‌کنی؟",
          "options": [
            {
              "value": 0,
              "label": "همه چیز را در جای اصلی خودش می‌گذاری"
            },
            {
              "value": 1,
              "label": "فقط تخت را مرتب می‌کنی"
            },
            {
              "value": 2,
              "label": "چیزی جمع نمی‌کنی"
            },
            {
              "value": 3,
              "label": "اول تلویزیون را روشن می‌کنی"
            }
          ]
        },
        {
          "id": "executive-4",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "executive",
          "qType": "mcq",
          "correctValue": 0,
          "text_fa": "کدام یک نشان‌دهنده برنامه‌ریزی خوب برای فردا صبح است؟",
          "options": [
            {
              "value": 0,
              "label": "آماده کردن کیف و لباس شب قبل"
            },
            {
              "value": 1,
              "label": "صبح با عجله همه چیز را پیدا کردن"
            },
            {
              "value": 2,
              "label": "فراموش کردن وسایل"
            },
            {
              "value": 3,
              "label": "دیر بیدار شدن"
            }
          ]
        },
        {
          "id": "executive-5",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "executive",
          "qType": "mcq",
          "correctValue": 0,
          "text_fa": "اگر وسط انجام یک بازی، وقت ناهار شود چه کار درستی است؟",
          "options": [
            {
              "value": 0,
              "label": "بازی را متوقف کرده و برای ناهار بروی"
            },
            {
              "value": 1,
              "label": "بازی را ادامه دهی و ناهار نخوری"
            },
            {
              "value": 2,
              "label": "به کسی نگویی"
            },
            {
              "value": 3,
              "label": "داد بزنی"
            }
          ]
        },
        {
          "id": "executive-6",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "executive",
          "qType": "mcq",
          "correctValue": 0,
          "text_fa": "برای انجام سه تکلیف مدرسه، بهترین روش چیست؟",
          "options": [
            {
              "value": 0,
              "label": "اول ساده‌ترین یا مهم‌ترین را انتخاب و به‌ترتیب انجام دهی"
            },
            {
              "value": 1,
              "label": "همه را هم‌زمان شروع کنی"
            },
            {
              "value": 2,
              "label": "هیچ‌کدام را انجام ندهی"
            },
            {
              "value": 3,
              "label": "فقط آخرین تکلیف را انجام دهی"
            }
          ]
        },
        {
          "id": "general_knowledge-1",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "general_knowledge",
          "qType": "mcq",
          "correctValue": 2,
          "text_fa": "چند روز در یک هفته وجود دارد؟",
          "options": [
            {
              "value": 0,
              "label": "۵"
            },
            {
              "value": 1,
              "label": "۶"
            },
            {
              "value": 2,
              "label": "۷"
            },
            {
              "value": 3,
              "label": "۸"
            }
          ]
        },
        {
          "id": "general_knowledge-2",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "general_knowledge",
          "qType": "mcq",
          "correctValue": 0,
          "text_fa": "آب در چه دمایی یخ می‌زند؟ (تقریبی)",
          "options": [
            {
              "value": 0,
              "label": "۰ درجه"
            },
            {
              "value": 1,
              "label": "۵۰ درجه"
            },
            {
              "value": 2,
              "label": "۱۰۰ درجه"
            },
            {
              "value": 3,
              "label": "۲۰ درجه"
            }
          ]
        },
        {
          "id": "general_knowledge-3",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "general_knowledge",
          "qType": "mcq",
          "correctValue": 1,
          "text_fa": "کدام یک میوه است؟",
          "options": [
            {
              "value": 0,
              "label": "هویج"
            },
            {
              "value": 1,
              "label": "سیب"
            },
            {
              "value": 2,
              "label": "خیار"
            },
            {
              "value": 3,
              "label": "کاهو"
            }
          ]
        },
        {
          "id": "general_knowledge-4",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "general_knowledge",
          "qType": "mcq",
          "correctValue": 2,
          "text_fa": "خورشید از کدام جهت طلوع می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "غرب"
            },
            {
              "value": 1,
              "label": "شمال"
            },
            {
              "value": 2,
              "label": "شرق"
            },
            {
              "value": 3,
              "label": "جنوب"
            }
          ]
        },
        {
          "id": "general_knowledge-5",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "general_knowledge",
          "qType": "mcq",
          "correctValue": 1,
          "text_fa": "برای شنیدن از کدام عضو استفاده می‌کنیم؟",
          "options": [
            {
              "value": 0,
              "label": "چشم"
            },
            {
              "value": 1,
              "label": "گوش"
            },
            {
              "value": 2,
              "label": "بینی"
            },
            {
              "value": 3,
              "label": "دست"
            }
          ]
        },
        {
          "id": "general_knowledge-6",
          "form": "examiner",
          "ageGroup": "default",
          "subscale": "general_knowledge",
          "qType": "mcq",
          "correctValue": 0,
          "text_fa": "کدام حیوان در آب زندگی می‌کند؟",
          "options": [
            {
              "value": 0,
              "label": "ماهی"
            },
            {
              "value": 1,
              "label": "گربه"
            },
            {
              "value": 2,
              "label": "سگ"
            },
            {
              "value": 3,
              "label": "اسب"
            }
          ]
        }
      ]
    }
  }
];
