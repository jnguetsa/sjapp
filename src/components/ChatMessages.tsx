import React from 'react';
import { ActivityIndicator, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { ArrowUpRightIcon, BookmarkIcon, CopyIcon, HourglassIcon, RefreshIcon } from './Icons';
import { GradientFill } from './GradientFill';
import type { ChatMessage, SourceRef } from '@/types/chat';

/* ───────────── Bulle de l'utilisateur ───────────── */

/** Bulle dégradée : rayon 18, coin bas-droit à angle droit, largeur max = écran − 71 ; statut « Envoyé • 09:10 ✓✓ » dessous. */
export const UserBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
  const { width } = useWindowDimensions();
  return (
    <View className="items-end">
      <View
        style={{
          maxWidth: width - 71,
          borderRadius: 18,
          borderBottomRightRadius: 0,
          overflow: 'hidden',
          backgroundColor: '#2C87F0',
        }}
      >
        <GradientFill />
        <Text className="px-[16px] py-[10px] font-jakarta-semibold text-[12px] leading-[16px] text-white">
          {message.text}
        </Text>
      </View>
      {message.queued ? (
        <View className="mb-[13px] mr-[2px] mt-[6px] flex-row items-center">
          <Text className="font-jakarta-semibold text-[10px] leading-[13px] text-[#B45309]">
            {`En file d’attente • ${message.time}`}
          </Text>
          <View className="ml-[3px]">
            <HourglassIcon size={11} color="#B45309" />
          </View>
        </View>
      ) : (
        <Text className="mt-[5px] mr-[3px] font-jakarta text-[10px] leading-[13px] text-sj-gray">
          {`Envoyé • ${message.time} ✓✓`}
        </Text>
      )}
    </View>
  );
};

/* ───────────── Pastille de source ───────────── */

const SourceChip: React.FC<{ source: SourceRef; active: boolean; onPress: () => void }> = ({ source, active, onPress }) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.7}
    accessibilityLabel={`Ouvrir ${source.doc} page ${source.page}`}
    className={`h-[21px] min-w-[168px] flex-row items-center justify-center self-start rounded-[7px] px-[8px] ${
      active ? 'bg-[#D3E6FB]' : 'bg-sj-primary-light'
    }`}
    style={{ borderWidth: 1, borderColor: active ? '#2C87F0' : 'rgba(44,135,240,0.35)' }}
  >
    <Text numberOfLines={1} className="font-jakarta-bold text-[10px] text-sj-primary-text">
      {`${source.doc} · p.${source.page}`}
    </Text>
    <View className="ml-[3px]">
      <ArrowUpRightIcon size={9} color="#1468C4" />
    </View>
  </TouchableOpacity>
);

/* ───────────── Carte de l'assistant ───────────── */

interface CardProps {
  message: ChatMessage;
  activeSource: string | null;
  onSource: (s: SourceRef, m: ChatMessage) => void;
  onCopy: (m: ChatMessage) => void;
  onRegenerate: (m: ChatMessage) => void;
  onOpenSources: (m: ChatMessage) => void;
  onSave: (m: ChatMessage) => void;
}

/**
 * Réponse de l'IA : carte blanche, rayon 22, bordure #E4EDF5.
 * Réponse « riche » (plusieurs puces) : en-tête « ✦ SJDoc IA » + pastille « n docs liés » + barre d'actions.
 * Réponse simple : texte + sources + heure.
 */
export const AssistantCard: React.FC<CardProps> = ({ message, activeSource, onSource, onCopy, onRegenerate, onOpenSources, onSave }) => {
  const sections = message.sections ?? [];
  const rich = sections.length > 1 || sections.some((s) => s.title);
  const docCount = new Set(sections.flatMap((s) => s.sources.map((x) => x.doc))).size;

  return (
    <View className="rounded-[22px] border border-sj-border bg-white px-[15px] pb-[8px] pt-[8px]">
      {rich ? (
        <View className="h-[20px] flex-row items-center justify-between">
          <Text className="font-jakarta-extrabold text-[11px] text-sj-primary">✦ SJDoc IA</Text>
          <View className="h-[20px] items-center justify-center rounded-full bg-[#ECFDF5] px-[10px]">
            <Text className="font-jakarta-bold text-[10px] text-[#059669]">{`✓ ${docCount} docs liés`}</Text>
          </View>
        </View>
      ) : null}

      {sections.map((s, i) => (
        <View key={i} className={i === 0 ? (rich ? 'mt-[8px]' : 'mt-[6px]') : 'mt-[9px]'}>
          {s.title ? (
            <Text className="font-jakarta-extrabold text-[11.5px] leading-[16px] text-sj-ink">{`• ${s.title}`}</Text>
          ) : null}
          <Text className="font-jakarta text-[11.5px] leading-[16px] text-[#2C3A47]">{s.text}</Text>
          <View className="mt-[4px]" style={{ gap: 6 }}>
            {s.sources.map((src) => (
              <SourceChip key={src.id} source={src} active={activeSource === src.id} onPress={() => onSource(src, message)} />
            ))}
          </View>
        </View>
      ))}

      {rich ? (
        <>
          <View className="mt-[14px] h-[1px] bg-[#EFF5FA]" />
          <View className="mt-[4px] h-[24px] flex-row items-center justify-between">
            <View className="-ml-[6px] flex-row">
              {[
                { Icon: CopyIcon, label: 'Copier', on: () => onCopy(message) },
                { Icon: RefreshIcon, label: 'Régénérer', on: () => onRegenerate(message) },
                { Icon: ArrowUpRightIcon, label: 'Ouvrir les sources', on: () => onOpenSources(message) },
                { Icon: BookmarkIcon, label: 'Sauvegarder', on: () => onSave(message) },
              ].map(({ Icon, label, on }) => (
                <TouchableOpacity
                  key={label}
                  onPress={on}
                  activeOpacity={0.6}
                  accessibilityLabel={label}
                  className="h-[24px] w-[28px] items-center justify-center"
                >
                  <Icon size={15} color={label === 'Sauvegarder' && message.saved ? '#2C87F0' : '#647482'} />
                </TouchableOpacity>
              ))}
            </View>
            <Text className="mr-[2px] font-jakarta-semibold text-[10px] text-sj-gray">{`Reçu • ${message.time}`}</Text>
          </View>
        </>
      ) : (
        <Text className="mr-[2px] mt-[2px] self-end font-jakarta-semibold text-[10px] leading-[13px] text-sj-gray">
          {`Reçu • ${message.time}`}
        </Text>
      )}
    </View>
  );
};

/** Indicateur « réponse en cours » */
export const PendingCard: React.FC = () => (
  <View className="h-[44px] flex-row items-center self-start rounded-[22px] border border-sj-border bg-white px-[15px]">
    <ActivityIndicator size="small" color="#2C87F0" />
    <Text className="ml-[10px] font-jakarta-semibold text-[11.5px] text-sj-gray">Recherche dans vos documents…</Text>
  </View>
);

/** Carte pointillée « n questions en attente » (hors ligne) : bordure bleue 45 % en tirets, rayon 16. */
export const QueueInfoCard: React.FC<{ count: number }> = ({ count }) => {
  const [size, setSize] = React.useState({ w: 0, h: 0 });
  return (
    <View
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      className="rounded-[16px] bg-white px-[15px] pb-[14px] pt-[14px]"
    >
      {size.w > 0 ? (
        <Svg width={size.w} height={size.h} style={{ position: 'absolute', left: 0, top: 0 }} pointerEvents="none">
          <Rect
            x={0.5}
            y={0.5}
            width={size.w - 1}
            height={size.h - 1}
            rx={16}
            fill="none"
            stroke="#2C87F0"
            strokeOpacity={0.45}
            strokeDasharray="5 4"
          />
        </Svg>
      ) : null}
      <View className="flex-row items-center">
        <HourglassIcon size={13} />
        <Text className="ml-[7px] font-jakarta-extrabold text-[11.5px] leading-[16px] text-sj-ink">
          {count === 1 ? '1 question en attente' : `${count} questions en attente`}
        </Text>
      </View>
      <Text className="mt-[4px] font-jakarta text-[11px] leading-[17px] text-sj-gray">
        {'Envoi automatique dès le retour du réseau.\nLes réponses arriveront ici, même plus tard.'}
      </Text>
    </View>
  );
};
