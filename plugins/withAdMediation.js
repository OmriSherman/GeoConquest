// AdMob mediation adapters: lets other ad networks bid on our rewarded ad slots inside AdMob (higher eCPM, better fill).
// Pins are the newest adapters built against the Google Mobile Ads SDK that react-native-google-mobile-ads 15.8.x ships
// (Android 24.6.0, iOS 12.11.0). When upgrading that package, re-check each network's adapter changelog.
// Nothing here does anything until the network is added to a mediation group in the AdMob console.
// ponytail: Mintegral/Pangle skipped: they need extra Maven repos and these pins don't forward GDPR consent.
const { withAppBuildGradle, withPodfile } = require('@expo/config-plugins');

const ANDROID = [
  'com.google.ads.mediation:applovin:13.4.0.0',
  'com.google.ads.mediation:unity:4.16.2.0',
  'com.unity3d.ads:unity-ads:4.16.2',
  'com.google.ads.mediation:vungle:7.5.1.0', // Liftoff Monetize
  'com.google.ads.mediation:facebook:6.20.0.1', // Meta Audience Network
];

const IOS = [
  ['GoogleMobileAdsMediationAppLovin', '13.4.0.0'],
  ['GoogleMobileAdsMediationUnity', '4.16.1.0'],
  ['GoogleMobileAdsMediationVungle', '7.6.0.0'],
  ['GoogleMobileAdsMediationFacebook', '6.21.0.0'],
];

const MARK = '// @generated ad-mediation';

module.exports = function withAdMediation(config) {
  config = withAppBuildGradle(config, (c) => {
    if (!c.modResults.contents.includes(MARK)) {
      const lines = ANDROID.map((d) => `    implementation("${d}")`).join('\n');
      c.modResults.contents = c.modResults.contents.replace(/dependencies\s*\{/, (m) => `${m}\n    ${MARK}\n${lines}`);
    }
    return c;
  });
  return withPodfile(config, (c) => {
    if (!c.modResults.contents.includes('# @generated ad-mediation')) {
      const pods = IOS.map(([p, v]) => `  pod '${p}', '${v}'`).join('\n');
      c.modResults.contents = c.modResults.contents.replace(/(use_expo_modules!.*\n)/, `$1  # @generated ad-mediation\n${pods}\n`);
    }
    return c;
  });
};
