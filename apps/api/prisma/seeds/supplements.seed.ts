import { PrismaClient, SupplementCategory, HalalStatus, Country } from '@prisma/client';

export async function seedSupplements(prisma: PrismaClient) {
  const supplements = [
    {
      nameAr: "واي بروتين كونسنتريت",
      nameEn: "Whey Protein Concentrate",
      category: SupplementCategory.PROTEIN,
      descriptionAr: "أشهر مكمل بروتيني في العالم، مشتق من اللبن، سريع الامتصاص",
      benefitsAr: ["بناء العضلات", "التعافي بعد التمرين", "زيادة البروتين اليومي"],
      dosageAr: "1 سكوب (25-30g) بعد التمرين مباشرة أو في أي وقت خلال اليوم",
      warningsAr: ["ممكن يسبب انتفاخ لناس عندها حساسية اللاكتوز", "مش بديل للأكل الطبيعي"],
      interactions: [{ substance: "creatine", effect: "يمكن الجمع بأمان", severity: "none" }],
      halalStatus: HalalStatus.HALAL,
      isVerified: true
    },
    {
      nameAr: "واي إيزوليت",
      nameEn: "Whey Protein Isolate",
      category: SupplementCategory.PROTEIN,
      descriptionAr: "أنقى شكل من البروتين، 90%+ بروتين، مناسب لحساسية اللاكتوز",
      benefitsAr: ["بروتين عالي النقاء خالي من الدهون والكارب", "سريع الامتصاص جداً للتعافي", "خالي من اللاكتوز والدهون تقريباً"],
      dosageAr: "1 سكوب بعد التمرين",
      warningsAr: ["أغلى من الكونسنتريت", "مش ضروري للمبتدئين"],
      interactions: [],
      halalStatus: HalalStatus.HALAL,
      isVerified: true
    },
    {
      nameAr: "كازين",
      nameEn: "Casein Protein",
      category: SupplementCategory.PROTEIN,
      descriptionAr: "بروتين بطيء الامتصاص يستمر 7-8 ساعات، مثالي للنوم",
      benefitsAr: ["يغذي العضلات بالأحماض الأمينية لفترة طويلة", "يمنع الهدم العضلي أثناء النوم", "يعطي شعور بالشبع لفترة طويلة"],
      dosageAr: "1 سكوب قبل النوم بـ 30 دقيقة",
      warningsAr: ["لا تاخده بعد التمرين — بطيء جداً للتعافي الفوري"],
      interactions: [],
      halalStatus: HalalStatus.HALAL,
      isVerified: true
    },
    {
      nameAr: "ماس جينر",
      nameEn: "Mass Gainer",
      category: SupplementCategory.WEIGHT_GAINERS,
      descriptionAr: "مزيج بروتين وكربوهيدرات لزيادة الوزن للنحفاء",
      benefitsAr: ["يوفر سعرات حرارية عالية بسهولة", "يساعد على زيادة الوزن والكتلة العضلية", "يحتوي على فيتامينات ومعادن مضافة"],
      dosageAr: "1-2 سكوب مع اللبن يومياً",
      warningsAr: ["يحتوي على سكر عالي", "مش مناسب للي عايز يخس", "ممكن يسبب دهون زيادة لو مش بتتمرن"],
      interactions: [],
      halalStatus: HalalStatus.HALAL,
      isVerified: true
    },
    {
      nameAr: "كرياتين مونوهيدريت",
      nameEn: "Creatine Monohydrate",
      category: SupplementCategory.CREATINE,
      descriptionAr: "الأكثر بحثاً علمياً من بين كل المكملات، يزيد القوة والأداء",
      benefitsAr: ["زيادة القوة البدنية والأداء في التمارين الانفجارية", "زيادة حجم العضلات عن طريق حبس المياه داخل العضلة", "تحسين الاستشفاء العضلي ووظائف الدماغ"],
      dosageAr: "3-5g يومياً في أي وقت، مش محتاج loading phase",
      warningsAr: ["اشرب ماء كتير — 3 لتر على الأقل يومياً"],
      interactions: [{ substance: "caffeine", effect: "الكافيين ممكن يقلل فعاليته قليلاً", severity: "low" }],
      halalStatus: HalalStatus.HALAL,
      isVerified: true
    },
    {
      nameAr: "بري ووركاوت",
      nameEn: "Pre-Workout",
      category: SupplementCategory.PRE_WORKOUT,
      descriptionAr: "مزيج من الكافيين والأحماض الأمينية لطاقة وتركيز أعلى في التمرين",
      benefitsAr: ["طاقة هائلة وبومب قوي في التمرين", "زيادة التركيز والانتباه", "تأخير التعب والإجهاد العضلي"],
      dosageAr: "1 سكوب قبل التمرين بـ 20-30 دقيقة",
      warningsAr: ["لا تاخده بعد 4 العصر", "مش مناسب لأمراض القلب", "لا تجمع مع قهوة"],
      interactions: [{ substance: "caffeine_drinks", effect: "لا تجمع مع قهوة أو نسكافيه", severity: "medium" }],
      halalStatus: HalalStatus.HALAL,
      isVerified: true
    },
    {
      nameAr: "سيتروليين مالات",
      nameEn: "Citrulline Malate",
      category: SupplementCategory.PRE_WORKOUT,
      descriptionAr: "حمض أميني يحسن الضخ ويقلل التعب العضلي",
      benefitsAr: ["زيادة تدفق الدم وبومب عضلي قوي جداً", "تحسين قدرة التحمل في المجموعات الطويلة", "تقليل آلام العضلات بعد التمرين"],
      dosageAr: "6-8g قبل التمرين بـ 30 دقيقة",
      warningsAr: ["آمن جداً، ممكن يسبب انتفاخ بسيط في البداية"],
      interactions: [],
      halalStatus: HalalStatus.HALAL,
      isVerified: true
    },
    {
      nameAr: "فيتامين د3 + ك2",
      nameEn: "Vitamin D3 + K2",
      category: SupplementCategory.VITAMINS,
      descriptionAr: "فيتامين مهم جداً لصحة العظام والمناعة والتستوستيرون",
      benefitsAr: ["امتصاص الكالسيوم بكفاءة وتوجيهه للعظام وليس الشرايين", "دعم صحة القلب والمناعة العامة", "تنشيط هرمونات الذكورة وتحسين جودة النوم"],
      dosageAr: "2000-5000 IU يومياً مع وجبة تحتوي على دهون",
      warningsAr: ["لا تاخد جرعات كبيرة بدون تحليل دم", "ك2 ضروري مع د3 لتوجيه الكالسيوم للعظام"],
      interactions: [],
      halalStatus: HalalStatus.HALAL,
      isVerified: true
    },
    {
      nameAr: "أوميغا 3",
      nameEn: "Omega 3",
      category: SupplementCategory.OMEGA,
      descriptionAr: "أحماض دهنية أساسية لصحة القلب والمفاصل وتقليل الالتهاب",
      benefitsAr: ["تقليل الالتهابات وآلام المفاصل بعد التمرين العنيف", "دعم صحة القلب وخفض الدهون الثلاثية", "تحسين التركيز والوظائف العقلية"],
      dosageAr: "2-3 كبسولة مع الأكل يومياً",
      warningsAr: ["ممكن يسبب ريحة السمك — خده بعد الأكل مباشرة"],
      interactions: [],
      halalStatus: HalalStatus.HALAL,
      isVerified: true
    },
    {
      nameAr: "مغنيسيوم جليسينات",
      nameEn: "Magnesium Glycinate",
      category: SupplementCategory.MINERALS,
      descriptionAr: "معدن يساعد على النوم والتعافي العضلي وتقليل الكرامب",
      benefitsAr: ["تحسين جودة النوم والدخول في نوم عميق", "ارتخاء العضلات وتقليل التشنجات والشد العضلي", "تقليل التوتر والقلق العصبي"],
      dosageAr: "300-400mg قبل النوم",
      warningsAr: ["لا تجمع مع المضادات الحيوية", "الجليسينات أفضل من الأوكسيد لامتصاص أقل إسهال"],
      interactions: [],
      halalStatus: HalalStatus.HALAL,
      isVerified: true
    },
    {
      nameAr: "زنك",
      nameEn: "Zinc",
      category: SupplementCategory.MINERALS,
      descriptionAr: "معدن مهم للتستوستيرون والمناعة والتئام الجروح",
      benefitsAr: ["دعم إنتاج التستوستيرون الطبيعي", "تقوية جهاز المناعة ضد نزلات البرد", "تسريع التئام الأنسجة والخلايا العضلية"],
      dosageAr: "25-40mg مع الأكل",
      warningsAr: ["الجرعات العالية +150mg تعمل نقص نحاس", "لا تاخده على معدة فاضية"],
      interactions: [],
      halalStatus: HalalStatus.HALAL,
      isVerified: true
    },
    {
      nameAr: "BCAA",
      nameEn: "BCAA",
      category: SupplementCategory.AMINO_ACIDS,
      descriptionAr: "أحماض أمينية متشعبة تقلل هدم العضلات أثناء التمرين",
      benefitsAr: ["تقليل الإرهاق الذهني والبدني أثناء التمرين", "المساعدة في منع هدم الخلايا العضلية", "تسريع عملية الاستشفاء العضلي"],
      dosageAr: "5-10g أثناء التمرين أو بعده",
      warningsAr: ["مش ضروري لو بتاكل بروتين كافي من الأكل الطبيعي"],
      interactions: [],
      halalStatus: HalalStatus.HALAL,
      isVerified: true
    },
    {
      nameAr: "ل-كارنيتين",
      nameEn: "L-Carnitine",
      category: SupplementCategory.FAT_BURNERS,
      descriptionAr: "يساعد على نقل الدهون للميتوكوندريا لحرقها كطاقة",
      benefitsAr: ["تعزيز تحويل الدهون إلى طاقة مستهلكة", "تحسين الأداء الهوائي والكارديو", "تقليل تراكم حامض اللاكتيك في العضلات"],
      dosageAr: "1000-2000mg قبل الكارديو بـ 30 دقيقة",
      warningsAr: ["مش سحر — لازم كارديو معاه عشان يشتغل", "مش حارق دهون لوحده"],
      interactions: [],
      halalStatus: HalalStatus.HALAL,
      isVerified: true
    },
    {
      nameAr: "كافيين",
      nameEn: "Caffeine",
      category: SupplementCategory.FAT_BURNERS,
      descriptionAr: "محفز طبيعي يزيد الحرق ويحسن التركيز والأداء",
      benefitsAr: ["زيادة معدل الأيض اليومي وحرق السعرات", "رفع مستويات الطاقة والنشاط البدني", "زيادة قوة الانقباض العضلي في الجيم"],
      dosageAr: "100-200mg قبل التمرين",
      warningsAr: ["لا تاخد بعد 3-4 العصر", "ممكن يسبب إدمان", "خفف الجرعة تدريجياً لو هتوقف"],
      interactions: [],
      halalStatus: HalalStatus.HALAL,
      isVerified: true
    },
    {
      nameAr: "كولاجين",
      nameEn: "Collagen",
      category: SupplementCategory.JOINT_SUPPORT,
      descriptionAr: "بروتين الغضاريف والمفاصل والبشرة",
      benefitsAr: ["دعم مرونة وصحة المفاصل والأوتار", "تقليل آلام المفاصل الناتجة عن الأوزان الثقيلة", "تحسين صحة البشرة والشعر والأظافر"],
      dosageAr: "10-15g مع فيتامين ج لامتصاص أحسن",
      warningsAr: ["خده مع عصير برتقان أو فيتامين ج مباشرة"],
      interactions: [],
      halalStatus: HalalStatus.HALAL,
      isVerified: true
    },
    {
      nameAr: "جلوكوزامين + كوندرويتين",
      nameEn: "Glucosamine + Chondroitin",
      category: SupplementCategory.JOINT_SUPPORT,
      descriptionAr: "دعم الغضاريف وتقليل آلام المفاصل المزمنة",
      benefitsAr: ["تجديد بناء الغضاريف المتآكلة حول المفاصل", "زيادة المادة اللزجة المفصلية لسهولة الحركة", "تخفيف الآلام المزمنة في الركب والأكتاف"],
      dosageAr: "1500mg جلوكوزامين + 1200mg كوندرويتين يومياً",
      warningsAr: ["يحتاج 4-6 أسابيع قبل ما تحس بفرق واضح"],
      interactions: [],
      halalStatus: HalalStatus.HALAL,
      isVerified: true
    },
    {
      nameAr: "ميلاتونين",
      nameEn: "Melatonin",
      category: SupplementCategory.SLEEP_RECOVERY,
      descriptionAr: "هرمون النوم الطبيعي لتحسين جودة النوم والتعافي",
      benefitsAr: ["تنظيم ساعات النوم وعلاج الأرق", "تسريع الدخول في النوم ومقاومة اضطرابات السفر", "زيادة فترات النوم العميق للتعافي الهرموني للجسد"],
      dosageAr: "0.5-3mg قبل النوم بـ 30 دقيقة",
      warningsAr: ["الأقل أحسن — لا تاخد أكتر من 3mg", "مش مهدئ — بس ينظم دورة النوم"],
      interactions: [],
      halalStatus: HalalStatus.HALAL,
      isVerified: true
    },
    {
      nameAr: "أشواجاندا",
      nameEn: "Ashwagandha",
      category: SupplementCategory.HERBS,
      descriptionAr: "عشبة تقلل الكورتيزول وتحسن النوم والطاقة والتستوستيرون",
      benefitsAr: ["تقليل هرمون التوتر الكورتيزول بشكل ملحوظ", "تحسين القوة العضلية وزيادة التستوستيرون", "زيادة جودة الاسترخاء والنوم الهادئ"],
      dosageAr: "300-600mg يومياً",
      warningsAr: ["لا تاخده مع أدوية الغدة الدرقية", "يحتاج 4-8 أسابيع للنتايج"],
      interactions: [],
      halalStatus: HalalStatus.HALAL,
      isVerified: true
    },
    {
      nameAr: "فيتامين ب كومبلكس",
      nameEn: "Vitamin B Complex",
      category: SupplementCategory.VITAMINS,
      descriptionAr: "مجموعة فيتامينات ب للطاقة وصحة الأعصاب واستقلاب البروتين",
      benefitsAr: ["تحسين استخلاص الطاقة من الكارب والدهون والبروتين", "دعم صحة الخلايا العصبية والوقاية من التنميل", "دعم إنتاج كرات الدم الحمراء"],
      dosageAr: "حبة واحدة مع الفطار يومياً",
      warningsAr: ["ممكن يخلي البول أصفر داكن — طبيعي تماماً"],
      interactions: [],
      halalStatus: HalalStatus.HALAL,
      isVerified: true
    },
    {
      nameAr: "جلوتامين",
      nameEn: "Glutamine",
      category: SupplementCategory.AMINO_ACIDS,
      descriptionAr: "حمض أميني للتعافي وصحة الجهاز الهضمي والمناعة",
      benefitsAr: ["دعم بطانة الأمعاء وصحة القولون", "تحسين الاستشفاء العضلي العام", "تعزيز المناعة وصحة الجهاز المناعي"],
      dosageAr: "5g بعد التمرين",
      warningsAr: ["آمن جداً حتى بجرعات عالية"],
      interactions: [],
      halalStatus: HalalStatus.HALAL,
      isVerified: true
    }
  ];

  const stores = [
    { name: "نيوتريشن زون مصر" },
    { name: "أمازون مصر" },
    { name: "سوبر سبليمنتس" }
  ];

  for (const supp of supplements) {
    const createdSupp = await prisma.supplement.upsert({
      where: { id: supp.nameEn },
      update: {},
      create: {
        id: supp.nameEn,
        nameAr: supp.nameAr,
        nameEn: supp.nameEn,
        category: supp.category,
        descriptionAr: supp.descriptionAr,
        benefitsAr: supp.benefitsAr,
        dosageAr: supp.dosageAr,
        warningsAr: supp.warningsAr,
        interactions: supp.interactions,
        halalStatus: supp.halalStatus,
        isVerified: supp.isVerified
      }
    });

    for (const store of stores) {
      await prisma.buyLink.create({
        data: {
          supplementId: createdSupp.id,
          storeName: store.name,
          url: "PLACEHOLDER_ADMIN_FILL",
          priceEGP: null,
          country: Country.EGYPT
        }
      });
    }
  }
}
