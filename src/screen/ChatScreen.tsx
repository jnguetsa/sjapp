import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Platform, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AssistantCard, PendingCard, QueueInfoCard, UserBubble } from '@/components/ChatMessages';
import { ChatHeader } from '@/components/ChatHeader';
import { ChatInput } from '@/components/ChatInput';
import { ArrowUpRightIcon } from '@/components/Icons';
import { OfflineBanner } from '@/components/OfflineBanner';
import { ScopeMenu } from '@/components/ScopeMenu';
import { SJDocLogo } from '@/components/SJDocLogo';
import { Toast } from '@/components/Toast';
import type { RootStackParamList } from '@/navigation/AppNavigator';
import type { MainTabParamList } from '@/navigation/MainTabs';
import { useOnline } from '@/hooks/useOnline';
import { askQuestion, formatTime } from '@/services/chatApi';
import { enqueue, getQueue, removeFromQueue, useQueue } from '@/state/offlineQueue';
import { SCOPES, type ChatMessage, type Scope, type SourceRef } from '@/types/chat';

type Props = BottomTabScreenProps<MainTabParamList, 'Chat'>;

const SCHOOL = 'Saint Jean Ingénieur';
const SUGGESTIONS = ['Comment fonctionne le RAG ?', 'Conditions de validation du stage ?', 'Résume le chapitre 3 de Finance'];

let nextId = 1;
const newId = () => `m${nextId++}`;

/** Écrans 06 (accueil du chat) et 07 (conversation), + overlay périmètre (02) et toast de copie (04). */
export const ChatScreen: React.FC<Props> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const root = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const abortRef = useRef<AbortController | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [pending, setPending] = useState(false);
  const [scope, setScope] = useState<Scope>(SCOPES[0]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeSource, setActiveSource] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const online = useOnline();
  const queue = useQueue();
  const flushing = useRef(false);

  const inConversation = messages.length > 0;

  useEffect(
    () => () => {
      abortRef.current?.abort();
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const showToast = useCallback((text: string) => {
    setToast(text);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 1800);
  }, []);

  const ask = useCallback(
    async (question: string) => {
      const controller = new AbortController();
      abortRef.current = controller;
      setPending(true);
      try {
        const sections = await askQuestion(question, scope.id, controller.signal);
        setMessages((m) => [...m, { id: newId(), role: 'assistant', time: formatTime(), sections }]);
      } catch (e) {
        if ((e as Error).name !== 'AbortError') {
          Alert.alert('Erreur', 'La réponse n’a pas pu être obtenue. Réessayez.');
        }
      } finally {
        setPending(false);
        abortRef.current = null;
      }
    },
    [scope.id],
  );

  const send = useCallback(
    (raw?: string) => {
      const text = (raw ?? input).trim();
      if (!text || pending) return;
      setInput('');
      const messageId = newId();
      const time = formatTime();

      if (!online) {
        // Hors ligne : la question est gardée et partira toute seule au retour du réseau
        setMessages((m) => [...m, { id: messageId, role: 'user', time, text, queued: true }]);
        enqueue({ id: newId(), messageId, question: text, scopeId: scope.id, time });
        return;
      }

      setMessages((m) => [...m, { id: messageId, role: 'user', time, text }]);
      ask(text);
    },
    [input, pending, ask, online, scope.id],
  );

  // Retour du réseau : envoi des questions en attente, dans l'ordre
  useEffect(() => {
    if (!online || flushing.current || getQueue().length === 0) return;
    flushing.current = true;
    showToast('Connexion rétablie • envoi en cours');
    (async () => {
      for (const item of [...getQueue()]) {
        try {
          const sections = await askQuestion(item.question, item.scopeId);
          setMessages((m) => [
            ...m.map((x) => (x.id === item.messageId ? { ...x, queued: false } : x)),
            { id: newId(), role: 'assistant', time: formatTime(), sections },
          ]);
          removeFromQueue(item.id);
        } catch {
          break; // on réessaiera au prochain retour du réseau
        }
      }
      flushing.current = false;
    })();
  }, [online, queue, showToast]);

  const stop = () => abortRef.current?.abort();

  const regenerate = (m: ChatMessage) => {
    if (pending) return;
    const idx = messages.findIndex((x) => x.id === m.id);
    const question = messages
      .slice(0, idx)
      .reverse()
      .find((x) => x.role === 'user')?.text;
    if (!question) return;
    setMessages((all) => all.filter((x) => x.id !== m.id));
    ask(question);
  };

  const copy = async (m: ChatMessage) => {
    const text = (m.sections ?? [])
      .map(
        (s) =>
          `${s.title ? `• ${s.title}\n` : ''}${s.text.replace(/\n/g, ' ')}\n${s.sources
            .map((x) => `${x.doc} · p.${x.page}`)
            .join('\n')}`,
      )
      .join('\n\n');
    await Clipboard.setStringAsync(text);
    showToast('Réponse copiée');
  };

  /** Ouvre le visualiseur sur la page citée ; toutes les preuves de la réponse sont navigables (1/3, 2/3…) */
  const openViewer = (m: ChatMessage, sourceId?: string) => {
    const proofs = (m.sections ?? []).flatMap((sec) =>
      sec.sources.map((x) => ({ id: x.id, label: sec.title ?? 'Réponse', doc: x.doc, page: x.page, docId: x.documentId })),
    );
    if (proofs.length === 0) return;
    const proofIndex = Math.max(0, sourceId ? proofs.findIndex((x) => x.id === sourceId) : 0);
    if (sourceId) setActiveSource(sourceId);
    root.navigate('Viewer', {
      title: proofs[proofIndex].doc,
      space: scope.id === 'all' ? 'L4 ISI' : scope.short.replace('Espace ', ''),
      page: proofs[proofIndex].page,
      totalPages: 1, // remplacé par le nombre de pages réel du PDF
      downloaded: false,
      docId: proofs[proofIndex].docId,
      docType: 'pdf',
      proofs,
      proofIndex,
    });
  };

  const openSource = (s: SourceRef, m: ChatMessage) => openViewer(m, s.id);

  const toggleSave = (m: ChatMessage) =>
    setMessages((all) => all.map((x) => (x.id === m.id ? { ...x, saved: !x.saved } : x)));

  const resetConversation = () => {
    abortRef.current?.abort();
    setMessages([]);
    setActiveSource(null);
  };

  // « Nouvelle conversation » depuis l'historique : on repart d'un chat vide
  const newChatStamp = route.params?.newChat;
  useEffect(() => {
    if (newChatStamp) resetConversation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newChatStamp]);

  const confirmDelete = () =>
    Alert.alert('Supprimer la conversation ?', 'Cette action est définitive.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          resetConversation();
          setSaved(false);
          showToast('Conversation supprimée');
        },
      },
    ]);

  const subtitle = inConversation ? `${scope.short} • En ligne` : `${SCHOOL} • ${scope.docs} sources`;

  return (
    <View className="flex-1 bg-[#F8FBFD]">
      <StatusBar barStyle="light-content" />

      <ChatHeader
        subtitle={subtitle}
        inConversation={inConversation}
        offline={!online}
        onBack={() => navigation.navigate('Home')}
        onScope={() => setMenuOpen(true)}
        onHistory={() => root.navigate('History')}
        onSearch={() => Alert.alert('Recherche', 'Recherche dans la conversation : à brancher.')}
        onMore={() => setMenuOpen(true)}
      />

      {!online ? <OfflineBanner /> : null}

      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {inConversation ? (
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(m) => m.id}
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingHorizontal: 15, paddingTop: 14, paddingBottom: 14 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
            ListHeaderComponent={
              <View className="mb-[14px] h-[22px] w-[80px] items-center justify-center self-center rounded-full bg-sj-chip">
                <Text className="font-jakarta-bold text-[10px] text-sj-gray">Aujourd’hui</Text>
              </View>
            }
            ListFooterComponent={
              <>
                {pending ? (
                  <View className="mt-[14px]">
                    <PendingCard />
                  </View>
                ) : null}
                {!online && queue.length > 0 ? (
                  <View className="mt-[12px]">
                    <QueueInfoCard count={queue.length} />
                  </View>
                ) : null}
              </>
            }
            ItemSeparatorComponent={() => <View className="h-[12px]" />}
            renderItem={({ item }) =>
              item.role === 'user' ? (
                <UserBubble message={item} />
              ) : (
                <AssistantCard
                  message={item}
                  activeSource={activeSource}
                  onSource={openSource}
                  onCopy={copy}
                  onRegenerate={regenerate}
                  onOpenSources={(m) => openViewer(m)}
                  onSave={toggleSave}
                />
              )
            }
          />
        ) : (
          /* Écran 06 : tuile blanche 82, titre 17,5, trois suggestions de 44 */
          <View className="flex-1 items-center justify-center px-[20px] pb-[30px]">
            <SJDocLogo size={82} tone="white" radius={26} />
            <Text className="mt-[14px] text-center font-jakarta-extrabold text-[17.5px] leading-[24px] text-sj-ink">
              Comment puis-je vous aider ?
            </Text>
            <Text className="mt-[3px] text-center font-jakarta text-[12px] leading-[17px] text-sj-gray">
              {'Posez une question sur vos documents.\nChaque réponse contient des liens sources.'}
            </Text>

            <View className="mt-[25px] w-full">
              {SUGGESTIONS.map((q, i) => (
                <TouchableOpacity
                  key={q}
                  onPress={() => send(q)}
                  activeOpacity={0.7}
                  className={`h-[44px] w-full flex-row items-center rounded-[15px] border border-sj-border bg-white px-[14px] ${
                    i > 0 ? 'mt-[8px]' : ''
                  }`}
                >
                  <Text numberOfLines={1} className="flex-1 font-jakarta-semibold text-[12px] text-sj-ink">
                    {`« ${q} »`}
                  </Text>
                  <ArrowUpRightIcon size={14} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <ChatInput
          value={input}
          onChangeText={setInput}
          onSend={() => send()}
          onStop={stop}
          onMic={() => Alert.alert('Dictée vocale', 'À brancher (expo-speech-recognition).')}
          pending={pending}
          showMic={!inConversation && online}
          placeholder={online ? undefined : 'Enregistrer une question hors ligne...'}
        />
      </KeyboardAvoidingView>

      <Toast message={toast} bottom={Math.max(insets.bottom - 14, 12) + 50 + 17} />

      <ScopeMenu
        visible={menuOpen}
        scope={scope}
        saved={saved}
        onClose={() => setMenuOpen(false)}
        onSelectScope={setScope}
        onToggleSaved={() => {
          setSaved((v) => !v);
          showToast(saved ? 'Retirée des sauvegardées' : 'Ajoutée aux sauvegardées');
        }}
        onReset={() => {
          resetConversation();
          showToast('Contexte réinitialisé');
        }}
        onDelete={confirmDelete}
      />
    </View>
  );
};
