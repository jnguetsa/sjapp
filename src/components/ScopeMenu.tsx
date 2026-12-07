import React from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CheckIcon, DocsIcon, RefreshIcon, TrashIcon } from './Icons';
import { SCOPES, type Scope } from '@/types/chat';

interface Props {
  visible: boolean;
  scope: Scope;
  saved: boolean;
  onClose: () => void;
  onSelectScope: (s: Scope) => void;
  onToggleSaved: () => void;
  onReset: () => void;
  onDelete: () => void;
}

const Label: React.FC<{ children: string; className?: string }> = ({ children, className = '' }) => (
  <Text className={`font-jakarta-extrabold text-[10px] leading-[13px] text-sj-gray ${className}`}>{children}</Text>
);

/** Overlay 02 : périmètre documentaire (RAG) + actions de conversation. Carte 318 de large, rayon 20. */
export const ScopeMenu: React.FC<Props> = ({ visible, scope, saved, onClose, onSelectScope, onToggleSaved, onReset, onDelete }) => {
  const insets = useSafeAreaInsets();
  const act = (fn: () => void) => () => {
    onClose();
    fn();
  };

  return (
    <Modal transparent visible={visible} animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fermer" />
      <View
        pointerEvents="box-none"
        style={{ position: 'absolute', left: 16, top: insets.top + 62 }}
      >
        <View className="w-[318px] rounded-[20px] border border-sj-border bg-white pb-[11px] pt-[13px]">
          <Label className="px-[18px]">PÉRIMÈTRE DOCUMENTAIRE (RAG)</Label>

          <View className="mt-[10px] px-[8px]">
            {SCOPES.map((s) => {
              const active = s.id === scope.id;
              return (
                <TouchableOpacity
                  key={s.id}
                  onPress={act(() => onSelectScope(s))}
                  activeOpacity={0.7}
                  className={`h-[36px] flex-row items-center rounded-[12px] px-[12px] ${active ? 'bg-sj-primary-light' : ''}`}
                >
                  <Text
                    numberOfLines={1}
                    className={`flex-1 text-[12.5px] ${
                      active ? 'font-jakarta-bold text-sj-primary-text' : 'font-jakarta-semibold text-sj-ink'
                    }`}
                  >
                    {`${s.label} (${s.docs} docs)`}
                  </Text>
                  {active ? <CheckIcon size={14} color="#1468C4" /> : null}
                </TouchableOpacity>
              );
            })}
          </View>

          <View className="mx-[16px] mt-[10px] h-[1px] bg-sj-bg" />
          <Label className="mt-[15px] px-[18px]">ACTIONS DE CONVERSATION</Label>

          <View className="mt-[8px] px-[8px]">
            <TouchableOpacity onPress={act(onToggleSaved)} activeOpacity={0.7} className="h-[36px] flex-row items-center px-[13px]">
              <DocsIcon size={16} color="#1468C4" />
              <Text className="ml-[9px] font-jakarta-semibold text-[12.5px] text-sj-ink">
                {saved ? 'Retirer des sauvegardées ★' : 'Ajouter aux sauvegardées ★'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={act(onReset)} activeOpacity={0.7} className="h-[36px] flex-row items-center px-[13px]">
              <RefreshIcon size={16} color="#1468C4" />
              <Text className="ml-[9px] font-jakarta-semibold text-[12.5px] text-sj-ink">Réinitialiser le contexte</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={act(onDelete)} activeOpacity={0.7} className="h-[36px] flex-row items-center px-[13px]">
              <TrashIcon size={16} />
              <Text className="ml-[9px] font-jakarta-semibold text-[12.5px] text-[#E11D48]">Supprimer la conversation</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};
