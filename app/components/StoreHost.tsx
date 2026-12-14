import React, { useEffect, useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import GoldShopScreen from '../screens/GoldShopScreen';
import { setStoreListener, StoreFocus } from '../lib/storeHost';
import { t } from '../lib/i18n';

/** App-wide Store modal. Mount once inside the NavigationContainer; open it with openStore(focus). */
export default function StoreHost() {
  const [state, setState] = useState<{ open: boolean; focus?: StoreFocus }>({ open: false });

  useEffect(() => {
    setStoreListener((focus) => setState({ open: true, focus }));
    return () => setStoreListener(null);
  }, []);

  const close = () => setState({ open: false });

  return (
    <Modal visible={state.open} animationType="slide" onRequestClose={close}>
      <View style={styles.modal}>
        <View style={styles.bar}>
          <TouchableOpacity style={styles.close} onPress={close}>
            <Text style={styles.closeText}>✕ {t('common.cancel')}</Text>
          </TouchableOpacity>
        </View>
        {state.open && <GoldShopScreen onClose={close} focus={state.focus} />}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modal: { flex: 1, backgroundColor: '#0a0a1a' },
  bar: { paddingTop: 48, paddingHorizontal: 16, alignItems: 'flex-end' },
  close: { paddingVertical: 8, paddingHorizontal: 12 },
  closeText: { color: '#aaa', fontSize: 14 },
});
