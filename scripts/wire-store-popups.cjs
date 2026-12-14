// One-off: wires store popups (tickets / gold / maps) into existing CRLF files. Idempotent per edit.
const fs = require('fs');
function edit(file, pairs) {
  let s = fs.readFileSync(file, 'utf8');
  const crlf = s.includes('\r\n');
  s = s.replace(/\r\n/g, '\n');
  for (const [from, to] of pairs) {
    if (typeof from === 'string') {
      if (!s.includes(from)) { console.log('MISS', file, from.slice(0, 60)); continue; }
      if (s.includes(to) && to.includes(from)) { /* maybe already applied */ }
      s = s.replace(from, () => to);
    } else {
      if (!from.test(s)) { console.log('MISS', file, String(from).slice(0, 60)); continue; }
      s = s.replace(from, () => to);
    }
  }
  if (crlf) s = s.replace(/\n/g, '\r\n');
  fs.writeFileSync(file, s);
  console.log('ok', file);
}

edit('app/context/AlertContext.tsx', [
  ["import { t } from '../lib/i18n';", "import { t } from '../lib/i18n';\nimport { openStore } from '../lib/storeHost';"],
  ["    onBuyGold: () => void;\n  }) => void;", "    onBuyGold?: () => void;\n  }) => void;"],
  ["    onBuyGold: () => void;\n  }) {", "    onBuyGold?: () => void;\n  }) {"],
  ["style: 'cta', onPress: onBuyGold },", "style: 'cta', onPress: onBuyGold ?? (() => openStore('gold')) },"],
  ["// ─── Context ───", "/** CTA + cancel buttons that send the player to the Store (tickets or gold section). */\nexport function storeButtons(kind: 'tickets' | 'gold'): AlertButton[] {\n  return [\n    { text: t(kind === 'tickets' ? 'alerts.getTickets' : 'alerts.buyGold'), style: 'cta', onPress: () => openStore(kind) },\n    { text: t('common.cancel'), style: 'cancel' },\n  ];\n}\n\n// ─── Context ───"],
]);

edit('app/screens/GoldShopScreen.tsx', [
  ["export default function GoldShopScreen({ onClose }: { onClose?: () => void } = {}) {", "export default function GoldShopScreen({ onClose, focus }: { onClose?: () => void; focus?: PackKind } = {}) {\n  const scrollRef = useRef<ScrollView>(null);"],
  ["<ScrollView style={styles.container} contentContainerStyle={styles.content}>", "<ScrollView ref={scrollRef} style={styles.container} contentContainerStyle={styles.content}>"],
  ["<View key={sec.kind} style={{ gap: 12 }}>", "<View key={sec.kind} style={{ gap: 12 }} onLayout={(e) => { if (focus === sec.kind) scrollRef.current?.scrollTo({ y: Math.max(0, e.nativeEvent.layout.y - 8), animated: false }); }}>"],
]);

edit('app/navigation/AppNavigator.tsx', [
  ["import GoldShopScreen from '../screens/GoldShopScreen';", "import GoldShopScreen from '../screens/GoldShopScreen';\nimport StoreHost from '../components/StoreHost';"],
  ["          {session && !needsUsername && (\n            <MascotCard />\n          )}", "          {session && !needsUsername && (\n            <MascotCard />\n          )}\n          {session && !needsUsername && <StoreHost />}"],
]);

edit('app/screens/QuizMenuScreen.tsx', [
  ["import { useAlert } from '../context/AlertContext';", "import { useAlert, storeButtons } from '../context/AlertContext';\nimport MapsStoreCard from '../components/MapsStoreCard';"],
  ["message: t('quizMenu.noTicketsBody'),\n", "message: t('quizMenu.noTicketsBody'),\n                    buttons: storeButtons('tickets'),\n"],
  ["message: t('quizMenu.noTicketsBody') });", "message: t('quizMenu.noTicketsBody'), buttons: storeButtons('tickets') });"],
  ["<TouchableOpacity style={styles.ticketModalCancel} onPress={() => setShowMapsModal(false)}>", "<MapsStoreCard onBeforeOpen={() => setShowMapsModal(false)} />\n\n            <TouchableOpacity style={styles.ticketModalCancel} onPress={() => setShowMapsModal(false)}>"],
]);

edit('app/screens/QuizResultsScreen.tsx', [
  ["import { useAlert } from '../context/AlertContext';", "import { useAlert, storeButtons } from '../context/AlertContext';\nimport MapsStoreCard from '../components/MapsStoreCard';"],
  ["message: t('results.noTicketsPlayMsg'),\n", "message: t('results.noTicketsPlayMsg'),\n                buttons: storeButtons('tickets'),\n"],
  ["<TouchableOpacity style={styles.mapsModalCancel} onPress={() => setShowMapsModal(false)}>", "<MapsStoreCard onBeforeOpen={() => setShowMapsModal(false)} />\n\n            <TouchableOpacity style={styles.mapsModalCancel} onPress={() => setShowMapsModal(false)}>"],
]);

edit('app/screens/WorldMapScreen.tsx', [
  [/Alert\.alert\(\s*t\('worldMap\.notEnoughGold'\),\s*t\('worldMap\.notEnoughGoldBody', \{ cost: price, country: country\.name \}\),\s*\);/, "showNotEnoughGoldAlert({ itemName: country.name });"],
  ["export default function WorldMapScreen() {", "export default function WorldMapScreen() {\n  const { showNotEnoughGoldAlert } = useAlert();"],
]);

edit('app/screens/CrateShopScreen.tsx', [
  ["Alert.alert(t('shop.notEnoughGold'), t('crateShop.notEnoughGold'));", "showNotEnoughGoldAlert({});"],
  ["export default function CrateShopScreen() {", "export default function CrateShopScreen() {\n  const { showNotEnoughGoldAlert } = useAlert();"],
]);

edit('app/screens/WorldMapScreen.tsx', [["import { t } from '../lib/i18n';", "import { t } from '../lib/i18n';\nimport { useAlert } from '../context/AlertContext';"]]);
edit('app/screens/CrateShopScreen.tsx', [["import { t } from '../lib/i18n';", "import { t } from '../lib/i18n';\nimport { useAlert } from '../context/AlertContext';"]]);
