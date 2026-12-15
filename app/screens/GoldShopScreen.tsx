import React, { useEffect, useRef, useState } from 'react';
import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { useAlert } from '../context/AlertContext';
import { t } from '../lib/i18n';
import GoldDisplay from '../components/GoldDisplay';
import { useEvents } from '../lib/events';
import { STORE_BILLING_NAME, STORE_CONSOLE_NAME } from '../lib/storeLinks';
import { isMissingRpc } from '../lib/gameConfig';

const GOLD_IMAGES = {
  gold_t1: require('../../assets/gold_t1.png'),
  gold_t2: require('../../assets/gold_t2.png'),
  gold_t3: require('../../assets/gold_t3.png'),
};

// ─── IAP Configuration ────────────────────────────────────────────────────────

// ponytail: amounts shown here are display only; the server (iap_products table) decides what is granted.
// Ticket/maps product ids must exist in the stores; ones the store doesn't return are hidden.
type PackKind = 'gold' | 'tickets' | 'maps';

interface GoldPackage {
  id: string;
  productId: string;
  kind: PackKind;
  amount: number;
  price: string; // USD reference for dev builds only, never shown in production (store prices are localized)
  title: string;
  subtitle: string;
  popular?: boolean;
  bestValue?: boolean;
  noWait?: boolean;
}

const GOLD_PACKAGES: GoldPackage[] = [
  {
    id: 'gold_t1',
    productId: 'gold_t1',
    kind: 'gold',
    amount: 20_000,
    price: '$2.99',
    title: "Warlord's Stash",
    subtitle: 'Build up your gold reserves',
  },
  {
    id: 'gold_t2',
    productId: 'gold_t2',
    kind: 'gold',
    amount: 140_000,
    price: '$12.99',
    title: 'Forgotten Vault',
    subtitle: 'Expand your territory',
    popular: true,
  },
  {
    id: 'gold_t3',
    productId: 'gold_t3',
    kind: 'gold',
    amount: 500_000,
    price: '$29.99',
    title: 'Unclaimed Riches',
    subtitle: 'Premium collection for dedicated players',
    bestValue: true,
  },
  { id: 'tickets_t1', productId: 'tickets_t1', kind: 'tickets', amount: 15, price: '$1.99', title: '', subtitle: '' },
  { id: 'tickets_t2', productId: 'tickets_t2', kind: 'tickets', amount: 40, price: '$4.99', title: '', subtitle: '', popular: true },
  { id: 'tickets_t3', productId: 'tickets_t3', kind: 'tickets', amount: 150, price: '$14.99', title: '', subtitle: '', bestValue: true },
  { id: 'unlimited_maps', productId: 'unlimited_maps', kind: 'maps', amount: 0, price: '$24.99', title: '', subtitle: '', noWait: true },
];
const PRODUCT_IDS = GOLD_PACKAGES.map(p => p.productId);
const SECTIONS: { kind: PackKind; titleKey: string }[] = [
  { kind: 'gold', titleKey: 'store.sectionGold' },
  { kind: 'tickets', titleKey: 'store.sectionTickets' },
  { kind: 'maps', titleKey: 'store.sectionMaps' },
];

// ─── IAP Module (lazy loaded, fails gracefully in Expo Go) ────────────────────

let IAP: any = null;
let iapAvailable = false;

// react-native-iap v14 uses 'user-cancelled'; older versions used 'E_USER_CANCELLED'
const isCancelled = (c: any) => c === 'user-cancelled' || c === 'E_USER_CANCELLED';

async function initIAP(): Promise<boolean> {
  try {
    IAP = require('react-native-iap');
    await IAP.initConnection();
    iapAvailable = true;
    return true;
  } catch (err) {
    // console.log('[IAP] Not available (Expo Go or simulator):', err);
    iapAvailable = false;
    return false;
  }
}

async function getProducts() {
  if (!iapAvailable || !IAP) return [];
  try {
    const products = await IAP.fetchProducts({ skus: PRODUCT_IDS, type: 'in-app' });
    const inApp = (products || []).filter((p: any) => p?.type === 'in-app');

    // Log any SKUs the store did not return so review/sandbox issues are diagnosable.
    const returnedIds = new Set(inApp.map((p: any) => p.id ?? p.productId));
    const missing = PRODUCT_IDS.filter((id) => !returnedIds.has(id));
    if (missing.length) {
      console.warn(`[IAP] Store did not return products: ${missing.join(', ')}. Check App Store Connect configuration & Paid Apps Agreement.`);
    }
    return inApp;
  } catch (err) {
    console.warn('[IAP] Failed to fetch products:', err);
    return [];
  }
}

async function purchaseProduct(productId: string): Promise<boolean> {
  if (!iapAvailable || !IAP) return false;
  try {
    await IAP.requestPurchase({
      type: 'in-app',
      request: {
        apple: { sku: productId },
        google: { skus: [productId] },
      },
    });
    return true;
  } catch (err: any) {
    if (isCancelled(err?.code)) return false;
    console.error('[IAP] Purchase error:', err);
    throw err;
  }
}

function packImage(pkg: GoldPackage) {
  if (pkg.id === 'tickets_t1') return require('../../assets/avatars/tickets_t1_bag.png');
  if (pkg.id === 'tickets_t2') return require('../../assets/avatars/tickets_t2_horde.png');
  if (pkg.id === 'tickets_t3') return require('../../assets/avatars/tickets_t3_ocean.png');
  if (pkg.kind === 'maps') return require('../../assets/avatars/unlimited_maps.png');
  return GOLD_IMAGES[pkg.id as keyof typeof GOLD_IMAGES] || GOLD_IMAGES.gold_t1;
}
function packTitle(pkg: GoldPackage) {
  if (pkg.kind === 'tickets') return t('store.ticketsTitle', { n: pkg.amount });
  if (pkg.kind === 'maps') return t('store.unlimitedMapsTitle');
  return t(`goldShop.packTitle.${pkg.id}`, { defaultValue: pkg.title });
}
function packSubtitle(pkg: GoldPackage) {
  if (pkg.kind === 'tickets') return t('store.ticketsSub');
  if (pkg.kind === 'maps') return t('store.unlimitedMapsSub');
  return t(`goldShop.packSub.${pkg.id}`, { defaultValue: pkg.subtitle });
}
function packAmountText(pkg: GoldPackage, bonusPct: number) {
  if (pkg.kind === 'tickets') return t('store.ticketsAmount', { n: pkg.amount });
  if (pkg.kind === 'maps') return t('store.mapsAmount');
  return `${Math.round(pkg.amount * (1 + bonusPct / 100)).toLocaleString()} ${t('goldShop.gold')}${bonusPct > 0 ? `  (+${bonusPct}%)` : ''}`;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function GoldShopScreen({ onClose, focus }: { onClose?: () => void; focus?: PackKind } = {}) {
  const scrollRef = useRef<ScrollView>(null);
  const { addGold, addTickets, refreshProfile, refreshUnlockedItems, unlockedItems, profile } = useAuth();
  const navigation = useNavigation<any>();
  // Feature 10: a sale can also give bonus gold on real-money packs
  const events = useEvents();
  const bonusPct = Math.max(0, ...events.filter(e => e.kind === 'sale').map(e => e.bonus_gold_pct));
  const bonusRef = useRef(bonusPct);
  bonusRef.current = bonusPct;
  const { showAlert } = useAlert();
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const [storeProducts, setStoreProducts] = useState<any[]>([]);
  const [iapReady, setIapReady] = useState(false);
  // ponytail: local overlay avoids nested-Modal issue on iOS (GoldShop is inside a Modal)
  const [confirmPkg, setConfirmPkg] = useState<GoldPackage | null>(null);

  // Keep latest callbacks in refs so the listener (registered once) never goes stale.
  const showAlertRef = useRef(showAlert);
  const restoreRef = useRef<() => Promise<void>>(async () => {});
  // The server grants the amount (grant_iap_purchase); the old client-side grant is only the fallback for a missing migration.
  const deliverRef = useRef<(pkg: GoldPackage, purchase: any) => Promise<void>>(async () => {});
  deliverRef.current = async (pkg, purchase) => {
    const txId = String((Platform.OS === 'android' ? purchase.purchaseToken : null) ?? purchase.transactionId ?? purchase.id ?? '');
    if (!txId) throw new Error('Missing transaction id');
    const { error } = await supabase.rpc('grant_iap_purchase', {
      p_transaction_id: txId,
      p_store: Platform.OS === 'ios' ? 'ios' : 'android',
      p_product_id: pkg.productId,
    });
    if (!error) { await refreshProfile(); await refreshUnlockedItems(); return; }
    if (!isMissingRpc(error)) throw error;
    if (pkg.kind === 'gold') await addGold(Math.round(pkg.amount * (1 + bonusRef.current / 100)));
    else if (pkg.kind === 'tickets') await addTickets(pkg.amount);
    else throw error;
  };
  useEffect(() => { showAlertRef.current = showAlert; }, [showAlert]);

  useEffect(() => {
    let purchaseListener: any;
    let purchaseErrorListener: any;

    (async () => {
      const ready = await initIAP();
      setIapReady(ready);

      if (ready && IAP) {
        const products = await getProducts();
        setStoreProducts(products);

        // Delivers one purchase (live event or recovered). Server grant is idempotent per transaction id.
        const handle = async (purchase: any, silent = false) => {
          try {
            const pkg = GOLD_PACKAGES.find(p => p.productId === (purchase.productId ?? purchase.id));
            if (!pkg) return; // e.g. the mythic chest, handled by its own screen
            if (purchase.purchaseState === 'pending') { // slow payment method: do NOT grant yet, the final event comes later
              if (!silent) showAlertRef.current({ title: t('goldShop.purchaseFailedTitle'), message: t('goldShop.pendingDelivery') });
              return;
            }

            await deliverRef.current(pkg, purchase);
            // RevenueCat may already have finished it; a finish error after a successful grant is not a failure
            try { await IAP.finishTransaction({ purchase, isConsumable: pkg.kind !== 'maps' }); } catch (e) { console.warn('[IAP] finish failed', e); }
            if (silent) return;
            showAlertRef.current({
              title: t('goldShop.purchaseSuccessTitle'),
              icon: (
                <Image
                  source={packImage(pkg)}
                  style={{ width: 82, height: 82 }}
                  resizeMode="contain"
                />
              ),
              contentNode: (
                <View style={styles.purchaseSuccessBox}>
                  <Text style={styles.purchaseSuccessTitle}>{pkg.kind === 'gold' ? t('goldShop.goldAddedTitle', { amount: pkg.amount.toLocaleString() }) : pkg.kind === 'tickets' ? t('store.ticketsAdded', { n: pkg.amount }) : t('store.mapsUnlocked')}</Text>
                  {pkg.kind === 'gold' && <Text style={styles.purchaseSuccessText}>{t('goldShop.goldAddedSubtitle')}</Text>}
                </View>
              ),
            });
          } catch (purchaseUpdateError: any) {
            console.warn('[IAP] Failed to deliver purchase:', purchaseUpdateError);
            if (!silent) showAlertRef.current({ title: t('goldShop.purchaseFailedTitle'), message: t('goldShop.pendingDelivery') });
          } finally {
            setPurchasing(null);
          }
        };
        restoreRef.current = async () => {
          const owned = await IAP.getAvailablePurchases();
          for (const p of owned ?? []) await handle(p, true);
        };
        purchaseListener = IAP.purchaseUpdatedListener((p: any) => handle(p));

        purchaseErrorListener = IAP.purchaseErrorListener((err: any) => {
          if (!isCancelled(err?.code)) {
            showAlertRef.current({ title: t('goldShop.purchaseFailedTitle'), message: err?.message ?? t('goldShop.purchaseFailed') });
          }
          setPurchasing(null);
        });

        // Recover purchases that were paid but never delivered/acknowledged (app killed, offline). Google refunds after 3 days.
        restoreRef.current().catch(() => {});
      }
    })();

    return () => {
      purchaseListener?.remove?.();
      purchaseErrorListener?.remove?.();
      if (iapAvailable && IAP) {
        IAP.endConnection?.();
      }
    };
  }, []); // empty — listener is registered once, refs stay current

  function getStorePrice(productId: string): string | null {
    // react-native-iap v14 products expose `id`/`displayPrice`
    // (older versions used `productId`/`localizedPrice`).
    const product = storeProducts.find((p: any) => (p.id ?? p.productId) === productId);
    return product?.displayPrice ?? product?.localizedPrice ?? null;
  }

  async function handlePurchase(pkg: GoldPackage) {
    if (purchasing) return;

    if (!iapReady && !__DEV__) {
      showAlert({ title: t('goldShop.tempUnavailableTitle'), message: t('goldShop.tempUnavailableBody') });
      return;
    }
    if (!iapReady) {
      // IAP not available (dev build) — show setup info
      showAlert({
        title: t('goldShop.iapTitle'),
        message: t('goldShop.iapUnavailableBody', { store: STORE_CONSOLE_NAME, package: packTitle(pkg), gold: pkg.amount.toLocaleString(), price: pkg.price }),
        messageAlign: 'left',
      });
      return;
    }

    // If the store is ready but never returned this product, a purchase attempt
    // would fail silently/confusingly. Tell the user instead of a no-op.
    const storePrice = getStorePrice(pkg.productId);
    if (storeProducts.length > 0 && storePrice === null) {
      showAlert({
        title: t('goldShop.tempUnavailableTitle'),
        message: t('goldShop.tempUnavailableBody'),
      });
      return;
    }

    setConfirmPkg(pkg);
  }

  async function handleRestore() {
    try {
      await restoreRef.current();
      await refreshProfile();
      await refreshUnlockedItems();
      showAlert({ title: t('store.restored') });
    } catch (e: any) {
      showAlert({ title: t('goldShop.purchaseFailedTitle'), message: e?.message ?? t('goldShop.purchaseFailed') });
    }
  }

  function openRoute(route: string) {
    onClose?.();
    let nav = navigation;
    while (nav.getParent?.()) nav = nav.getParent();
    setTimeout(() => nav.navigate(route), 250);
  }

  async function handleConfirmBuy() {
    if (!confirmPkg) return;
    const pkg = confirmPkg;
    setConfirmPkg(null);
    setPurchasing(pkg.id);
    try {
      const started = await purchaseProduct(pkg.productId);
      if (!started) setPurchasing(null);
    } catch (err: any) {
      showAlert({ title: t('goldShop.purchaseFailedTitle'), message: err.message ?? t('goldShop.purchaseFailed') });
      setPurchasing(null);
    }
  }

  return (
    <View style={{ flex: 1 }}>
    <ScrollView ref={scrollRef} style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{t('store.title')}</Text>
          <Text style={styles.subtitle}>
            {iapReady ? t('goldShop.subtitle') : t('goldShop.previewMode')}
          </Text>
        </View>
        <GoldDisplay />
      </View>

      {SECTIONS.map((sec) => {
        const items = GOLD_PACKAGES.filter(p => p.kind === sec.kind && (!iapReady || storeProducts.length === 0 || p.kind === 'gold' || getStorePrice(p.productId) !== null));
        if (!items.length) return null;
        return (
          <View key={sec.kind} style={{ gap: 12 }} onLayout={(e) => { if (focus === sec.kind) scrollRef.current?.scrollTo({ y: Math.max(0, e.nativeEvent.layout.y - 8), animated: false }); }}>
            <Text style={styles.sectionHeader}>{t(sec.titleKey)}</Text>
            {GOLD_PACKAGES.filter(p => p.kind === sec.kind && (!iapReady || storeProducts.length === 0 || p.kind === 'gold' || getStorePrice(p.productId) !== null)).map((pkg) => {
              const owned = pkg.kind === 'maps' && (!!profile?.is_conquerer || unlockedItems.has('upgrade_infinite_maps'));
            const storePrice = getStorePrice(pkg.productId);
            const displayPrice = storePrice || '—'; // store's localized price only

            return (
              <TouchableOpacity
                key={pkg.id}
                style={[
                  styles.card,
                  pkg.popular && styles.cardPopular,
                  pkg.bestValue && styles.cardBestValue,
                  pkg.noWait && styles.cardNoWait,
                ]}
                onPress={() => handlePurchase(pkg)}
                disabled={purchasing === pkg.id || owned}
                activeOpacity={0.85}
              >
                {pkg.popular && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{t('goldShop.mostPopular')}</Text>
                  </View>
                )}
                {pkg.bestValue && (
                  <View style={[styles.badge, styles.badgeBestValue]}>
                    <Text style={styles.badgeText}>{t('goldShop.bestValue')}</Text>
                  </View>
                )}
                {pkg.noWait && (
                  <View style={[styles.badge, styles.badgeNoWait]}>
                    <Text style={[styles.badgeText, { color: '#fff' }]}>{t('store.noWaiting')}</Text>
                  </View>
                )}

                <View style={styles.cardContent}>
                  <View style={styles.illustrationContainer}>
                    <Image
                      source={packImage(pkg)}
                      style={styles.illustrationImg}
                      resizeMode="contain"
                    />
                  </View>

                  <View style={styles.cardInfo}>
                    <Text style={styles.cardTitle} numberOfLines={1}>{packTitle(pkg)}</Text>
                    <Text style={styles.cardSubtitle}>{packSubtitle(pkg)}</Text>
                    <Text style={styles.goldAmount}>{packAmountText(pkg, bonusPct)}</Text>
                  </View>

                  <View style={[
                    styles.priceButton,
                    pkg.bestValue && styles.priceButtonBestValue,
                    pkg.noWait && styles.priceButtonNoWait,
                  ]}>
                    <Text style={[
                      styles.priceText,
                      (pkg.bestValue || pkg.noWait) && styles.priceTextBestValue,
                    ]}>
                      {purchasing === pkg.id ? '...' : owned ? t('store.owned') : displayPrice}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}

          </View>
        );
      })}

      <Text style={styles.sectionHeader}>{t('store.sectionSpecial')}</Text>
      {[
        { key: 'mythic', img: require('../../assets/avatars/mythic_closed.png'), title: t('store.mythicTitle'), sub: t('store.mythicSub'), route: 'MythicChest' },
        { key: 'conqueror', img: require('../../assets/avatars/conqueror.png'), title: t('store.conquerorTitle'), sub: profile?.is_conquerer ? t('store.conquerorActive') : t('store.conquerorSub'), route: 'Premium' },
      ].map((c) => (
        <TouchableOpacity key={c.key} style={styles.card} activeOpacity={0.85} onPress={() => openRoute(c.route)}>
          <View style={styles.cardContent}>
            <View style={styles.illustrationContainer}>
              <Image source={c.img} style={{ width: 52, height: 72 }} resizeMode="contain" />
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.cardTitle} numberOfLines={1}>{c.title}</Text>
              <Text style={styles.cardSubtitle}>{c.sub}</Text>
            </View>
            <View style={styles.priceButton}><Text style={styles.priceText}>{t('store.view')}</Text></View>
          </View>
        </TouchableOpacity>
      ))}

      {iapReady && (
        <TouchableOpacity onPress={handleRestore} style={{ alignSelf: 'center', padding: 8 }}>
          <Text style={{ color: '#aaa', fontSize: 13, textDecorationLine: 'underline' }}>{t('store.restore')}</Text>
        </TouchableOpacity>
      )}

      <Text style={styles.disclaimer}>
        {iapReady
          ? t('goldShop.securePurchase', { store: STORE_BILLING_NAME })
          : t('goldShop.devModeWarning')}
      </Text>
    </ScrollView>

    {/* Confirmation overlay — avoids nested-Modal issue on iOS */}
    {confirmPkg && (
      <View style={styles.overlayBackdrop}>
        <View style={styles.overlayCard}>
          <Image
            source={packImage(confirmPkg)}
            style={{ width: 88, height: 88, marginBottom: 8 }}
            resizeMode="contain"
          />
          <Text style={styles.overlayTitle}>{t('goldShop.confirmTitle')}</Text>
          <View style={styles.purchaseSummary}>
            <Text style={styles.purchasePackageName}>{packTitle(confirmPkg)}</Text>
            <Text style={styles.purchasePackageSubtitle}>{packSubtitle(confirmPkg)}</Text>
            <View style={styles.purchaseDivider} />
            <View style={styles.purchaseSummaryRow}>
              <Text style={styles.purchaseSummaryLabel}>{t('goldShop.youReceive')}</Text>
              <Text style={styles.purchaseSummaryValue}>{packAmountText(confirmPkg, 0)}</Text>
            </View>
            <View style={styles.purchaseSummaryRow}>
              <Text style={styles.purchaseSummaryLabel}>{t('goldShop.price')}</Text>
              <Text style={styles.purchaseSummaryValue}>{getStorePrice(confirmPkg.productId) || '—'}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.overlayBuyBtn} onPress={handleConfirmBuy} activeOpacity={0.85}>
            <Text style={styles.overlayBuyText}>{t('goldShop.buy')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.overlayCancelBtn} onPress={() => setConfirmPkg(null)} activeOpacity={0.7}>
            <Text style={styles.overlayCancelText}>{t('goldShop.cancel')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a1a' },
  content: { padding: 20, paddingTop: 8, paddingBottom: 40, gap: 16 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
  subtitle: { color: '#aaa', fontSize: 13, marginTop: 4 },
  card: {
    backgroundColor: '#1a1a2e',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#2a2a4e',
    overflow: 'hidden',
  },
  cardPopular: { borderColor: '#FFD700', borderWidth: 2 },
  cardBestValue: { borderColor: '#FF6B35', borderWidth: 2 },
  cardNoWait: { borderColor: '#14B8A6', borderWidth: 2 },
  badgeNoWait: { backgroundColor: '#14B8A6' },
  priceButtonNoWait: { backgroundColor: '#14B8A6' },
  badge: {
    backgroundColor: '#FFD700',
    paddingVertical: 6,
    alignItems: 'center',
  },
  badgeBestValue: { backgroundColor: '#FF6B35' },
  badgeText: { color: '#0a0a1a', fontWeight: 'bold', fontSize: 12 },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'stretch',
    padding: 10,
    gap: 8,
  },
  illustrationContainer: {
    width: 72,
    borderRadius: 12,
    backgroundColor: '#0a0a1a',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 80,
    overflow: 'hidden',
  },
  illustrationEmoji: { fontSize: 22 },
  illustrationImg: { width: 72, height: 92 },
  cardInfo: { flex: 2, gap: 2, justifyContent: 'center' },
  cardTitle: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  cardSubtitle: { color: '#888', fontSize: 11 },
  goldAmount: { color: '#FFD700', fontSize: 13, fontWeight: 'bold', marginTop: 2 },
  priceButton: {
    flex: 1,
    backgroundColor: '#FFD700',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priceButtonBestValue: { backgroundColor: '#FF6B35' },
  priceText: { color: '#0a0a1a', fontWeight: 'bold', fontSize: 14 },
  priceTextBestValue: { color: '#fff' },
  purchaseSummary: {
    backgroundColor: '#15152a',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#2a2a4e',
    padding: 14,
    gap: 8,
  },
  purchasePackageName: { color: '#fff', fontSize: 17, fontWeight: '800', textAlign: 'center' },
  purchasePackageSubtitle: { color: '#888', fontSize: 12, textAlign: 'center' },
  purchaseDivider: { height: 1, backgroundColor: '#2a2a4e', marginVertical: 4 },
  purchaseSummaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 16 },
  purchaseSummaryLabel: { color: '#888', fontSize: 13, fontWeight: '600' },
  purchaseSummaryValue: { color: '#FFD700', fontSize: 14, fontWeight: '800' },
  purchaseSuccessBox: { alignItems: 'center', gap: 5 },
  purchaseSuccessTitle: { color: '#FFD700', fontSize: 18, fontWeight: '800', textAlign: 'center' },
  purchaseSuccessText: { color: '#aaa', fontSize: 13, textAlign: 'center' },
  sectionHeader: { color: '#fff', fontSize: 16, fontWeight: '800', marginTop: 8 },
  disclaimer: {
    color: '#555',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 8,
  },
  overlayBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    zIndex: 99,
  },
  overlayCard: {
    backgroundColor: '#0e0e1f',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FFD700',
    paddingHorizontal: 24,
    paddingVertical: 24,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#FFD700',
    shadowOpacity: 0.15,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 4 },
    elevation: 12,
    gap: 8,
  },
  overlayTitle: { color: '#FFD700', fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
  overlayBuyBtn: {
    backgroundColor: '#FFD700',
    borderRadius: 14,
    paddingVertical: 14,
    width: '100%',
    alignItems: 'center',
    marginTop: 4,
    shadowColor: '#FFD700',
    shadowOpacity: 0.55,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 8,
  },
  overlayBuyText: { color: '#0a0a1a', fontWeight: '700', fontSize: 15 },
  overlayCancelBtn: { paddingVertical: 12, alignItems: 'center', width: '100%' },
  overlayCancelText: { color: '#666', fontSize: 13, fontWeight: '500' },
});
