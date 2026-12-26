const { withEntitlementsPlist } = require('@expo/config-plugins');

// expo-notifications always asks for Apple's push entitlement, but we only schedule reminders on the device, and the
// App Store provisioning profile has no push capability, so the iOS build fails with it.
// Must be listed BEFORE expo-notifications in app.json (config mods run last to first).
// When server push is added: delete this plugin, enable Push Notifications for the app id and regenerate the profile.
module.exports = (config) => withEntitlementsPlist(config, (c) => {
  delete c.modResults['aps-environment'];
  return c;
});
