import React from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AlertTriangleIcon, LogOutIcon } from './Icons';

interface Props {
  visible: boolean;
  /** Questions de la file d'attente hors ligne qui seraient perdues (0 = pas d'avertissement) */
  pendingQuestions: number;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Overlay 08 : popup de déconnexion — carte 310 de large, rayon 26, bouton rouge #E11D48. */
export const LogoutDialog: React.FC<Props> = ({ visible, pendingQuestions, loading, onCancel, onConfirm }) => (
  <Modal transparent visible={visible} animationType="fade" statusBarTranslucent onRequestClose={onCancel}>
    <View className="flex-1 items-center justify-center px-[20px]" style={{ backgroundColor: 'rgba(7,21,34,0.55)' }}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} accessibilityLabel="Fermer" />

      <View className="w-full max-w-[310px] rounded-[26px] border border-sj-border bg-white p-[20px]">
        <View className="h-[46px] w-[46px] items-center justify-center rounded-[15px] bg-[#FFF1F2]">
          <LogOutIcon size={22} />
        </View>

        <Text className="mt-[8px] font-jakarta-extrabold text-[16.5px] leading-[22px] text-sj-ink">
          Se déconnecter de SJDoc ?
        </Text>
        <Text className="mt-[3px] font-jakarta text-[12px] leading-[16px] text-sj-gray">
          {'Votre session et votre historique seront effacés de l’application.\nLes fichiers téléchargés restent sur le téléphone.'}
        </Text>

        {pendingQuestions > 0 ? (
          <View className="mt-[8px] flex-row items-center rounded-[14px] bg-[#FEF3C7] px-[11px] py-[8px]">
            <AlertTriangleIcon size={16} />
            <Text className="ml-[10px] flex-1 font-jakarta-bold text-[11px] leading-[14px] text-[#B45309]">
              {pendingQuestions === 1
                ? 'Une question en attente n’est pas partie : elle sera perdue.'
                : `${pendingQuestions} questions en attente ne sont pas parties : elles seront perdues.`}
            </Text>
          </View>
        ) : null}

        <View className="mt-[10px] flex-row" style={{ gap: 8 }}>
          <TouchableOpacity
            onPress={onCancel}
            disabled={loading}
            activeOpacity={0.7}
            className="h-[40px] w-[112px] items-center justify-center rounded-[13px] border border-sj-border bg-white"
          >
            <Text className="font-jakarta-bold text-[12.5px] text-sj-gray">Annuler</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onConfirm}
            disabled={loading}
            activeOpacity={0.85}
            className="h-[40px] flex-1 items-center justify-center rounded-[13px] bg-[#E11D48]"
            style={{ opacity: loading ? 0.7 : 1 }}
          >
            <Text className="font-jakarta-bold text-[12.5px] text-white">Déconnecter</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  </Modal>
);
