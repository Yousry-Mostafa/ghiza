import { PrismaClient, MuscleGroup, FitnessLevel, GoalType, Equipment } from '@prisma/client';

export async function seedSplits(prisma: PrismaClient) {
  // 1. Seed Exercises
  const exercisesData = [
    {
      id: "bench-press",
      nameAr: "بنش بريس بالبار",
      nameEn: "Barbell Bench Press",
      muscleGroup: MuscleGroup.CHEST,
      secondaryMuscles: [MuscleGroup.SHOULDERS_FRONT, MuscleGroup.TRICEPS],
      descriptionAr: "التمرين الأساسي لبناء وتضخيم عضلة الصدر كاملة.",
      instructionsAr: [
        "اتمدد على البنش الأفقي",
        "البار فوق منتصف صدرك",
        "انزل ببطء لمس صدرك",
        "ادفع للأعلى مع عصر الصدر"
      ],
      tipsAr: [
        "ركز على عصر الصدر مش بس رفع الوزن",
        "ظهرك ينحني طبيعياً",
        "قدمك ثابتة على الأرض"
      ],
      commonMistakesAr: [
        "ترفع الأرداف عن البنش",
        "المرفقين منفرجين 90 درجة — خليهم 45-75"
      ],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.BARBELL, Equipment.MACHINE]
    },
    {
      id: "incline-dumbbell-press",
      nameAr: "انكلاين دمبل بريس",
      nameEn: "Incline Dumbbell Press",
      muscleGroup: MuscleGroup.CHEST,
      secondaryMuscles: [MuscleGroup.SHOULDERS_FRONT, MuscleGroup.TRICEPS],
      descriptionAr: "تمرين يستهدف الصدر العلوي لتعريض الجزء العلوي من الكتف والصدر.",
      instructionsAr: [
        "البنش على زاوية 30-45 درجة",
        "الدمبل على مستوى صدرك العلوي",
        "ادفع للأعلى وعصر الصدر العلوي"
      ],
      tipsAr: [
        "30 درجة أحسن من 45 لتفعيل الصدر العلوي أكتر"
      ],
      commonMistakesAr: [
        "جعل الزاوية حادة جداً مما يحول الجهد إلى الكتف الأمامي بالكامل"
      ],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.DUMBBELL]
    },
    {
      id: "cable-fly",
      nameAr: "كابل فلاي أو بيك ديك",
      nameEn: "Cable Fly / Pec Deck",
      muscleGroup: MuscleGroup.CHEST,
      secondaryMuscles: [],
      descriptionAr: "تمرين عزل يستهدف الصدر في وضع التمدد الكامل والعصر الأقصى.",
      instructionsAr: [
        "امسك بكرات الكابل واقف في المنتصف",
        "ضم اليدين أمام الصدر مع انحناء خفيف في الكوع",
        "ارجع ببطء لوضع التمدد وعصر الصدر بالكامل"
      ],
      tipsAr: [
        "ركز على العصرة في منتصف الحركة",
        "مش محتاج وزن تقيل هنا"
      ],
      commonMistakesAr: [
        "ثني الكوع بشكل مبالغ فيه ليصبح كأنه تمرين دفع"
      ],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.CABLE, Equipment.MACHINE]
    },
    {
      id: "overhead-press",
      nameAr: "أوفرهيد برس بالبار",
      nameEn: "Barbell Overhead Press",
      muscleGroup: MuscleGroup.SHOULDERS_FRONT,
      secondaryMuscles: [MuscleGroup.TRICEPS, MuscleGroup.TRAPS],
      descriptionAr: "تمرين مركب رائع لبناء قوة الكتف بالكامل وعضلات الجذع.",
      instructionsAr: [
        "وقف أو قاعد",
        "البار على مستوى الترقوة",
        "ادفع للأعلى فوق الراس",
        "ارجع ببطء"
      ],
      tipsAr: [
        "الكور مشدود طول الوقت",
        "لا تحني الظهر للخلف"
      ],
      commonMistakesAr: [
        "تقوس الظهر السفلي بشكل مبالغ فيه لدفع الوزن"
      ],
      difficulty: FitnessLevel.INTERMEDIATE,
      equipment: [Equipment.BARBELL]
    },
    {
      id: "dumbbell-shoulder-press",
      nameAr: "دمبل شولدر برس",
      nameEn: "Dumbbell Shoulder Press",
      muscleGroup: MuscleGroup.SHOULDERS_FRONT,
      secondaryMuscles: [MuscleGroup.TRICEPS],
      descriptionAr: "تمرين لبناء الكتف الأمامي مع إعطاء حرية حركة أكبر للمفاصل مقارنة بالبار.",
      instructionsAr: [
        "اقعد على كرسي مائل بزاوية قائمة تقريباً",
        "امسك الدمبلز على مستوى الأذنين",
        "ادفع للأعلى وقرب الدمبلين في القمة"
      ],
      tipsAr: [
        "الكوع 90 درجة في البداية"
      ],
      commonMistakesAr: [
        "نزول خفيف غير كامل المدى للحركة"
      ],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.DUMBBELL]
    },
    {
      id: "lateral-raises",
      nameAr: "ليترال ريزز",
      nameEn: "Dumbbell Lateral Raise",
      muscleGroup: MuscleGroup.SHOULDERS_LATERAL,
      secondaryMuscles: [MuscleGroup.TRAPS],
      descriptionAr: "التمرين الأفضل لإعطاء الكتف المظهر العريض ثنائي الأبعاد.",
      instructionsAr: [
        "واقف أو قاعد",
        "الدمبل على جنبيك",
        "ارفع للجانب لمستوى الكتف",
        "انزل ببطء"
      ],
      tipsAr: [
        "مرفقك أعلى من رسغك",
        "متحركش كتير — ابعد عن الهزازة",
        "وزن خفيف وعصرة قوية"
      ],
      commonMistakesAr: [
        "رفع الأكتاف للأعلى أثناء الحركة",
        "استخدام وزن تقيل مع هزازة"
      ],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.DUMBBELL]
    },
    {
      id: "triceps-pushdown",
      nameAr: "تراي سيبس بوشداون كابل",
      nameEn: "Cable Triceps Pushdown",
      muscleGroup: MuscleGroup.TRICEPS,
      secondaryMuscles: [],
      descriptionAr: "تمرين لعزل الترايسبس بالتركيز على الرأس الجانبي والخارجي.",
      instructionsAr: [
        "وقف قدام الكابل",
        "الكوع ثابت على جنبك",
        "ادفع للأسفل وعصر الترايسبس"
      ],
      tipsAr: [
        "الكوع ثابت — بس الساعد هو اللي بيتحرك"
      ],
      commonMistakesAr: [
        "تحريك الكوع بعيداً عن الجذع أو استخدام الجسد بالكامل للضغط"
      ],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.CABLE]
    },
    {
      id: "skull-crasher",
      nameAr: "سكال كراشر",
      nameEn: "Skull Crusher",
      muscleGroup: MuscleGroup.TRICEPS,
      secondaryMuscles: [],
      descriptionAr: "تمرين رائع يمدد الرأس الطويل لعضلة الترايسبس بشكل ممتاز.",
      instructionsAr: [
        "اتمدد على بنش مستوٍ",
        "البار أو الدمبل فوق وجهك وبزاوية مائلة للخلف قليلاً",
        "انزل للجبهة وارجع للأعلى"
      ],
      tipsAr: [
        "الكوع ثابت — بس الجزء من الكوع للرسغ يتحرك",
        "وزن معقول مش تقيل"
      ],
      commonMistakesAr: [
        "تحريك الكوع للأمام والخلف",
        "وزن تقيل جداً مع خطر على الرأس"
      ],
      difficulty: FitnessLevel.INTERMEDIATE,
      equipment: [Equipment.BARBELL, Equipment.DUMBBELL]
    },
    {
      id: "deadlift",
      nameAr: "ديدليفت",
      nameEn: "Barbell Deadlift",
      muscleGroup: MuscleGroup.BACK,
      secondaryMuscles: [MuscleGroup.HAMSTRINGS, MuscleGroup.GLUTES, MuscleGroup.TRAPS],
      descriptionAr: "تمرين القوة المطلق. يبني الجزء الخلفي من الجسد بالكامل.",
      instructionsAr: [
        "وقف قدام البار",
        "اقبض البار بعرض الكتفين",
        "ظهرك مستقيم",
        "ارفع بدفع الأرجل مش بسحب الظهر"
      ],
      tipsAr: [
        "الظهر مستقيم طول الوقت — ده الأهم",
        "نظرك للأمام أو الأسفل قليلاً مش للأعلى"
      ],
      commonMistakesAr: [
        "تقوس الظهر",
        "الركب بتنضغط للداخل"
      ],
      difficulty: FitnessLevel.ADVANCED,
      equipment: [Equipment.BARBELL]
    },
    {
      id: "barbell-row",
      nameAr: "باربل رو",
      nameEn: "Barbell Row",
      muscleGroup: MuscleGroup.LATS,
      secondaryMuscles: [MuscleGroup.BACK, MuscleGroup.BICEPS],
      descriptionAr: "تمرين مركب لزيادة سمك عضلات الظهر والمجنص.",
      instructionsAr: [
        "انحني بالظهر بزاوية 45 درجة مع ثني الركبتين قليلاً",
        "امسك البار بقبضة أوسع من الكتف",
        "اسحب البار للحزام وعصر عضلات الظهر"
      ],
      tipsAr: [
        "اسحب للحزام مش للصدر",
        "الظهر ينحني 45 درجة"
      ],
      commonMistakesAr: [
        "الوقوف بشكل مستقيم جداً وسحب البار بالذراعين فقط"
      ],
      difficulty: FitnessLevel.INTERMEDIATE,
      equipment: [Equipment.BARBELL]
    },
    {
      id: "lat-pulldown",
      nameAr: "لات بولداون",
      nameEn: "Lat Pulldown",
      muscleGroup: MuscleGroup.LATS,
      secondaryMuscles: [MuscleGroup.BICEPS],
      descriptionAr: "تمرين ممتاز لبناء العرض للظهر (شكل الـ V).",
      instructionsAr: [
        "قاعد على الماكينة",
        "اسحب البار لصدرك العلوي",
        "ارجع ببطء"
      ],
      tipsAr: [
        "اسحب بمرفقيك مش بإيديك",
        "الصدر مشدود للأمام"
      ],
      commonMistakesAr: [
        "الأرجحة بالجسد للخلف بقوة لسحب الوزن"
      ],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.MACHINE]
    },
    {
      id: "seated-cable-row",
      nameAr: "سيتد كابل رو",
      nameEn: "Seated Cable Row",
      muscleGroup: MuscleGroup.BACK,
      secondaryMuscles: [MuscleGroup.LATS, MuscleGroup.BICEPS],
      descriptionAr: "تمرين سحب بالتركيز على وسط الظهر لبناء الكثافة.",
      instructionsAr: [
        "اقعد ممسكاً بالمقبض وقدميك ثابتة على القاعدة",
        "حافظ على ظهرك مستقيماً",
        "اسحب للبطن",
        "عصر الظهر في نهاية الحركة"
      ],
      tipsAr: [
        "اسحب للبطن"
      ],
      commonMistakesAr: [
        "تحريك الظهر للأمام والخلف بشكل مفرط"
      ],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.CABLE, Equipment.MACHINE]
    },
    {
      id: "face-pull",
      nameAr: "فيس بول",
      nameEn: "Cable Face Pull",
      muscleGroup: MuscleGroup.SHOULDERS_REAR,
      secondaryMuscles: [MuscleGroup.TRAPS],
      descriptionAr: "تمرين وقائي ممتاز لصحة الكتف واستهداف الأكتاف الخلفية.",
      instructionsAr: [
        "الكابل على مستوى الوجه",
        "اسحب للوجه مع فرد المرفقين للجانب وتدوير الكتف خارجياً"
      ],
      tipsAr: [
        "مهم جداً لصحة الكتف — متتخطاهوش أبداً"
      ],
      commonMistakesAr: [
        "استخدام أوزان ثقيلة جداً وأرجحة الجسد"
      ],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.CABLE]
    },
    {
      id: "dumbbell-curl",
      nameAr: "دمبل كيرل",
      nameEn: "Dumbbell Bicep Curl",
      muscleGroup: MuscleGroup.BICEPS,
      secondaryMuscles: [MuscleGroup.FOREARMS],
      descriptionAr: "تمرين عزل البايسبس التقليدي مع إمكانية تدوير الرسغ لتفعيل كامل العضلة.",
      instructionsAr: [
        "واقف أو قاعد",
        "الدمبل على جنبيك",
        "ارفع بلف الرسغ للخارج وعصر البايسبس في القمة"
      ],
      tipsAr: [
        "الكوع ثابت على جنبك",
        "عصر البايسبس في القمة"
      ],
      commonMistakesAr: [
        "أرجحة الظهر واستخدام عزم الرفع"
      ],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.DUMBBELL]
    },
    {
      id: "hammer-curl",
      nameAr: "هامر كيرل",
      nameEn: "Hammer Curl",
      muscleGroup: MuscleGroup.BICEPS,
      secondaryMuscles: [MuscleGroup.FOREARMS],
      descriptionAr: "يستهدف العضلة العضدية وعضلات الساعد الخارجية.",
      instructionsAr: [
        "امسك الدمبلز بقبضة محايدة (كف اليد يواجه بعضهما)",
        "ارفع الوزن للأعلى دون تدوير الرسغ",
        "انزل ببطء"
      ],
      tipsAr: [
        "الإمساك محايد (الإبهام للأعلى)",
        "يشغل البراكياليس والجزء الخارجي"
      ],
      commonMistakesAr: [
        "تأرجح الكوع"
      ],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.DUMBBELL]
    },
    {
      id: "squat",
      nameAr: "سكوات بالبار",
      nameEn: "Barbell Squat",
      muscleGroup: MuscleGroup.QUADS,
      secondaryMuscles: [MuscleGroup.GLUTES, MuscleGroup.HAMSTRINGS],
      descriptionAr: "ملك تمارين الأرجل للتضخيم والقوة البدنية الكلية.",
      instructionsAr: [
        "البار على الترابيزيوس",
        "قدميك بعرض الكتفين",
        "انزل لما الفخذ يبقى موازي الأرض",
        "ارجع للأعلى"
      ],
      tipsAr: [
        "ركبتك فوق صوابعك",
        "ظهرك مستقيم",
        "الكعب على الأرض"
      ],
      commonMistakesAr: [
        "الركب بتنضغط للداخل",
        "الكعب بيترفع"
      ],
      difficulty: FitnessLevel.INTERMEDIATE,
      equipment: [Equipment.BARBELL]
    },
    {
      id: "leg-press",
      nameAr: "ليج بريس",
      nameEn: "Leg Press",
      muscleGroup: MuscleGroup.QUADS,
      secondaryMuscles: [MuscleGroup.GLUTES, MuscleGroup.HAMSTRINGS],
      descriptionAr: "بديل ممتاز للسكوات يسمح بدفع أوزان ثقيلة بأمان تام على الظهر.",
      instructionsAr: [
        "اجلس على ماكينة الليج بريس وضع قدميك على المنصة",
        "افك قفل الأمان وانزل ببطء بالركبتين نحو صدرك",
        "ادفع المنصة للأعلى باستخدام الأرجل"
      ],
      tipsAr: [
        "القدمين في منتصف البلاتفورم",
        "لا تقفل ركبتيك بالكامل في الأعلى"
      ],
      commonMistakesAr: [
        "رفع الظهر أو المؤخرة عن مقعد الماكينة في الجزء السفلي"
      ],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.MACHINE]
    },
    {
      id: "leg-extension",
      nameAr: "ليج إكستنشن",
      nameEn: "Leg Extension",
      muscleGroup: MuscleGroup.QUADS,
      secondaryMuscles: [],
      descriptionAr: "تمرين عزل يستهدف تفريد وتحديد عضلات الفخذ الأمامية.",
      instructionsAr: [
        "اجلس على الماكينة وضع الكاحل تحت الوسادة",
        "افرد الأرجل للأعلى بالكامل وعصر الكوادز في القمة",
        "انزل ببطء"
      ],
      tipsAr: [
        "عصر الكوادريسبس في القمة",
        "انزل ببطء"
      ],
      commonMistakesAr: [
        "النزول السريع المعتمد على الجاذبية"
      ],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.MACHINE]
    },
    {
      id: "romanian-deadlift",
      nameAr: "رومانيان ديدليفت",
      nameEn: "Romanian Deadlift",
      muscleGroup: MuscleGroup.HAMSTRINGS,
      secondaryMuscles: [MuscleGroup.GLUTES, MuscleGroup.BACK],
      descriptionAr: "التمرين الأفضل لإطالة وتقوية عضلات الفخذ الخلفية والمؤخرة.",
      instructionsAr: [
        "واقف والبار أمامك",
        "انحني بالورك للخلف مع ظهر مستقيم ورقبة محايدة",
        "احس بالمط في الهامسترينج",
        "ارجع للوقوف مع عصر الجلوتس"
      ],
      tipsAr: [
        "الركبة بتنحني قليلاً بس — مش سكوات",
        "احس بالشد في الخلف"
      ],
      commonMistakesAr: [
        "ثني الركبتين بشكل زائد ليصبح كأنك تفعل سكوات"
      ],
      difficulty: FitnessLevel.INTERMEDIATE,
      equipment: [Equipment.BARBELL, Equipment.DUMBBELL]
    },
    {
      id: "leg-curl",
      nameAr: "ليج كيرل",
      nameEn: "Leg Curl",
      muscleGroup: MuscleGroup.HAMSTRINGS,
      secondaryMuscles: [],
      descriptionAr: "تمرين عزل لاستهداف وتقصير عضلات الفخذ الخلفية.",
      instructionsAr: [
        "استلقِ على البطن أو اجلس حسب نوع الماكينة",
        "اسحب الساقين للخلف ببطء نحو الأرداف وعصر العضلة",
        "ارجع لوضع البداية ببطء"
      ],
      tipsAr: [
        "عصر الهامسترينج في القمة",
        "انزل ببطء مش بسرعة"
      ],
      commonMistakesAr: [
        "استخدام وزن ثقيل يرفع الفخذ عن البنش"
      ],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.MACHINE]
    },
    {
      id: "hip-thrust",
      nameAr: "هيب ثرست",
      nameEn: "Barbell Hip Thrust",
      muscleGroup: MuscleGroup.GLUTES,
      secondaryMuscles: [MuscleGroup.HAMSTRINGS],
      descriptionAr: "تمرين عزل وتركيز لبناء وتضخيم الجلوتس (الأرداف) بكفاءة عالية.",
      instructionsAr: [
        "ظهرك العلوي على بنش مستنداً عليه",
        "البار على الحوض مع حماية (وسادة)",
        "ادفع الحوض للأعلى وعصر الجلوتس بقوة في القمة"
      ],
      tipsAr: [
        "عصر الأرداف في القمة 2 ثانية",
        "ذقنك في صدرك مش لورا"
      ],
      commonMistakesAr: [
        "تقوس الظهر والرقبة للخلف بدلاً من تحريك الحوض فقط"
      ],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.BARBELL]
    },
    {
      id: "calf-raises",
      nameAr: "كاف ريزز",
      nameEn: "Calf Raises",
      muscleGroup: MuscleGroup.CALVES,
      secondaryMuscles: [],
      descriptionAr: "تمرين لاستهداف عضلة السمانة بالكامل.",
      instructionsAr: [
        "قف على منصة مرتفعة بأطراف القدم فقط",
        "انزل ببطء لأقصى عمق ومط",
        "ادفع لأعلى نقطة ممكنة على أطراف أصابعك"
      ],
      tipsAr: [
        "ارفع على أصابعك تماماً",
        "انزل لأقصى مدى للمط"
      ],
      commonMistakesAr: [
        "أداء الحركة بسرعة دون ثبات في التمدد والانقباض"
      ],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.MACHINE, Equipment.DUMBBELL]
    },
    {
      id: "decline-bench-press",
      nameAr: "ديكلاين بنش بريس",
      nameEn: "Decline Bench Press",
      muscleGroup: MuscleGroup.CHEST,
      secondaryMuscles: [MuscleGroup.TRICEPS],
      descriptionAr: "تمرين يستهدف الصدر السفلي لتحديد ورسم العضلة.",
      instructionsAr: [
        "الاستلقاء على بنش مائل للأسفل",
        "إنزال البار ببطء لأسفل الصدر",
        "الدفع للأعلى مع عصر الصدر السفلي"
      ],
      tipsAr: ["استخدم قبضة مريحة للرسغين"],
      commonMistakesAr: ["إسقاط الوزن بسرعة كبيرة على الصدر"],
      difficulty: FitnessLevel.INTERMEDIATE,
      equipment: [Equipment.BARBELL]
    },
    {
      id: "arnold-press",
      nameAr: "أرنولد برس",
      nameEn: "Arnold Press",
      muscleGroup: MuscleGroup.SHOULDERS_FRONT,
      secondaryMuscles: [MuscleGroup.SHOULDERS_LATERAL, MuscleGroup.TRICEPS],
      descriptionAr: "ابتكار أرنولد لتفعيل كامل أجزاء الكتف في حركة واحدة.",
      instructionsAr: [
        "البداية بالراحة لجانب وجهك بالكفوف للداخل",
        "ادفع للأعلى مع تدوير الإيدين للخارج",
        "في القمة الكفوف للخارج"
      ],
      tipsAr: [
        "الحركة الدائرية هي اللي بتميز التمرين ده"
      ],
      commonMistakesAr: [
        "الاستعجال وتأدية تدوير اليد في منتصف الحركة بشكل عشوائي"
      ],
      difficulty: FitnessLevel.INTERMEDIATE,
      equipment: [Equipment.DUMBBELL]
    },
    {
      id: "front-raises",
      nameAr: "فرنت ريزز",
      nameEn: "Dumbbell Front Raise",
      muscleGroup: MuscleGroup.SHOULDERS_FRONT,
      secondaryMuscles: [],
      descriptionAr: "تمرين عزل للكتف الأمامي.",
      instructionsAr: [
        "الوقوف بشكل مستقيم ومسك الدمبلز أمام الفخذين",
        "رفع الذراع للأمام حتى مستوى الكتف ببطء",
        "النزول ببطء"
      ],
      tipsAr: ["لا تتأرجح بالظهر لرفع الدمبل"],
      commonMistakesAr: ["استخدام أوزان ثقيلة تضر بمفاصل الكتف"],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.DUMBBELL]
    },
    {
      id: "bent-over-raise",
      nameAr: "بنت أوفر ريز",
      nameEn: "Bent Over Rear Delt Raise",
      muscleGroup: MuscleGroup.SHOULDERS_REAR,
      secondaryMuscles: [MuscleGroup.TRAPS],
      descriptionAr: "تمرين عزل لبناء وحفر الكتف الخلفي بالانحناء للأمام.",
      instructionsAr: [
        "انحن بالظهر موازياً للأرض تقريباً",
        "ارفع الدمبلز للجانبين كأنك تفرد جناحيك",
        "اعصر الكتف الخلفي في القمة ثم انزل ببطء"
      ],
      tipsAr: ["ركز على ألا تسحب بلوح الكتف بل بمفاصل الأكتاف الخلفية"],
      commonMistakesAr: ["استخدام عضلات الظهر العلوي بالكامل بدلاً من الكتف الخلفي"],
      difficulty: FitnessLevel.INTERMEDIATE,
      equipment: [Equipment.DUMBBELL]
    },
    {
      id: "pull-ups",
      nameAr: "بول أبس أو لات بولداون",
      nameEn: "Pull-ups",
      muscleGroup: MuscleGroup.LATS,
      secondaryMuscles: [MuscleGroup.BICEPS, MuscleGroup.BACK],
      descriptionAr: "التمرين الأساسي بوزن الجسم لعرض الظهر وقوته.",
      instructionsAr: [
        "تعلق على عارضة العقلة بقبضة واسعة",
        "اسحب جسدك للأعلى حتى يتعدى ذقنك العارضة",
        "انزل ببطء للوضع الأصلي"
      ],
      tipsAr: ["إذا كنت لا تستطيع أداؤه استخدم جهاز العقلة المساعدة"],
      commonMistakesAr: ["نزول غير كامل يقلل من مدى التمدد العضلي"],
      difficulty: FitnessLevel.INTERMEDIATE,
      equipment: [Equipment.PULL_UP_BAR]
    },
    {
      id: "t-bar-row",
      nameAr: "T-Bar Row",
      nameEn: "T-Bar Row",
      muscleGroup: MuscleGroup.BACK,
      secondaryMuscles: [MuscleGroup.LATS, MuscleGroup.BICEPS],
      descriptionAr: "تمرين سحب بالبار لبناء كتلة وسمك الظهر الأوسط.",
      instructionsAr: [
        "الوقوف فوق جهاز الـ T-Bar",
        "سحب المقابض نحو الصدر ببطء مع عصر الظهر",
        "التمدد الكامل ببطء"
      ],
      tipsAr: ["أبق صدرك مرفوعاً للأعلى وظهرك مستقيماً"],
      commonMistakesAr: ["انحناء الظهر المستمر أثناء السحب العنيف"],
      difficulty: FitnessLevel.INTERMEDIATE,
      equipment: [Equipment.MACHINE, Equipment.BARBELL]
    },
    {
      id: "one-arm-row",
      nameAr: "ون آرم دمبل رو",
      nameEn: "One-Arm Dumbbell Row",
      muscleGroup: MuscleGroup.LATS,
      secondaryMuscles: [MuscleGroup.BACK, MuscleGroup.BICEPS],
      descriptionAr: "تمرين سحب أحادي الجانب لتفادي الفروقات العضلية وزيادة المدى الحركي.",
      instructionsAr: [
        "ضع ركبتك ويدك على البنش واستقامة ظهرك",
        "اسحب الدمبل باليد الأخرى نحو الحوض ببطء",
        "ارجع للأسفل لتمديد العضلة"
      ],
      tipsAr: ["اسحب دمبلك نحو خصرك وليس صدرك"],
      commonMistakesAr: ["أرجحة الكتف للأعلى مع كل تكرار"],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.DUMBBELL]
    },
    {
      id: "barbell-curl",
      nameAr: "باربيل كيرل",
      nameEn: "Barbell Bicep Curl",
      muscleGroup: MuscleGroup.BICEPS,
      secondaryMuscles: [MuscleGroup.FOREARMS],
      descriptionAr: "التمرين البنائي الأقوى لكتلة عضلة البايسبس.",
      instructionsAr: [
        "الوقوف مستقيماً ومسك البار بقبضة عرض الكتفين",
        "رفع البار للأعلى نحو الكتفين ببطء بالاعتماد على البايسبس فقط",
        "النزول ببطء"
      ],
      tipsAr: ["أبق مرفقيك ملتصقين بجانبيك"],
      commonMistakesAr: ["استخدام أرجحة الظهر لدفع البار"],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.BARBELL]
    },
    {
      id: "incline-curl",
      nameAr: "انكلاين دمبل كيرل",
      nameEn: "Incline Dumbbell Bicep Curl",
      muscleGroup: MuscleGroup.BICEPS,
      secondaryMuscles: [],
      descriptionAr: "يضع البايسبس في وضعية إطالة شديدة لاستهداف الرأس الطويل للعضلة.",
      instructionsAr: [
        "الجلوس على بنش مائل بزاوية 45 درجة تقريباً",
        "ترك ذراعيك تتدلى لأسفل",
        "رفع الدمبلز مع تثبيت الأكتاف والمرفقين"
      ],
      tipsAr: ["تحكم في النزول السلبي فهو الأهم هنا"],
      commonMistakesAr: ["تحريك المرفقين للأمام مما يقلل المط العضلي المفيد"],
      difficulty: FitnessLevel.INTERMEDIATE,
      equipment: [Equipment.DUMBBELL]
    },
    {
      id: "concentration-curl",
      nameAr: "كونسنتريشن كيرل",
      nameEn: "Concentration Curl",
      muscleGroup: MuscleGroup.BICEPS,
      secondaryMuscles: [],
      descriptionAr: "تمرين عزل تام للبايسبس لبناء قمة العضلة (Bicep Peak).",
      instructionsAr: [
        "الجلوس على حافة البنش ثنائياً",
        "إسناد الكوع على الفخذ الداخلي",
        "رفع الدمبل ببطء نحو الوجه"
      ],
      tipsAr: ["اعصر العضلة بقوة في القمة لمدة ثانية"],
      commonMistakesAr: ["تحريك الفخذ والاعتماد عليه للمساعدة"],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.DUMBBELL]
    },
    {
      id: "lunges",
      nameAr: "لانجز",
      nameEn: "Dumbbell Lunges",
      muscleGroup: MuscleGroup.QUADS,
      secondaryMuscles: [MuscleGroup.GLUTES, MuscleGroup.HAMSTRINGS],
      descriptionAr: "تمرين طعن لبناء الأرجل والتوازن وتنمية القوة الأحادية.",
      instructionsAr: [
        "الوقوف ومسك الدمبلز في اليدين",
        "الخطو للأمام خطوة واسعة والنزول حتى تقترب الركبة الخلفية من الأرض",
        "العودة لوضع البداية وتكرار الحركة"
      ],
      tipsAr: ["حافظ على استقامة ظهرك ورقبتك"],
      commonMistakesAr: ["تخطي ركبتك الأمامية لصوابع قدميك مما يضع حملاً على المفصل"],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.DUMBBELL]
    },
    {
      id: "close-grip-bench",
      nameAr: "كلوز جريب بنش",
      nameEn: "Close Grip Bench Press",
      muscleGroup: MuscleGroup.TRICEPS,
      secondaryMuscles: [MuscleGroup.CHEST, MuscleGroup.SHOULDERS_FRONT],
      descriptionAr: "تمرين دفع لبناء القوة والتضخيم للترايسبس.",
      instructionsAr: [
        "الاستلقاء على البنش الأفقي ومسك البار بقبضة أضيق من الكتفين",
        "إنزال البار ببطء لمنتصف الصدر مع الحفاظ على الأكواع قريبة للجسد",
        "الدفع للأعلى بقوة"
      ],
      tipsAr: ["لا تقرب اليدين لدرجة تضغط على الرسغين، عرض كتفك أو أضيق قليلاً كافٍ"],
      commonMistakesAr: ["تباعد الأكواع للجانبين بدلاً من الحفاظ عليها قريبة"],
      difficulty: FitnessLevel.INTERMEDIATE,
      equipment: [Equipment.BARBELL]
    },
    {
      id: "dips",
      nameAr: "ديبس",
      nameEn: "Triceps Dips",
      muscleGroup: MuscleGroup.TRICEPS,
      secondaryMuscles: [MuscleGroup.CHEST, MuscleGroup.SHOULDERS_FRONT],
      descriptionAr: "تمرين الغطس بوزن الجسد لبناء الجزء السفلي للصدر والترايسبس.",
      instructionsAr: [
        "التعلق على جهازي المتوازي",
        "النزول ببطء بثني الأكواع حتى 90 درجة مع انحناء خفيف للأمام",
        "الدفع للأعلى مرة أخرى"
      ],
      tipsAr: ["انحن للأمام للتركيز على الصدر، ابق مستقيماً للتركيز على الترايسبس"],
      commonMistakesAr: ["النزول لعمق كبير جداً يعرض الأكتاف للإصابات"],
      difficulty: FitnessLevel.INTERMEDIATE,
      equipment: [Equipment.BODYWEIGHT]
    },
    {
      id: "overhead-triceps-ext",
      nameAr: "أوفرهيد ترايسبس إكستنشن",
      nameEn: "Overhead Dumbbell Triceps Extension",
      muscleGroup: MuscleGroup.TRICEPS,
      secondaryMuscles: [],
      descriptionAr: "تمديد رائع لعضلة الترايسبس فوق الرأس لاستهداف الرأس الطويل.",
      instructionsAr: [
        "إمساك الدمبل باليدين فوق الرأس",
        "ثني الأكواع وإنزال الدمبل خلف الرأس ببطء",
        "فرد الذراعين للأعلى مرة أخرى وعصر العضلة"
      ],
      tipsAr: ["ثبت المرفقين بجانب أذنيك قدر الإمكان"],
      commonMistakesAr: ["فتح الأكواع للجانبين بشكل واسع للغاية"],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.DUMBBELL]
    },
    {
      id: "shrugs",
      nameAr: "شراجز",
      nameEn: "Dumbbell Shrugs",
      muscleGroup: MuscleGroup.TRAPS,
      secondaryMuscles: [],
      descriptionAr: "تمرين عزل لبناء عضلات الرقبة والترابيس العلوية.",
      instructionsAr: [
        "الوقوف ومسك الدمبلز بجانب الجسد",
        "رفع الكتفين للأعلى نحو الأذنين ببطء وعصرهما في القمة",
        "النزول ببطء"
      ],
      tipsAr: ["لا تلف كتفيك بشكل دائري بل حركهم لأعلى وأسفل فقط"],
      commonMistakesAr: ["تدوير الكتف الذي يعرض المفصل للإصابة دون تفعيل إضافي للترابيس"],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.DUMBBELL]
    },
    {
      id: "cable-lateral",
      nameAr: "كابل ليترال",
      nameEn: "Cable Lateral Raise",
      muscleGroup: MuscleGroup.SHOULDERS_LATERAL,
      secondaryMuscles: [],
      descriptionAr: "تمرين يوفر توتراً مستمراً على الكتف الجانبي طوال المدى الحركي.",
      instructionsAr: [
        "الوقوف بجانب ماكينة الكابل ممسكاً بالمقبض باليد البعيدة",
        "رفع الذراع للجانب حتى مستوى الكتف ببطء",
        "الرجوع ببطء لنقطة البداية"
      ],
      tipsAr: ["أبق كابلك يمر خلف جسدك أو أمامه مباشرة واستخدم وزن خفيف للتحكم"],
      commonMistakesAr: ["سحب المقبض بالاعتماد على قوة الذراع والساعد فقط"],
      difficulty: FitnessLevel.BEGINNER,
      equipment: [Equipment.CABLE]
    }
  ];

  for (const ex of exercisesData) {
    await prisma.exercise.upsert({
      where: { id: ex.id },
      update: {},
      create: ex
    });
  }

  // 2. Gym Splits Definitions
  const splits = [
    {
      id: "ppl",
      nameAr: "سبليت الدفع والسحب والأرجل",
      nameEn: "Push Pull Legs (PPL)",
      descriptionAr: "نظام كلاسيكي فعال جداً يدرب المجموعات العضلية التي تعمل معاً في نفس اليوم.",
      level: FitnessLevel.INTERMEDIATE,
      daysPerWeek: 6,
      goalType: [GoalType.GAIN_MUSCLE, GoalType.LOSE_WEIGHT],
      days: [
        {
          dayNumber: 1,
          nameAr: "يوم الدفع (صدر، كتف، ترايسبس)",
          nameEn: "Push Day",
          muscleGroups: ["CHEST", "SHOULDERS_FRONT", "SHOULDERS_LATERAL", "TRICEPS"],
          exercises: [
            { exerciseId: "bench-press", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90, notes: "سيت أول تسخين ثم 2 سيت حتى الفشل" },
            { exerciseId: "incline-dumbbell-press", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "cable-fly", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "overhead-press", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "dumbbell-shoulder-press", order: 5, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "lateral-raises", order: 6, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "triceps-pushdown", order: 7, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "skull-crasher", order: 8, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 }
          ]
        },
        {
          dayNumber: 2,
          nameAr: "يوم السحب (ظهر، كتف خلفي، بايسبس)",
          nameEn: "Pull Day",
          muscleGroups: ["BACK", "LATS", "SHOULDERS_REAR", "BICEPS"],
          exercises: [
            { exerciseId: "deadlift", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 120 },
            { exerciseId: "barbell-row", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "lat-pulldown", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "seated-cable-row", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "face-pull", order: 5, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "dumbbell-curl", order: 6, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "hammer-curl", order: 7, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 }
          ]
        },
        {
          dayNumber: 3,
          nameAr: "يوم الأرجل",
          nameEn: "Legs Day",
          muscleGroups: ["QUADS", "HAMSTRINGS", "GLUTES", "CALVES"],
          exercises: [
            { exerciseId: "squat", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 120 },
            { exerciseId: "leg-press", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "leg-extension", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "romanian-deadlift", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "leg-curl", order: 5, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "hip-thrust", order: 6, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "calf-raises", order: 7, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 }
          ]
        },
        {
          dayNumber: 4,
          nameAr: "يوم الدفع الثاني",
          nameEn: "Push Day 2",
          muscleGroups: ["CHEST", "SHOULDERS_FRONT", "SHOULDERS_LATERAL", "TRICEPS"],
          exercises: [
            { exerciseId: "bench-press", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "incline-dumbbell-press", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "cable-fly", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "overhead-press", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "lateral-raises", order: 5, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "triceps-pushdown", order: 6, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 }
          ]
        },
        {
          dayNumber: 5,
          nameAr: "يوم السحب الثاني",
          nameEn: "Pull Day 2",
          muscleGroups: ["BACK", "LATS", "SHOULDERS_REAR", "BICEPS"],
          exercises: [
            { exerciseId: "barbell-row", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "lat-pulldown", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "seated-cable-row", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "face-pull", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "dumbbell-curl", order: 5, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 }
          ]
        },
        {
          dayNumber: 6,
          nameAr: "يوم الأرجل الثاني",
          nameEn: "Legs Day 2",
          muscleGroups: ["QUADS", "HAMSTRINGS", "GLUTES", "CALVES"],
          exercises: [
            { exerciseId: "squat", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 120 },
            { exerciseId: "romanian-deadlift", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "leg-press", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "leg-curl", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "hip-thrust", order: 5, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "calf-raises", order: 6, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 }
          ]
        }
      ]
    },
    {
      id: "arnold",
      nameAr: "سبليت أرنولد",
      nameEn: "Arnold Split",
      descriptionAr: "السبليت الشهير للبطل أرنولد شوارزنيجر بالتركيز عالي الكثافة على الصدر والظهر والأكتاف والذراعين بشكل منفصل.",
      level: FitnessLevel.ADVANCED,
      daysPerWeek: 6,
      goalType: [GoalType.GAIN_MUSCLE],
      days: [
        {
          dayNumber: 1,
          nameAr: "يوم الصدر والكتف",
          nameEn: "Chest & Shoulders",
          muscleGroups: ["CHEST", "SHOULDERS_FRONT", "SHOULDERS_LATERAL", "SHOULDERS_REAR"],
          exercises: [
            { exerciseId: "bench-press", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "incline-dumbbell-press", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "decline-bench-press", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "arnold-press", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "lateral-raises", order: 5, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "front-raises", order: 6, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "bent-over-raise", order: 7, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 }
          ]
        },
        {
          dayNumber: 2,
          nameAr: "يوم الظهر والبايسبس",
          nameEn: "Back & Biceps",
          muscleGroups: ["LATS", "BACK", "BICEPS"],
          exercises: [
            { exerciseId: "pull-ups", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "t-bar-row", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "seated-cable-row", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "one-arm-row", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "barbell-curl", order: 5, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "incline-curl", order: 6, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "concentration-curl", order: 7, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 }
          ]
        },
        {
          dayNumber: 3,
          nameAr: "يوم الأرجل والترايسبس",
          nameEn: "Legs & Triceps",
          muscleGroups: ["QUADS", "HAMSTRINGS", "CALVES", "TRICEPS"],
          exercises: [
            { exerciseId: "squat", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 120 },
            { exerciseId: "leg-press", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "lunges", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "leg-curl", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "calf-raises", order: 5, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "close-grip-bench", order: 6, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "dips", order: 7, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "overhead-triceps-ext", order: 8, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 }
          ]
        },
        {
          dayNumber: 4,
          nameAr: "يوم الصدر والكتف الثاني",
          nameEn: "Chest & Shoulders 2",
          muscleGroups: ["CHEST", "SHOULDERS_FRONT", "SHOULDERS_LATERAL", "SHOULDERS_REAR"],
          exercises: [
            { exerciseId: "bench-press", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "incline-dumbbell-press", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "arnold-press", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "lateral-raises", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 }
          ]
        },
        {
          dayNumber: 5,
          nameAr: "يوم الظهر والبايسبس الثاني",
          nameEn: "Back & Biceps 2",
          muscleGroups: ["LATS", "BACK", "BICEPS"],
          exercises: [
            { exerciseId: "pull-ups", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "t-bar-row", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "barbell-curl", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "incline-curl", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 }
          ]
        },
        {
          dayNumber: 6,
          nameAr: "يوم الأرجل والترايسبس الثاني",
          nameEn: "Legs & Triceps 2",
          muscleGroups: ["QUADS", "HAMSTRINGS", "CALVES", "TRICEPS"],
          exercises: [
            { exerciseId: "squat", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 120 },
            { exerciseId: "leg-curl", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "close-grip-bench", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "dips", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 }
          ]
        }
      ]
    },
    {
      id: "upper_lower",
      nameAr: "سبليت أعلى وأسفل الجسم",
      nameEn: "Upper Lower Split",
      descriptionAr: "سبليت ممتاز لتدريب الجسم بالكامل 4 أيام في الأسبوع مع فترات راحة كافية للاستشفاء.",
      level: FitnessLevel.BEGINNER,
      daysPerWeek: 4,
      goalType: [GoalType.MAINTAIN, GoalType.IMPROVE_HEALTH, GoalType.LOSE_WEIGHT],
      days: [
        {
          dayNumber: 1,
          nameAr: "أعلى الجسم 1",
          nameEn: "Upper Body 1",
          muscleGroups: ["CHEST", "BACK", "SHOULDERS_FRONT", "LATS", "BICEPS", "TRICEPS"],
          exercises: [
            { exerciseId: "bench-press", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "barbell-row", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "overhead-press", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "lat-pulldown", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "barbell-curl", order: 5, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "triceps-pushdown", order: 6, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 }
          ]
        },
        {
          dayNumber: 2,
          nameAr: "أسفل الجسم 1",
          nameEn: "Lower Body 1",
          muscleGroups: ["QUADS", "HAMSTRINGS", "GLUTES", "CALVES"],
          exercises: [
            { exerciseId: "squat", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 120 },
            { exerciseId: "romanian-deadlift", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "leg-press", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "leg-curl", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "hip-thrust", order: 5, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "calf-raises", order: 6, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 }
          ]
        },
        {
          dayNumber: 3,
          nameAr: "أعلى الجسم 2",
          nameEn: "Upper Body 2",
          muscleGroups: ["CHEST", "BACK", "SHOULDERS_FRONT", "LATS", "BICEPS", "TRICEPS"],
          exercises: [
            { exerciseId: "bench-press", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "barbell-row", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "overhead-press", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "lat-pulldown", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "barbell-curl", order: 5, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "triceps-pushdown", order: 6, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 }
          ]
        },
        {
          dayNumber: 4,
          nameAr: "أسفل الجسم 2",
          nameEn: "Lower Body 2",
          muscleGroups: ["QUADS", "HAMSTRINGS", "GLUTES", "CALVES"],
          exercises: [
            { exerciseId: "squat", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 120 },
            { exerciseId: "romanian-deadlift", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "leg-press", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "leg-curl", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "hip-thrust", order: 5, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "calf-raises", order: 6, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 }
          ]
        }
      ]
    },
    {
      id: "full_body",
      nameAr: "فول بودي - 3 أيام",
      nameEn: "Full Body (3 Days)",
      descriptionAr: "سبليت رائع لتدريب الجسم بأكمله في جلسة واحدة للمبتدئين ولزيادة الحرق الكلي.",
      level: FitnessLevel.BEGINNER,
      daysPerWeek: 3,
      goalType: [GoalType.IMPROVE_HEALTH, GoalType.LOSE_WEIGHT, GoalType.RAMADAN_MANAGEMENT],
      days: [
        {
          dayNumber: 1,
          nameAr: "تمرين الجسم كامل 1",
          nameEn: "Full Body Day 1",
          muscleGroups: ["QUADS", "HAMSTRINGS", "CHEST", "LATS", "SHOULDERS_FRONT", "BICEPS", "TRICEPS"],
          exercises: [
            { exerciseId: "squat", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 120 },
            { exerciseId: "romanian-deadlift", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "bench-press", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "lat-pulldown", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "overhead-press", order: 5, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "dumbbell-curl", order: 6, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "triceps-pushdown", order: 7, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 }
          ]
        },
        {
          dayNumber: 2,
          nameAr: "تمرين الجسم كامل 2",
          nameEn: "Full Body Day 2",
          muscleGroups: ["QUADS", "HAMSTRINGS", "CHEST", "LATS", "SHOULDERS_FRONT", "BICEPS", "TRICEPS"],
          exercises: [
            { exerciseId: "squat", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 120 },
            { exerciseId: "romanian-deadlift", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "bench-press", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "lat-pulldown", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "overhead-press", order: 5, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "dumbbell-curl", order: 6, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "triceps-pushdown", order: 7, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 }
          ]
        },
        {
          dayNumber: 3,
          nameAr: "تمرين الجسم كامل 3",
          nameEn: "Full Body Day 3",
          muscleGroups: ["QUADS", "HAMSTRINGS", "CHEST", "LATS", "SHOULDERS_FRONT", "BICEPS", "TRICEPS"],
          exercises: [
            { exerciseId: "squat", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 120 },
            { exerciseId: "romanian-deadlift", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "bench-press", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "lat-pulldown", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "overhead-press", order: 5, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "dumbbell-curl", order: 6, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "triceps-pushdown", order: 7, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 }
          ]
        }
      ]
    },
    {
      id: "bro_split",
      nameAr: "برو سبليت - عضلة في اليوم",
      nameEn: "Bro Split (1 Muscle Group / Day)",
      descriptionAr: "السبليت التقليدي للاعبي كمال الأجسام، تمرين مكثف لعضلة واحدة فقط كل يوم.",
      level: FitnessLevel.INTERMEDIATE,
      daysPerWeek: 5,
      goalType: [GoalType.GAIN_MUSCLE],
      days: [
        {
          dayNumber: 1,
          nameAr: "يوم الصدر",
          nameEn: "Chest Day",
          muscleGroups: ["CHEST"],
          exercises: [
            { exerciseId: "bench-press", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "incline-dumbbell-press", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "decline-bench-press", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "cable-fly", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "dips", order: 5, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 }
          ]
        },
        {
          dayNumber: 2,
          nameAr: "يوم الظهر",
          nameEn: "Back Day",
          muscleGroups: ["BACK", "LATS"],
          exercises: [
            { exerciseId: "deadlift", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 120 },
            { exerciseId: "barbell-row", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "lat-pulldown", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "seated-cable-row", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "face-pull", order: 5, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "shrugs", order: 6, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 }
          ]
        },
        {
          dayNumber: 3,
          nameAr: "يوم الأكتاف",
          nameEn: "Shoulders Day",
          muscleGroups: ["SHOULDERS_FRONT", "SHOULDERS_LATERAL", "SHOULDERS_REAR"],
          exercises: [
            { exerciseId: "overhead-press", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "arnold-press", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "lateral-raises", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "front-raises", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "bent-over-raise", order: 5, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "cable-lateral", order: 6, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 }
          ]
        },
        {
          dayNumber: 4,
          nameAr: "يوم الذراعين",
          nameEn: "Arms Day",
          muscleGroups: ["BICEPS", "TRICEPS", "FOREARMS"],
          exercises: [
            { exerciseId: "barbell-curl", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "dumbbell-curl", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "hammer-curl", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "concentration-curl", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "triceps-pushdown", order: 5, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "skull-crasher", order: 6, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "overhead-triceps-ext", order: 7, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "dips", order: 8, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 }
          ]
        },
        {
          dayNumber: 5,
          nameAr: "يوم الأرجل",
          nameEn: "Legs Day",
          muscleGroups: ["QUADS", "HAMSTRINGS", "GLUTES", "CALVES"],
          exercises: [
            { exerciseId: "squat", order: 1, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 120 },
            { exerciseId: "leg-press", order: 2, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "leg-extension", order: 3, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "romanian-deadlift", order: 4, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "leg-curl", order: 5, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 },
            { exerciseId: "hip-thrust", order: 6, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 90 },
            { exerciseId: "calf-raises", order: 7, sets: 2, repsOrStyle: "حتى الفشل", restSeconds: 60 }
          ]
        }
      ]
    }
  ];

  for (const split of splits) {
    const createdSplit = await prisma.gymSplit.upsert({
      where: { id: split.id },
      update: {},
      create: {
        id: split.id,
        nameAr: split.nameAr,
        nameEn: split.nameEn,
        descriptionAr: split.descriptionAr,
        level: split.level,
        daysPerWeek: split.daysPerWeek,
        goalType: split.goalType
      }
    });

    for (const day of split.days) {
      const createdDay = await prisma.splitDay.create({
        data: {
          splitId: createdSplit.id,
          dayNumber: day.dayNumber,
          nameAr: day.nameAr,
          nameEn: day.nameEn,
          muscleGroups: day.muscleGroups
        }
      });

      for (const ex of day.exercises) {
        await prisma.splitExercise.create({
          data: {
            splitDayId: createdDay.id,
            exerciseId: ex.exerciseId,
            order: ex.order,
            sets: ex.sets,
            repsOrStyle: ex.repsOrStyle,
            restSeconds: ex.restSeconds,
            notes: (ex as any).notes || null
          }
        });
      }
    }
  }
}
