// Signs release builds with your own key when the ENOUGH_* properties exist in ~/.gradle/gradle.properties
// (the key and password never live in the project). Without them, release falls back to the debug key,
// as the Expo template does, so a fresh clone still builds.
const { withAppBuildGradle } = require('expo/config-plugins');

const RELEASE_CONFIG = `
        release {
            if (project.hasProperty('ENOUGH_STORE_FILE')) {
                storeFile file(ENOUGH_STORE_FILE)
                storePassword ENOUGH_STORE_PASSWORD
                keyAlias ENOUGH_KEY_ALIAS
                keyPassword ENOUGH_KEY_PASSWORD
            }
        }`;

function addSigning(src) {
  if (src.includes('ENOUGH_STORE_FILE')) return src;
  const withConfig = src.replace(/(signingConfigs \{\s*debug \{[^}]*\})/, `$1${RELEASE_CONFIG}`);
  // The second "signingConfig signingConfigs.debug" is the release build type's.
  let n = 0;
  const out = withConfig.replace(/signingConfig signingConfigs\.debug/g, (m) =>
    ++n === 2 ? "signingConfig project.hasProperty('ENOUGH_STORE_FILE') ? signingConfigs.release : signingConfigs.debug" : m,
  );
  if (out === src || n < 2) throw new Error('withReleaseSigning: build.gradle layout changed, signing not added');
  return out;
}

module.exports = (config) =>
  withAppBuildGradle(config, (c) => {
    c.modResults.contents = addSigning(c.modResults.contents);
    return c;
  });
module.exports.addSigning = addSigning;
