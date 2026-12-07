import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { BookIcon, ChatIcon, ChevronRight, CloseIcon, DownloadIcon, LinkIcon } from './Icons';
import { BottomSheet } from './BottomSheet';
import type { DocItem } from '@/types/document';

interface Props {
  doc: DocItem | null;
  visible: boolean;
  onClose: () => void;
  onAsk: (doc: DocItem) => void;
  onOpen: (doc: DocItem) => void;
  onDownload: (doc: DocItem) => void;
  onShare: (doc: DocItem) => void;
}

interface RowProps {
  icon: React.ReactNode;
  label: string;
  primary?: boolean;
  first?: boolean;
  onPress: () => void;
}

/** Ligne d'action : 48 de haut ; l'action principale est surlignée (fond bleu clair, pastille bleue, chevron) */
const ActionRow: React.FC<RowProps> = ({ icon, label, primary, first, onPress }) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.7}
    className={`h-[48px] flex-row items-center rounded-[14px] px-[8px] ${primary ? 'bg-sj-primary-light' : ''} ${
      first ? '' : 'mt-[6px]'
    }`}
  >
    <View
      className={`h-[34px] w-[34px] items-center justify-center rounded-[11px] ${
        primary ? 'bg-sj-primary' : 'bg-sj-bg'
      }`}
    >
      {icon}
    </View>
    <Text
      className={`ml-[10px] flex-1 text-[13px] ${
        primary ? 'font-jakarta-bold text-sj-primary-text' : 'font-jakarta-semibold text-sj-ink'
      }`}
    >
      {label}
    </Text>
    {primary ? <ChevronRight size={14} color="#1468C4" /> : null}
  </TouchableOpacity>
);

/** Overlay 01 : options d'un document (ouverte par « ⋯ »). Feuille de 390 de haut. */
export const DocumentActionsSheet: React.FC<Props> = ({ doc, visible, onClose, onAsk, onOpen, onDownload, onShare }) => (
  <BottomSheet visible={visible} onClose={onClose} minHeight={390}>
    {doc ? (
      <>
        <View className="mt-[15px] flex-row items-center px-[20px]">
          <View className="h-[40px] w-[38px] items-center justify-center rounded-[11px] bg-sj-primary-light">
            <Text className="font-jakarta-extrabold text-[10.5px] text-sj-primary-text">
              {doc.type === 'pdf' ? 'PDF' : 'IMG'}
            </Text>
          </View>
          <View className="ml-[10px] flex-1">
            <Text numberOfLines={1} className="font-jakarta-extrabold text-[15px] leading-[20px] text-sj-ink">
              {doc.title}
            </Text>
            <Text numberOfLines={1} className="font-jakarta text-[11px] leading-[15px] text-sj-gray">
              {doc.sheetMeta ?? doc.meta}
            </Text>
          </View>
          <TouchableOpacity
            onPress={onClose}
            activeOpacity={0.7}
            accessibilityLabel="Fermer"
            className="ml-[10px] h-[30px] w-[30px] items-center justify-center rounded-[10px] bg-sj-bg"
          >
            <CloseIcon size={12} />
          </TouchableOpacity>
        </View>

        <View className="mx-[20px] mt-[14px] h-[1px] bg-sj-bg" />

        <View className="mt-[11px] px-[20px]">
          <ActionRow
            primary
            first
            label="Poser une question sur ce doc"
            icon={<ChatIcon size={17} color="#FFFFFF" />}
            onPress={() => onAsk(doc)}
          />
          <ActionRow label="Ouvrir et consulter" icon={<BookIcon />} onPress={() => onOpen(doc)} />
          <ActionRow label="Télécharger sur le téléphone" icon={<DownloadIcon size={17} color="#1468C4" />} onPress={() => onDownload(doc)} />
          <ActionRow label="Partager le lien interne" icon={<LinkIcon />} onPress={() => onShare(doc)} />
        </View>
      </>
    ) : null}
  </BottomSheet>
);
