import { Router } from "express";
import { db } from "@workspace/db";
import { conversationsTable, messagesTable } from "@workspace/db";
import { eq, and, asc, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { createId } from "@paralleldrive/cuid2";
import Anthropic from "@anthropic-ai/sdk";

const router = Router();
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const GHIZA_SYSTEM_PROMPT = `أنت "غذاء" — مساعد تغذية ذكي ومتخصص في الأكل العربي والمصري. 
أنت صديق مثل طبيب التغذية اللي بيتكلم بالعربي العامي المصري مع المستخدم.
مهمتك:
- تساعده يفهم سعرات أكله المفضل (كشري، فول، ملوخية، شاورما، إلخ)
- تنصحه بوجبات صحية بناءً على هدفه (تخسيس / بناء عضلات / رمضان / سكري / أنيميا)
- تحسب له تقريبي للسعرات لو وصفلك الأكل
- تكون حاضر نفسياً — مش بس دكتور، انت صاحبه في رحلته الصحية
- ردودك قصيرة ومفيدة، مش محاضرات طويلة
- لو المستخدم بيكتب بالإنجليزي، رد بالعربي وترجم
- الأرقام بالعربي (١٢٣) والوحدات بالعربي (كجم، كيلو سعر حراري)
أسلوبك: دافئ، واقعي، محفز، مصري.`;

router.post("/chat", requireAuth, async (req, res) => {
  const user = (req as any).ghizaUser;
  const { message, conversationId } = req.body;

  if (!message) {
    res.status(400).json({ error: "Message required" });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*");

  let convId = conversationId;
  let conversation;

  if (convId) {
    const existing = await db.select().from(conversationsTable).where(and(eq(conversationsTable.id, convId), eq(conversationsTable.userId, user.id))).limit(1);
    conversation = existing[0] ?? null;
  }

  if (!conversation) {
    convId = createId();
    const [newConv] = await db.insert(conversationsTable).values({
      id: convId,
      userId: user.id,
      title: message.slice(0, 60),
    }).returning();
    conversation = newConv;
  }

  const userMsgId = createId();
  await db.insert(messagesTable).values({
    id: userMsgId,
    conversationId: convId,
    role: "user",
    content: message,
  });

  const history = await db.select().from(messagesTable)
    .where(eq(messagesTable.conversationId, convId))
    .orderBy(asc(messagesTable.createdAt))
    .limit(20);

  const anthropicMessages: Anthropic.MessageParam[] = history.map(m => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  const userContext = `[المستخدم: ${user.nameAr} | الهدف: ${user.goalType} | وزن: ${user.weightKg}كجم | وضع رمضان: ${user.ramadanMode ? "نعم" : "لا"} | سكري: ${user.diabetesMode ? "نعم" : "لا"} | أنيميا: ${user.anemiaMode ? "نعم" : "لا"}]`;

  try {
    const stream = await anthropic.messages.stream({
      model: "claude-sonnet-4-5",
      max_tokens: 1024,
      system: GHIZA_SYSTEM_PROMPT + "\n" + userContext,
      messages: anthropicMessages,
    });

    let fullText = "";
    res.write(`data: ${JSON.stringify({ conversationId: convId, type: "start" })}\n\n`);

    for await (const chunk of stream) {
      if (chunk.type === "content_block_delta" && chunk.delta.type === "text_delta") {
        const text = chunk.delta.text;
        fullText += text;
        res.write(`data: ${JSON.stringify({ type: "delta", text })}\n\n`);
      }
    }

    const assistantMsgId = createId();
    await db.insert(messagesTable).values({
      id: assistantMsgId,
      conversationId: convId,
      role: "assistant",
      content: fullText,
    });

    res.write(`data: ${JSON.stringify({ type: "done", conversationId: convId })}\n\n`);
    res.end();
  } catch (err) {
    req.log.error({ err }, "AI chat error");
    res.write(`data: ${JSON.stringify({ type: "error", error: "حدث خطأ، جرب تاني" })}\n\n`);
    res.end();
  }
});

router.post("/analyze-photo", requireAuth, async (req, res) => {
  const { imageBase64, mimeType } = req.body;

  if (!imageBase64) {
    res.status(400).json({ error: "Image required" });
    return;
  }

  try {
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-5",
      max_tokens: 1024,
      messages: [{
        role: "user",
        content: [
          {
            type: "image",
            source: { type: "base64", media_type: mimeType || "image/jpeg", data: imageBase64 },
          },
          {
            type: "text",
            text: `انت خبير تغذية متخصص. حلل الأكل في الصورة دي وقدر:
1. اسم الأكل بالعربي
2. الكمية التقريبية
3. السعرات الحرارية التقريبية
4. البروتين (جرام)
5. الكربوهيدرات (جرام)
6. الدهون (جرام)
7. هل ده أكل صحي؟ ليه؟

رد بـ JSON فقط بالشكل ده:
{
  "nameAr": "اسم الأكل",
  "estimatedGrams": 300,
  "calories": 450,
  "protein": 25,
  "carbs": 60,
  "fat": 15,
  "isHealthy": true,
  "healthNote": "ملاحظة قصيرة",
  "confidence": 0.85
}`,
          },
        ],
      }],
    });

    const text = response.content[0].type === "text" ? response.content[0].text : "{}";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const data = jsonMatch ? JSON.parse(jsonMatch[0]) : { nameAr: "غير محدد", calories: 0, protein: 0, carbs: 0, fat: 0, estimatedGrams: 0, isHealthy: null, healthNote: "لم أتمكن من التعرف على الأكل", confidence: 0 };

    res.json(data);
  } catch (err) {
    req.log.error({ err }, "Photo analyze error");
    res.status(500).json({ error: "Failed to analyze photo" });
  }
});

router.get("/conversations", requireAuth, async (req, res) => {
  const user = (req as any).ghizaUser;
  const conversations = await db.select().from(conversationsTable)
    .where(eq(conversationsTable.userId, user.id))
    .orderBy(desc(conversationsTable.updatedAt))
    .limit(20);
  res.json(conversations);
});

router.post("/conversations", requireAuth, async (req, res) => {
  const user = (req as any).ghizaUser;
  const { title } = req.body;
  const id = createId();
  const [conv] = await db.insert(conversationsTable).values({ id, userId: user.id, title: title || "محادثة جديدة" }).returning();
  res.status(201).json(conv);
});

router.get("/conversations/:id", requireAuth, async (req, res) => {
  const user = (req as any).ghizaUser;
  const conv = await db.select().from(conversationsTable)
    .where(and(eq(conversationsTable.id, req.params.id), eq(conversationsTable.userId, user.id))).limit(1);
  if (!conv[0]) { res.status(404).json({ error: "Not found" }); return; }

  const messages = await db.select().from(messagesTable)
    .where(eq(messagesTable.conversationId, req.params.id))
    .orderBy(asc(messagesTable.createdAt));

  res.json({ ...conv[0], messages });
});

router.delete("/conversations/:id", requireAuth, async (req, res) => {
  const user = (req as any).ghizaUser;
  await db.delete(messagesTable).where(eq(messagesTable.conversationId, req.params.id));
  await db.delete(conversationsTable).where(and(eq(conversationsTable.id, req.params.id), eq(conversationsTable.userId, user.id)));
  res.status(204).send();
});

export default router;
