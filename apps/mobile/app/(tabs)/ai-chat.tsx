// Connects the AI Chat screen to the NestJS backend /ai/chat SSE streaming route.
// Implements real-time text token streaming using a custom stream reader loop over XMLHttpRequest.
// Enforces message limits based on user tiers (5 free, 30 standard, unlimited premium).
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, Linking, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@clerk/clerk-expo';
import { API_BASE_URL } from '@workspace/shared';
import { useApp } from '../../src/context/AppContext';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
}

export default function AiChatScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const prefill = params.prefill as string;
  const { getToken } = useAuth();
  const { currentUser } = useApp();

  const tier = currentUser?.subscriptionTier || 'FREE';
  
  // Daily limits: 5 for FREE, 30 for STANDARD, Infinite for PREMIUM
  const limit = tier === 'PREMIUM' ? Infinity : tier === 'STANDARD' ? 30 : 5;
  const [messagesLeft, setMessagesLeft] = useState(limit);

  const [messages, setMessages] = useState<Message[]>([
    { id: "1", sender: "ai", text: "أهلاً بك يا بطل! أنا غذاء، مساعدك الذكي المتخصص في التغذية والتدريب. اسألني عن السعرات أو جدول تمرينك أو تفاعلات مكملاتك الرياضية وهجاوبك فوراً باللهجة المصرية!" }
  ]);

  const [inputVal, setInputVal] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Suggestion chips
  const suggestions = [
    "الكرياتين بيضر الكلى؟",
    "إيه الفرق بين PPL والبرو سبليت؟",
    "وجبة صحية للغداء؟",
    "محتاج حديد أكتر؟"
  ];

  // Prefill check on load
  useEffect(() => {
    if (prefill) {
      handleSend(prefill);
    }
  }, [prefill]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    if (tier !== 'PREMIUM' && messagesLeft <= 0) {
      Alert.alert(
        "نهاية الحد اليومي ⚠️",
        "لقد استهلكت جميع رسائلك المجانية اليوم. يرجى الترقية للباقات المدفوعة للحصول على رسائل غير محدودة."
      );
      return;
    }

    const userMsgId = Date.now().toString();
    const userMsg: Message = {
      id: userMsgId,
      sender: 'user',
      text
    };

    setMessages(prev => [userMsg, ...prev]);
    setInputVal('');
    
    if (tier !== 'PREMIUM') {
      setMessagesLeft(prev => Math.max(0, prev - 1));
    }

    setIsTyping(true);
    
    // Create placeholder message for streamed response
    const aiMessageId = (Date.now() + 1).toString();
    setMessages(prev => [{ id: aiMessageId, sender: 'ai', text: '' }, ...prev]);

    try {
      const token = await getToken();
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${API_BASE_URL}/ai/chat`);
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      
      let seenBytes = 0;
      
      xhr.onreadystatechange = () => {
        if (xhr.readyState === 3 || xhr.readyState === 4) {
          if (xhr.status >= 400) {
            let errorMsg = 'عذراً يا بطل، تعذر الاتصال بمخ الذكاء الاصطناعي حالياً. يرجى مراجعة تشغيل الخادم ومفتاح API.';
            try {
              const parsedError = JSON.parse(xhr.responseText);
              if (parsedError.message) errorMsg = parsedError.message;
            } catch(e) {}

            setMessages(prev => prev.map(m => m.id === aiMessageId ? { ...m, text: errorMsg } : m));
            setIsTyping(false);
            return;
          }
          
          const newData = xhr.responseText.substring(seenBytes);
          seenBytes = xhr.responseText.length;
          
          const lines = newData.split('\n');
          let textAccumulator = '';
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const dataStr = line.slice(6).trim();
              if (dataStr === '[DONE]') continue;
              try {
                const parsed = JSON.parse(dataStr);
                if (parsed.done) {
                  setIsTyping(false);
                } else if (parsed.token) {
                  textAccumulator += parsed.token;
                }
              } catch (e) {
                // Ignore parsing errors for incomplete stream lines
              }
            }
          }
          
          if (textAccumulator) {
            setMessages(prev => prev.map(m => m.id === aiMessageId ? { ...m, text: m.text + textAccumulator } : m));
          }
        }
      };

      xhr.send(JSON.stringify({ message: text }));
    } catch (err: any) {
      setMessages(prev => prev.map(m => m.id === aiMessageId ? {
        ...m,
        text: 'عذراً يا بطل، تعذر الاتصال بالخادم. يرجى التأكد من اتصالك بالإنترنت.'
      } : m));
      setIsTyping(false);
    }
  };

  const handleHotlineCall = () => {
    Linking.openURL('tel:01011860532');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* Header Info */}
      <View style={styles.topBanner}>
        {tier !== 'PREMIUM' ? (
          <Text style={styles.counterText}>
            الرسائل المتبقية اليوم: {messagesLeft} / {limit}
          </Text>
        ) : (
          <Text style={styles.counterTextGold}>✨ عضوية بريميوم نشطة - رسائل غير محدودة</Text>
        )}
      </View>

      {/* Message Area */}
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        inverted
        contentContainerStyle={styles.messagesList}
        renderItem={({ item }) => (
          <View style={item.sender === 'user' ? styles.userRow : styles.aiRow}>
            {item.sender === 'ai' && (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>غ</Text>
              </View>
            )}
            <View style={[
              styles.bubble,
              item.sender === 'user' ? styles.userBubble : styles.aiBubble
            ]}>
              <Text style={[
                styles.bubbleText,
                item.sender === 'user' ? styles.userBubbleText : styles.aiBubbleText
              ]}>
                {item.text || (isTyping && item.id === messages[0]?.id ? '...' : '')}
              </Text>
            </View>
          </View>
        )}
        ListFooterComponent={
          messages.length === 1 ? (
            <View style={styles.suggestionsContainer}>
              <Text style={styles.suggestTitle}>اسأل غذاء عن:</Text>
              <View style={styles.chipsWrapper}>
                {suggestions.map((sug, i) => (
                  <TouchableOpacity key={i} style={styles.chip} onPress={() => handleSend(sug)}>
                    <Text style={styles.chipText}>{sug}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : null
        }
      />

      {/* Typing Indicator */}
      {isTyping && (
        <View style={styles.typingRow}>
          <ActivityIndicator size="small" color="#2D6A4F" style={{ marginLeft: 6 }} />
          <Text style={styles.typingText}>جاري كتابة الرد من غذاء AI...</Text>
        </View>
      )}

      {/* Premium Hotline Card / Teaser */}
      {tier === 'PREMIUM' ? (
        <TouchableOpacity style={styles.goldCard} onPress={handleHotlineCall}>
          <Ionicons name="call" size={20} color="#654321" />
          <View style={{ flex: 1, alignItems: 'flex-end', marginRight: 12 }}>
            <Text style={styles.goldTitle}>📞 خط ساخن للأعضاء البريميوم</Text>
            <Text style={styles.goldDesc}>اضغط هنا للتحدث مع متخصص مباشرة (متاح 9ص - 10م)</Text>
          </View>
        </TouchableOpacity>
      ) : (
        <View style={styles.teaserCard}>
          <Ionicons name="lock-closed" size={18} color="#888" />
          <View style={{ flex: 1, alignItems: 'flex-end', marginRight: 12 }}>
            <Text style={styles.teaserTitle}>🔒 خط ساخن للمتخصصين</Text>
            <Text style={styles.teaserDesc}>تحدث مع خبير تغذية هاتفياً مباشرة. متوفر لباقة بريميوم.</Text>
          </View>
          <TouchableOpacity style={styles.upgradeBtn} onPress={() => {
            Alert.alert("ترقية الحساب 💎", "يرجى التوجه إلى شاشة الاشتراكات لترقية باقتك إلى بريميوم.");
          }}>
            <Text style={styles.upgradeBtnText}>ترقية</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Input controls */}
      <View style={styles.inputBar}>
        <TouchableOpacity style={styles.cameraBtn} onPress={() => router.push('/log-meal')}>
          <Ionicons name="camera" size={24} color="#2D6A4F" />
        </TouchableOpacity>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="اسأل غذاء..."
            placeholderTextColor="#888"
            multiline
            value={inputVal}
            onChangeText={setInputVal}
          />
        </View>

        <TouchableOpacity style={styles.sendBtn} onPress={() => handleSend(inputVal)}>
          <Ionicons name="arrow-up" size={22} color="#FFF" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAF7',
  },
  topBanner: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0DB',
    alignItems: 'center',
  },
  counterText: {
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
    color: '#666',
  },
  counterTextGold: {
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
    color: '#D4AF37',
  },
  messagesList: {
    padding: 20,
    paddingBottom: 20,
  },
  userRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 16,
  },
  aiRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'flex-end',
    marginBottom: 16,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#2D6A4F',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  avatarText: {
    color: '#FAFAF7',
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
  },
  bubble: {
    maxWidth: '80%',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  userBubble: {
    backgroundColor: '#2D6A4F',
    borderTopRightRadius: 2,
  },
  aiBubble: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 2,
    borderWidth: 1,
    borderColor: '#E0E0DB',
  },
  bubbleText: {
    fontSize: 14,
    lineHeight: 20,
  },
  userBubbleText: {
    color: '#FAFAF7',
    fontFamily: 'NotoSansArabic_400Regular',
    textAlign: 'right',
  },
  aiBubbleText: {
    color: '#333',
    fontFamily: 'NotoSansArabic_400Regular',
    textAlign: 'right',
  },
  suggestionsContainer: {
    marginBottom: 20,
    alignItems: 'flex-end',
  },
  suggestTitle: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#666',
    marginBottom: 10,
  },
  chipsWrapper: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E0E0DB',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  chipText: {
    fontSize: 12,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#2D6A4F',
  },
  typingRow: {
    paddingHorizontal: 20,
    paddingVertical: 6,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  typingText: {
    fontSize: 11,
    color: '#888',
    fontFamily: 'NotoSansArabic_400Regular',
  },
  goldCard: {
    flexDirection: 'row-reverse',
    backgroundColor: '#FFF8E1',
    borderColor: '#FFE082',
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 20,
    marginBottom: 12,
    alignItems: 'center',
  },
  goldTitle: {
    fontSize: 13,
    fontFamily: 'Cairo_700Bold',
    color: '#827717',
  },
  goldDesc: {
    fontSize: 11,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
    marginTop: 2,
  },
  teaserCard: {
    flexDirection: 'row-reverse',
    backgroundColor: '#FFF',
    borderColor: '#E0E0DB',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 20,
    marginBottom: 12,
    alignItems: 'center',
  },
  teaserTitle: {
    fontSize: 13,
    fontFamily: 'Cairo_700Bold',
    color: '#555',
  },
  teaserDesc: {
    fontSize: 11,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#888',
    marginTop: 2,
  },
  upgradeBtn: {
    backgroundColor: '#F4A261',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  upgradeBtnText: {
    color: '#FFF',
    fontSize: 11,
    fontFamily: 'Cairo_700Bold',
  },
  inputBar: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0DB',
    alignItems: 'center',
    gap: 8,
  },
  cameraBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#FAFAF7',
    borderWidth: 1,
    borderColor: '#E0E0DB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputContainer: {
    flex: 1,
    minHeight: 44,
    maxHeight: 100,
    backgroundColor: '#FAFAF7',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  input: {
    textAlign: 'right',
    fontFamily: 'NotoSansArabic_400Regular',
    fontSize: 14,
    paddingVertical: 8,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#2D6A4F',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
