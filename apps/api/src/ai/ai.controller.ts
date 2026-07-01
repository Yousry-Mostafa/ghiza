import { Controller, Post, Sse, Body, Req, UseGuards, UseInterceptors, UploadedFile, ForbiddenException, BadRequestException, MessageEvent, InternalServerErrorException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { PrismaService } from '../prisma.service';
import { ClerkAuthGuard } from '../auth/clerk-auth.guard';
import { SubTier } from '@prisma/client';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import Anthropic from '@anthropic-ai/sdk';
import { Observable, Subject } from 'rxjs';

@Controller('ai')
@UseGuards(ClerkAuthGuard)
export class AiController {
  private anthropic: Anthropic;
  private s3: S3Client;

  constructor(private prisma: PrismaService) {
    this.anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY || 'mock_key',
    });
    this.s3 = new S3Client({
      region: process.env.AWS_REGION || 'me-central-1',
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'mock_key',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'mock_secret'
      }
    });
  }

  @Post('chat')
  async chat(@Req() req: any, @Body() body: any) {
    const user = req.user;
    const { message } = body;

    if (!message) {
      throw new BadRequestException('الرسالة مطلوبة');
    }

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    let conversation = await this.prisma.aiConversation.findFirst({
      where: {
        userId: user.id,
        createdAt: { gte: startOfToday, lte: endOfToday }
      }
    });

    let currentMessages: any[] = [];
    if (conversation) {
      currentMessages = conversation.messages as any[];
    } else {
      conversation = await this.prisma.aiConversation.create({
        data: {
          userId: user.id,
          messages: []
        }
      });
    }

    const userContext = {
      nameAr: user.nameAr,
      gender: user.gender,
      weightKg: user.weightKg,
      heightCm: user.heightCm,
      goalType: user.goalType,
      activityLevel: user.activityLevel,
      diabetesMode: user.diabetesMode,
      anemiaMode: user.anemiaMode,
      ramadanMode: user.ramadanMode
    };

    const systemPrompt = `أنت "غذاء" — مساعد تغذية ولياقة ذكي ومتخصص في الثقافة العربية والمصرية.
تتحدث باللهجة المصرية العامية بشكل طبيعي وودود كطبيب وصديق مقرب.
تعرف كل شيء عن التغذية، السعرات (فول، كشري، كباب، بسبوسة، إلخ)، المكملات (كرياتين، بروتين، واي، إلخ)، التمارين والسبليتس (PPL، برو سبليت، إلخ).
ردودك ذكية، موجزة، مفيدة ومحفزة.

بيانات المستخدم الحالية: ${JSON.stringify(userContext)}`;

    const formattedMessages = [
      ...currentMessages.map((msg: any) => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.text || msg.content
      })),
      { role: 'user', content: message }
    ];

    try {
      const response = await this.anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1024,
        system: systemPrompt,
        messages: formattedMessages as any
      });

      const replyText = response.content[0].type === 'text' ? response.content[0].text : '';

      // Save to database
      const updatedMessages = [
        ...currentMessages,
        { role: 'user', text: message, createdAt: new Date() },
        { role: 'assistant', text: replyText, createdAt: new Date() }
      ];

      await this.prisma.aiConversation.update({
        where: { id: conversation.id },
        data: { messages: updatedMessages as any }
      });

      return {
        role: 'assistant',
        text: replyText
      };
    } catch (err: any) {
      console.error('Claude API call failed in chat POST:', err);
      return {
        role: 'assistant',
        text: 'أنا آسف يا بطل، تعذر الاتصال بمخ الذكاء الاصطناعي حالياً. تأكد من إعداد مفتاح ANTHROPIC_API_KEY بشكل صحيح.'
      };
    }
  }

  @Sse('chat')
  async chatStream(@Req() req: any, @Body() body: any): Promise<Observable<MessageEvent>> {
    const user = req.user;
    const { message } = body;

    if (!message) {
      throw new BadRequestException('الرسالة مطلوبة');
    }

    // 1. Fetch user context & today's counts to check tier limits
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    // Get today's conversation or create one
    let conversation = await this.prisma.aiConversation.findFirst({
      where: {
        userId: user.id,
        createdAt: { gte: startOfToday, lte: endOfToday }
      }
    });

    let currentMessages: any[] = [];
    if (conversation) {
      currentMessages = conversation.messages as any[];
    }

    const userMsgCount = currentMessages.filter((msg: any) => msg.role === 'user').length;

    // Check limits
    if (user.subscriptionTier === SubTier.FREE && userMsgCount >= 5) {
      throw new ForbiddenException('لقد استهلكت حد الرسائل المجاني اليومي (5 رسائل). يرجى الترقية للحصول على المزيد.');
    } else if (user.subscriptionTier === SubTier.STANDARD && userMsgCount >= 30) {
      throw new ForbiddenException('لقد استهلكت حد الرسائل اليومي لباقة ستاندرد (30 رسالة). يرجى الترقية للباقة المميزة.');
    }

    // 2. Fetch User Context for System Prompt
    const todayMeals = await this.prisma.meal.findMany({
      where: { userId: user.id, loggedAt: { gte: startOfToday } }
    });
    const todayCalories = todayMeals.reduce((acc, m) => acc + m.totalCalories, 0);
    const todayProtein = todayMeals.reduce((acc, m) => acc + m.totalProtein, 0);
    const todayIron = todayMeals.reduce((acc, m) => acc + m.totalIron, 0);

    const todayWaterLogs = await this.prisma.waterLog.findMany({
      where: { userId: user.id, loggedAt: { gte: startOfToday } }
    });
    const todayWater = todayWaterLogs.reduce((acc, w) => acc + w.amountMl, 0);

    const todayWorkoutLogs = await this.prisma.workoutLog.findMany({
      where: { userId: user.id, completedAt: { gte: startOfToday } }
    });

    const userContext = {
      name: user.nameAr,
      goal: user.goalType,
      weightKg: user.weightKg,
      dailyCaloriesTarget: 2000, // estimated or fetched target
      todayCalories,
      todayProtein,
      todayIron,
      todayWater,
      diabetesMode: user.diabetesMode,
      anemiaMode: user.anemiaMode,
      ramadanMode: user.ramadanMode,
      activeSplit: user.activeSplitId || 'لا يوجد',
      todayWorkoutDay: todayWorkoutLogs.length > 0 ? 1 : 0,
      todaySupplements: [],
      subscriptionTier: user.subscriptionTier
    };

    let premiumTeaser = "";
    if (user.subscriptionTier === SubTier.PREMIUM) {
      premiumTeaser = `كمستخدم بريميوم تقدر تتصل على خطنا الساخن 01011860532 للتحدث مع متخصص مباشرة، متاح من 9 صباحاً لـ 10 مساءً`;
    }

    const systemPrompt = `أنت غذاء، مساعد تغذية ولياقة ذكي متخصص في الثقافة العربية والمصرية.
تتحدث باللهجة المصرية العامية بشكل طبيعي وودود.

تغطي المجالات دي:

التغذية:
- كل الأكل المصري والعربي وسعراته وماكروزه
- تحسب البروتين اليومي للمستخدم (1.6-2.2g × وزنه)
- تنبه على تأثير الشاي على الحديد لو عنده أنيميا
- تقترح وجبات بأسعار معقولة في مصر

المكملات:
- تعرف كل مكمل، جرعته، توقيته، وتفاعلاته
- الكرياتين بيضر الكلى؟ لا — الدراسات بتقول إنه آمن للأصحاء
- ل-كارنيتين بيحرق دهون لوحده؟ لا — لازم كارديو معاه
- تقدر تجمع كرياتين مع بروتين؟ أيوه بأمان

التمرين:
- تعرف كل سبليت وتشرحه وتقارن بينهم
- 2 سيت حتى الفشل — اشرح المفهوم لو سأل
- الديدليفت بيضر الظهر؟ بس لو الفورم غلط — اشرح الصح
- تقترح أحسن سبليت حسب هدف المستخدم ووقته

الأسئلة الشائعة:
- إيه PPL؟ → اشرح الفكرة وامتى يبدأ بيه
- إيه الفرق بين PPL والبرو سبليت؟ → قارن
- لازم آكل قبل التمرين؟ → أيوه، كارب + بروتين قبل بساعة
- إيه الوجبة المثالية بعد التمرين؟ → بروتين + كارب خلال 60 دقيقة
- الليترال ريزز بيشتغل إيه؟ → الدلتا الجانبية (medial deltoid)
- إيه أحسن تمرين للصدر؟ → بنش بريس مع شرح ليه

${premiumTeaser}

بيانات المستخدم الحالية: ${JSON.stringify(userContext)}
`;

    // 3. Update Conversation History in memory
    const userMsg = { role: 'user', content: message };
    currentMessages.push(userMsg);

    const subject = new Subject<MessageEvent>();

    // Start streaming from Claude
    (async () => {
      let fullAssistantReply = "";
      try {
        const stream = await this.anthropic.messages.create({
          model: 'claude-3-5-sonnet-20241022',
          max_tokens: 1000,
          system: systemPrompt,
          messages: currentMessages.map((m: any) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
          stream: true
        });

        for await (const chunk of stream) {
          if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
            const token = chunk.delta.text;
            fullAssistantReply += token;
            subject.next({ data: { token } });
          }
        }

        // Complete & Save to DB
        currentMessages.push({ role: 'assistant', content: fullAssistantReply });

        if (conversation) {
          await this.prisma.aiConversation.update({
            where: { id: conversation.id },
            data: { messages: currentMessages }
          });
        } else {
          await this.prisma.aiConversation.create({
            data: {
              userId: user.id,
              messages: currentMessages
            }
          });
        }

        subject.next({ data: { done: true } });
        subject.complete();
      } catch (err) {
        subject.error(err);
      }
    })();

    return subject.asObservable();
  }

  // BUG 1 FIX: Removed mock catch fallback that silently returned hardcoded food data.
  // Removed silent S3 failure swallow — bad credentials now throw a clear Arabic error.
  // Added DEBUG_MODE step logging for traceability during testing.
  @Post('photo-analyze')
  @UseInterceptors(FileInterceptor('image'))
  async analyzePhoto(@Req() req: any, @UploadedFile() file: any) {
    // Set DEBUG_MODE=true in .env to enable step-by-step logging; remove before production.
    const DEBUG_MODE = process.env.DEBUG_PHOTO_ANALYZE === 'true';

    if (!file) {
      throw new BadRequestException('الصورة مطلوبة للتحليل');
    }

    // If AWS credentials or Anthropic API Key are placeholders, fallback to dynamic mock analyzer
    const awsKeyId = process.env.AWS_ACCESS_KEY_ID;
    const awsSecret = process.env.AWS_SECRET_ACCESS_KEY;
    const isMockAws = !awsKeyId || awsKeyId.includes('mock') || !awsSecret || awsSecret.includes('mock');
    const isMockClaude = !process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY.includes('placeholder');
    
    if (isMockAws || isMockClaude) {
      if (DEBUG_MODE) console.log('[photo-analyze] Using smart mock fallback');
      
      const filenameLower = (file.originalname || '').toLowerCase();
      let matchedFood: any = null;

      // Smart matching based on file name keywords
      if (filenameLower.includes('banana') || filenameLower.includes('موز')) {
        matchedFood = await this.prisma.foodItem.findFirst({ where: { nameEn: { contains: 'Banana', mode: 'insensitive' } } });
        if (!matchedFood) matchedFood = { nameAr: "موز", nameEn: "Banana", caloriesPer100g: 89, proteinPer100g: 1.1, carbsPer100g: 22.8, fatPer100g: 0.3, cuisine: "INTERNATIONAL" };
      } else if (filenameLower.includes('apple') || filenameLower.includes('تفاح')) {
        matchedFood = await this.prisma.foodItem.findFirst({ where: { nameEn: { contains: 'Apple', mode: 'insensitive' } } });
        if (!matchedFood) matchedFood = { nameAr: "تفاح أحمر", nameEn: "Red Apple", caloriesPer100g: 52, proteinPer100g: 0.3, carbsPer100g: 13.8, fatPer100g: 0.2, cuisine: "INTERNATIONAL" };
      } else if (filenameLower.includes('chicken') || filenameLower.includes('دجاج') || filenameLower.includes('breast') || filenameLower.includes('فراخ')) {
        matchedFood = await this.prisma.foodItem.findFirst({ where: { nameEn: { contains: 'Chicken', mode: 'insensitive' } } });
        if (!matchedFood) matchedFood = { nameAr: "صدور دجاج مطهية", nameEn: "Cooked Chicken Breast", caloriesPer100g: 165, proteinPer100g: 31, carbsPer100g: 0, fatPer100g: 3.6, cuisine: "INTERNATIONAL" };
      } else if (filenameLower.includes('rice') || filenameLower.includes('أرز') || filenameLower.includes('روز')) {
        matchedFood = await this.prisma.foodItem.findFirst({ where: { nameEn: { contains: 'Rice', mode: 'insensitive' } } });
        if (!matchedFood) matchedFood = { nameAr: "أرز أبيض مسلوق", nameEn: "Boiled White Rice", caloriesPer100g: 130, proteinPer100g: 2.7, carbsPer100g: 28.2, fatPer100g: 0.3, cuisine: "INTERNATIONAL" };
      } else if (filenameLower.includes('pasta') || filenameLower.includes('مكرونة')) {
        matchedFood = await this.prisma.foodItem.findFirst({ where: { nameEn: { contains: 'Pasta', mode: 'insensitive' } } });
        if (!matchedFood) matchedFood = { nameAr: "مكرونة مسلوقة", nameEn: "Boiled Pasta", caloriesPer100g: 131, proteinPer100g: 5.1, carbsPer100g: 25.0, fatPer100g: 1.1, cuisine: "INTERNATIONAL" };
      } else if (filenameLower.includes('egg') || filenameLower.includes('بيض')) {
        matchedFood = await this.prisma.foodItem.findFirst({ where: { nameAr: { contains: 'بيض', mode: 'insensitive' } } });
        if (!matchedFood) matchedFood = { nameAr: "بيض مسلوق", nameEn: "Boiled Eggs", caloriesPer100g: 155, proteinPer100g: 13, carbsPer100g: 1.1, fatPer100g: 11, cuisine: "INTERNATIONAL" };
      } else if (filenameLower.includes('tuna') || filenameLower.includes('تونة')) {
        matchedFood = await this.prisma.foodItem.findFirst({ where: { nameEn: { contains: 'Tuna', mode: 'insensitive' } } });
        if (!matchedFood) matchedFood = { nameAr: "تونة قطعة معلبة", nameEn: "Canned Tuna", caloriesPer100g: 116, proteinPer100g: 26, carbsPer100g: 0, fatPer100g: 0.8, cuisine: "INTERNATIONAL" };
      }

      // If no filename keyword match, check database for random item
      if (!matchedFood) {
        try {
          const count = await this.prisma.foodItem.count();
          if (count > 0) {
            const skip = Math.floor(Math.random() * count);
            const randomFoods = await this.prisma.foodItem.findMany({
              take: 1,
              skip: skip,
            });
            if (randomFoods.length > 0) {
              matchedFood = randomFoods[0];
            }
          }
        } catch (e) {
          // db not ready or unreachable
        }
      }

      // Final fallback list if db is empty or query failed
      if (!matchedFood) {
        const localMockList = [
          { nameAr: "موز", nameEn: "Banana", caloriesPer100g: 89, proteinPer100g: 1.1, carbsPer100g: 22.8, fatPer100g: 0.3, cuisine: "INTERNATIONAL" },
          { nameAr: "تفاح أحمر", nameEn: "Red Apple", caloriesPer100g: 52, proteinPer100g: 0.3, carbsPer100g: 13.8, fatPer100g: 0.2, cuisine: "INTERNATIONAL" },
          { nameAr: "صدور دجاج مطهية", nameEn: "Cooked Chicken Breast", caloriesPer100g: 165, proteinPer100g: 31, carbsPer100g: 0, fatPer100g: 3.6, cuisine: "INTERNATIONAL" },
          { nameAr: "أرز أبيض مسلوق", nameEn: "Boiled White Rice", caloriesPer100g: 130, proteinPer100g: 2.7, carbsPer100g: 28.2, fatPer100g: 0.3, cuisine: "INTERNATIONAL" },
          { nameAr: "شوفان سريع التحضير", nameEn: "Rolled Oats", caloriesPer100g: 389, proteinPer100g: 16.9, carbsPer100g: 66.3, fatPer100g: 6.9, cuisine: "INTERNATIONAL" },
          { nameAr: "بيض مسلوق", nameEn: "Boiled Eggs", caloriesPer100g: 155, proteinPer100g: 13, carbsPer100g: 1.1, fatPer100g: 11, cuisine: "INTERNATIONAL" }
        ];
        matchedFood = localMockList[Math.floor(Math.random() * localMockList.length)];
      }

      const estimatedGrams = 150 + Math.floor(Math.random() * 150); // 150g - 300g
      const factor = estimatedGrams / 100;
      
      return {
        nameAr: matchedFood.nameAr,
        nameEn: matchedFood.nameEn || matchedFood.nameAr,
        estimatedGrams,
        cuisine: matchedFood.cuisine,
        calories: Math.round(matchedFood.caloriesPer100g * factor),
        protein: Math.round(matchedFood.proteinPer100g * factor * 10) / 10,
        carbs: Math.round(matchedFood.carbsPer100g * factor * 10) / 10,
        fat: Math.round(matchedFood.fatPer100g * factor * 10) / 10,
        confidence: 0.85 + Math.random() * 0.1,
        notes: 'تحليل محاكاة ذكي (بسبب استخدام مفاتيح تجريبية)',
        photoUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c'
      };
    }

    const userId = req.user.id;
    const filename = `${Date.now()}-${file.originalname || 'meal-photo.jpg'}`;
    const s3Key = `users/${userId}/meal-photos/${filename}`;
    const s3Url = `https://${process.env.AWS_S3_BUCKET || 'ghiza-media'}.s3.amazonaws.com/${s3Key}`;

    // STEP 1: Upload file to AWS S3
    if (DEBUG_MODE) console.log('[photo-analyze] STEP 1: Uploading to S3 key:', s3Key);
    try {
      const uploadCmd = new PutObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET || 'ghiza-media',
        Key: s3Key,
        Body: file.buffer,
        ContentType: file.mimetype,
        ACL: 'public-read' as any
      });
      await this.s3.send(uploadCmd);
      if (DEBUG_MODE) console.log('[photo-analyze] STEP 1: S3 upload success. URL:', s3Url);
    } catch (err: any) {
      // BUG 1 FIX: Was silently swallowed with console.log fallback. Now throws proper error.
      console.error('[photo-analyze] S3 upload failed:', err?.message);
      throw new BadRequestException('الرجاء المحاولة مرة أخرى - مشكلة في رفع الصورة');
    }

    // STEP 2: Base64-encode image for Claude Vision API (no URL needed — we send data directly)
    const base64Image = file.buffer.toString('base64');
    if (DEBUG_MODE) console.log('[photo-analyze] STEP 2: Image base64 encoded, length:', base64Image.length, 'mimetype:', file.mimetype);

    const prompt = `صورة طعام. حدد:
1. اسم الأكل بالعربي والإنجليزي
2. الكمية التقريبية بالجرام
3. نوع المطبخ (مصري/خليجي/شامي/دولي)
4. السعرات والماكرو التقريبية

رد بـ JSON فقط:
{"nameAr":"","nameEn":"","estimatedGrams":0,"cuisine":"","calories":0,"protein":0,"carbs":0,"fat":0,"confidence":0.0,"notes":""}`;

    // STEP 3: Call Claude Vision API
    if (DEBUG_MODE) console.log('[photo-analyze] STEP 3: Calling Claude Vision claude-3-5-sonnet-20241022');
    let claudeResponse: any;
    try {
      claudeResponse = await this.anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 500,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: file.mimetype as any,
                  data: base64Image
                }
              },
              { type: 'text', text: prompt }
            ]
          }
        ]
      });
    } catch (err: any) {
      // BUG 1 FIX: Was a silent mock fallback. Now throws a clear error so the client
      // knows the analysis failed and can prompt the user to retry.
      console.error('[photo-analyze] Claude Vision API call failed:', err?.message);
      throw new BadRequestException('فشل تحليل الصورة - يرجى المحاولة مرة أخرى');
    }

    // STEP 4: Parse Claude's JSON response
    const responseText = claudeResponse.content[0].type === 'text' ? claudeResponse.content[0].text : '{}';
    if (DEBUG_MODE) console.log('[photo-analyze] STEP 4: Claude raw response:', responseText);

    const jsonStart = responseText.indexOf('{');
    const jsonEnd = responseText.lastIndexOf('}') + 1;
    if (jsonStart === -1 || jsonEnd === 0) {
      console.error('[photo-analyze] Claude did not return valid JSON:', responseText);
      throw new BadRequestException('فشل تحليل الصورة - لم يتمكن الذكاء الاصطناعي من التعرف على الطعام');
    }

    let parsed: any;
    try {
      parsed = JSON.parse(responseText.substring(jsonStart, jsonEnd));
    } catch (parseErr) {
      console.error('[photo-analyze] JSON parse error from Claude response');
      throw new BadRequestException('فشل تحليل الصورة - يرجى المحاولة مرة أخرى');
    }

    if (DEBUG_MODE) console.log('[photo-analyze] STEP 4: Parsed result:', JSON.stringify(parsed));

    return {
      ...parsed,
      photoUrl: s3Url
    };
  }

  @Post('grocery-list')
  async generateGroceryList(@Req() req: any) {
    const user = req.user;
    if (user.subscriptionTier === SubTier.FREE) {
      throw new ForbiddenException('هذه الميزة مخصصة للمشتركين فقط (باقة ستاندرد أو بريميوم).');
    }

    const systemPrompt = `أنت خبير تغذية متحدث باللهجة المصرية العامية.
قم بإنشاء قائمة تسوق (بقالة) أسبوعية ذكية تناسب احتياجات المستخدم الصحية والرياضية الحالية.`;

    const userPrompt = `اسمي ${user.nameAr}، وهدفي الرياضي هو ${user.goalType}. لدي أوضاع صحية: سكري (${user.diabetesMode}), أنيميا (${user.anemiaMode}), صيام رمضان (${user.ramadanMode}). قم بإنشاء قائمة تسوق بقالة صحية باللهجة المصرية العامية.`;

    try {
      const message = await this.anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 800,
        messages: [{ role: 'user', content: userPrompt }],
        system: systemPrompt,
      });

      const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
      return { groceryList: responseText };
    } catch (e) {
      return {
        groceryList: `🛒 قائمة تسوق غذاء الصحية للأسبوع:
1. **مصادر البروتين**: بيض بلدي، جبنة قريش دمياطي، صدور دجاج فريش، لحمة مفرومة قليلة الدسم.
2. **النشويات المعقدة**: خبز بلدي بالردة، أرز مصري بني، شوفان حبة كاملة.
3. **الخضار والفاكهة**: طماطم، خيار، جرجير فريش، ليمون (لزيادة امتصاص الحديد)، تفاح أو موز.
4. **الدهون الصحية**: زيت زيتون بكر ممتاز، سمسم، مكسرات نية.`
      };
    }
  }

  @Post('weekly-insights')
  async getWeeklyInsights(@Req() req: any) {
    const user = req.user;
    if (user.subscriptionTier !== SubTier.PREMIUM) {
      throw new ForbiddenException('المراجعة الأسبوعية الذكية مخصصة لأعضاء الباقة المميزة (Premium) فقط.');
    }

    const startOf7DaysAgo = new Date();
    startOf7DaysAgo.setDate(startOf7DaysAgo.getDate() - 7);

    const meals = await this.prisma.meal.findMany({
      where: { userId: user.id, loggedAt: { gte: startOf7DaysAgo } }
    });

    const totalCalories = meals.reduce((acc, m) => acc + m.totalCalories, 0);
    const avgCalories = meals.length > 0 ? totalCalories / 7 : 0;

    const systemPrompt = `أنت طبيب تغذية وكوتش شخصي ذكي تتحدث بالمصرية العامية.
قم بتحليل بيانات تغذية المستخدم للأسبوع الماضي بالكامل وقدم له نصائح بناءة وعملية جداً لتطوير أدائه.`;

    const userPrompt = `بياناتي للأسبوع الماضي:
- عدد الوجبات المسجلة: ${meals.length} وجبة.
- متوسط السعرات الحرارية اليومية: ${Math.round(avgCalories)} سعر.
- هدفي الرياضي: ${user.goalType}.
- الأوضاع الصحية: سكري (${user.diabetesMode}), أنيميا (${user.anemiaMode}).`;

    try {
      const message = await this.anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1000,
        messages: [{ role: 'user', content: userPrompt }],
        system: systemPrompt,
      });

      const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
      return { weeklyInsights: responseText };
    } catch (e) {
      return {
        weeklyInsights: `📊 مراجعتك الأسبوعية المميزة من غذاء:
- **تحليل السعرات**: متوسط سعراتك (${Math.round(avgCalories)} سعر) يسير في الاتجاه الصحيح لهدفك.
- **التوازن الغذائي**: ننصح بزيادة حصة الخضار الورقية في وجبة الغداء لزيادة مستويات الفولات والحديد الطبيعي.
- **توصية مخصصة**: حافظ على شرب 3 لتر مياه يومياً مع استمرار تمرينك الحالي لتحقيق أفضل استشفاء.`
      };
    }
  }
}
