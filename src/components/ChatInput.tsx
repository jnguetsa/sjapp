import React from 'react';
import { TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientFill } from './GradientFill';
import { MicIcon, SendIcon, StopIcon } from './Icons';

interface Props {
  value: string;
  onChangeText: (t: string) => void;
  onSend: () => void;
  onStop: () => void;
  onMic: () => void;
  /** Réponse en cours : le bouton d'envoi devient « Arrêter » */
  pending: boolean;
  /** Le micro n'apparaît que sur l'écran d'accueil du chat (06) */
  showMic: boolean;
  placeholder?: string;
}

/** Barre de saisie : 322 × 50, rayon 24 ; micro 34 ; bouton d'envoi 38 (dégradé, rayon 16). */
export const ChatInput: React.FC<Props> = ({ value, onChangeText, onSend, onStop, onMic, pending, showMic, placeholder = 'Posez votre question...' }) => {
  const insets = useSafeAreaInsets();
  const canSend = value.trim().length > 0;

  return (
    <View
      className="mx-[14px] h-[50px] flex-row items-center rounded-[24px] border border-sj-border bg-white pl-[24px] pr-[6px]"
      style={{ marginBottom: Math.max(insets.bottom - 14, 12) }}
    >
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSend}
        placeholder={placeholder}
        placeholderTextColor="#647482"
        returnKeyType="send"
        editable={!pending}
        className="flex-1 font-jakarta text-[12.5px] text-sj-ink"
        style={{ paddingVertical: 0 }}
      />

      {showMic && !pending ? (
        <TouchableOpacity
          onPress={onMic}
          activeOpacity={0.7}
          accessibilityLabel="Dicter la question"
          className="mr-[6px] h-[34px] w-[34px] items-center justify-center rounded-[12px] bg-sj-bg"
        >
          <MicIcon size={17} />
        </TouchableOpacity>
      ) : null}

      <TouchableOpacity
        onPress={pending ? onStop : onSend}
        disabled={!pending && !canSend}
        activeOpacity={0.85}
        accessibilityLabel={pending ? 'Arrêter la réponse' : 'Envoyer'}
        style={{ height: 38, width: 38, borderRadius: 16, overflow: 'hidden', backgroundColor: '#2C87F0', opacity: !pending && !canSend ? 0.55 : 1 }}
      >
        <GradientFill />
        <View className="flex-1 items-center justify-center">{pending ? <StopIcon size={12} /> : <SendIcon size={18} />}</View>
      </TouchableOpacity>
    </View>
  );
};
