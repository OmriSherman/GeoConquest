// One-off: MapsStoreCard -> StoreUpsellCard, plus ticket-pack upsell rows in the ticket modals. CRLF-safe.
const fs = require('fs');
function edit(file, pairs) {
  let s = fs.readFileSync(file, 'utf8');
  const crlf = s.includes('\r\n');
  s = s.replace(/\r\n/g, '\n');
  for (const [from, to] of pairs) {
    if (!s.includes(from)) { console.log('MISS', file, from.slice(0, 70)); continue; }
    s = s.split(from).join(to);
  }
  if (crlf) s = s.replace(/\n/g, '\r\n');
  fs.writeFileSync(file, s);
  console.log('ok', file);
}
const imp = ["import MapsStoreCard from '../components/MapsStoreCard';", "import StoreUpsellCard from '../components/StoreUpsellCard';"];
const maps = ["<MapsStoreCard onBeforeOpen={() => setShowMapsModal(false)} />", "<StoreUpsellCard kind=\"maps\" onBeforeOpen={() => setShowMapsModal(false)} />"];
edit('app/screens/QuizMenuScreen.tsx', [imp, maps,
  ["            <TouchableOpacity style={styles.ticketModalCancel} onPress={() => setShowTicketModal(false)}>",
   "            <StoreUpsellCard kind=\"tickets\" onBeforeOpen={() => setShowTicketModal(false)} />\n\n            <TouchableOpacity style={styles.ticketModalCancel} onPress={() => setShowTicketModal(false)}>"]]);
edit('app/screens/QuizResultsScreen.tsx', [imp, maps]);
edit('app/screens/ShopScreen.tsx', [
  ["import GoldShopScreen from './GoldShopScreen';", "import GoldShopScreen from './GoldShopScreen';\nimport StoreUpsellCard from '../components/StoreUpsellCard';"],
  ["            <TouchableOpacity\n              style={styles.ticketModalCancel}\n              onPress={() => setShowTicketModal(false)}\n            >",
   "            <StoreUpsellCard kind=\"tickets\" onBeforeOpen={() => setShowTicketModal(false)} />\n\n            <TouchableOpacity\n              style={styles.ticketModalCancel}\n              onPress={() => setShowTicketModal(false)}\n            >"]]);
