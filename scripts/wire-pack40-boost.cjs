const fs = require('fs');
function edit(file, pairs) {
  let s = fs.readFileSync(file, 'utf8');
  const crlf = s.includes('\r\n');
  s = s.replace(/\r\n/g, '\n');
  for (const [from, to] of pairs) {
    if (!s.includes(from)) { console.log('MISS', file, from.slice(0, 70)); continue; }
    s = s.replace(from, () => to);
  }
  if (crlf) s = s.replace(/\n/g, '\r\n');
  fs.writeFileSync(file, s);
  console.log('ok', file);
}
const card = (close) => `            <TouchableOpacity
              style={[styles.upgradeCard, { padding: 4, borderColor: '#FFD700' }]}
              onPress={() => { ${close}handleBuyTicketPack40(); }}
              disabled={actionLoading}
              activeOpacity={0.8}
            >
              <Image source={require('../../assets/avatars/tickets_t1_bag.png')} style={styles.upgradeCardImageLarge} resizeMode="contain" />
              <View style={styles.upgradeInfo}>
                <Text style={styles.upgradeTitle}>{t('tickets.pack40Title')}</Text>
                <Text style={styles.upgradeDesc}>{t('tickets.pack40Sub')}</Text>
              </View>
              <View style={[styles.goldBadge, { flexDirection: 'row', alignItems: 'center', gap: 5, marginRight: 8, marginLeft: -8 }]}>
                <Image source={require('../../assets/avatars/gold_coin.png')} style={{ width: 14, height: 14 }} resizeMode="contain" />
                <Text style={styles.goldText}>56,000</Text>
              </View>
            </TouchableOpacity>

`;
const adAnchor = `            <TouchableOpacity
              style={[styles.upgradeCard, { padding: 4, borderColor: '#9b59b6' }]}
`;
edit('app/lib/gameConfig.ts', [["'shop.ticket_pack.price': 8500,", "'shop.ticket_pack.price': 8500, 'shop.ticket_pack40.price': 56000,"]]);
edit('app/screens/QuizMenuScreen.tsx', [
  ['  const PACK_COST = 8500;\n', `  const PACK_COST = 8500;
  const PACK40_COST = 56000;

  async function handleBuyTicketPack40() {
    if (!profile) return;
    if (gold < PACK40_COST) {
      setShowTicketModal(false);
      setShowGoldShop(true);
      return;
    }
    setActionLoading(true);
    try {
      await purchaseTickets(40, PACK40_COST);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      playPurchasedItem();
      showToast({ title: t('quizMenu.ticketPackAdded'), message: t('quizMenu.ticketPackAddedBody') });
    } catch (err: any) {
      showAlert({ title: t('shop.purchaseFailed'), message: err.message });
    } finally {
      setActionLoading(false);
      setShowTicketModal(false);
    }
  }
`],
  [adAnchor + '              onPress={handleWatchAdForTicket}', card('') + adAnchor + '              onPress={handleWatchAdForTicket}'],
]);
edit('app/screens/ShopScreen.tsx', [
  ['  async function handleBuyTicketPack() {', `  async function handleBuyTicketPack40() {
    if (!profile) return;
    const COST = sp(cfg('shop.ticket_pack40.price'), 'tickets');
    if (goldBalance < COST) {
      showNotEnoughGold(COST, undefined, t('tickets.pack40Title'));
      return;
    }
    setActionLoading(true);
    try {
      await purchaseTickets(40, COST);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      playPurchasedItem();
      showToast({ title: t('shop.ticketPackAddedTitle'), message: t('shop.ticketsAddedBody') });
    } catch (err: any) {
      showAlert({ title: t('shop.purchaseFailed'), message: err.message });
    } finally {
      setActionLoading(false);
    }
  }

  async function handleBuyTicketPack() {`],
  [adAnchor + '              onPress={() => { setShowTicketModal(false); handleWatchAdForTicket(); }}', card('setShowTicketModal(false); ') + adAnchor + '              onPress={() => { setShowTicketModal(false); handleWatchAdForTicket(); }}'],
]);

// ── Results: persistent "watch ad for 2x next quiz" button, 3/day ──
edit('app/screens/QuizResultsScreen.tsx', [
  ["import { showRewardedAd } from '../lib/rewardedAds';", "import { showRewardedAd } from '../lib/rewardedAds';\nimport { MAX_BOOST_ADS_PER_DAY, getBoostAdsUsed, addBoostAdUsed } from '../lib/boostAds';"],
  ["  const [showMapsModal, setShowMapsModal] = useState(false);", `  const [showMapsModal, setShowMapsModal] = useState(false);
  const [boostAdsUsed, setBoostAdsUsed] = useState(MAX_BOOST_ADS_PER_DAY); // start "used up" so the button never flashes before the count loads
  const boostUid = user?.id ?? profile?.id;
  useEffect(() => { if (boostUid) getBoostAdsUsed(boostUid).then(setBoostAdsUsed); }, [boostUid]);
  const canOfferBoost = ['flag', 'shape', 'capitals', 'borders', 'trail'].includes(quizType) && !nextQuizBoostActive && boostAdsUsed < MAX_BOOST_ADS_PER_DAY;

  async function handleWatchBoostAd() {
    if (!boostUid) return;
    const adResult = await showRewardedAd();
    if (!adResult.rewarded) {
      showAlert({ title: t('results.adUnavailableTitle'), message: \`Could not load an ad right now. Try again later.\\n\\n[\${adResult.reason ?? 'unknown'}]\` });
      return;
    }
    setBoostAdsUsed(await addBoostAdUsed(boostUid));
    await setNextQuizBoostActive(true);
    showToast({ title: t('results.boostReady'), message: t('results.boostReadyMsg') });
  }`],
  ["    if (isBoostOfferQuiz && !nextQuizBoostActive && Math.random() < 0.07) {", "    if (false as boolean) { // ponytail: replaced by the persistent button (canOfferBoost); popup kept dormant"],
  ["      <TouchableOpacity\n        style={[styles.playAgainButton, isNightmare", `      {canOfferBoost && (
        <TouchableOpacity style={styles.boostAdButton} onPress={handleWatchBoostAd} activeOpacity={0.85}>
          <Text style={styles.boostAdText}>{t('results.boostBtn')}</Text>
          <Text style={styles.boostAdSub}>{t('results.boostBtnLeft', { left: MAX_BOOST_ADS_PER_DAY - boostAdsUsed, max: MAX_BOOST_ADS_PER_DAY })}</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        style={[styles.playAgainButton, isNightmare`],
  ["  playAgainText: { color: '#0a0a1a', fontWeight: 'bold', fontSize: 17 },", "  playAgainText: { color: '#0a0a1a', fontWeight: 'bold', fontSize: 17 },\n  boostAdButton: { width: '100%', alignItems: 'center', borderRadius: 14, borderWidth: 1.5, borderColor: '#9b59b6', backgroundColor: '#1a0a2e', paddingVertical: 12, marginBottom: 10 },\n  boostAdText: { color: '#d8a8ff', fontWeight: '800', fontSize: 14 },\n  boostAdSub: { color: '#8a6fb0', fontSize: 11, marginTop: 2 },"],
]);
