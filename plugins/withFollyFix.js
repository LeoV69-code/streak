/**
 * Plugin Expo pour corriger l'erreur folly/coro/Coroutine.h
 * Ajoute un post_install au Podfile pour désactiver FOLLY_HAS_COROUTINES
 */
const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

function addFollyFix(contents) {
  const follyFix = `
    # Fix folly/coro/Coroutine.h not found (React Native 0.74+)
    system("chmod -R u+w Pods/RCT-Folly 2>/dev/null || true")
    Dir.glob("Pods/RCT-Folly/folly/Portability.h").each do |file|
      text = File.read(file)
      new_contents = text.gsub('#define FOLLY_HAS_COROUTINES 1', '#define FOLLY_HAS_COROUTINES 0')
      File.open(file, "w") { |f| f.puts new_contents } if text != new_contents
    end
`;
  const anchor = /post_install do \|installer\|/;
  if (contents.includes('FOLLY_HAS_COROUTINES') || !anchor.test(contents)) {
    return contents;
  }
  return contents.replace(anchor, (match) => match + follyFix);
}

const withFollyFix = (config) => {
  return withDangerousMod(config, [
    'ios',
    async (config) => {
      const podfilePath = path.join(config.modRequest.platformProjectRoot, 'Podfile');
      let contents = await fs.promises.readFile(podfilePath, 'utf8');
      contents = addFollyFix(contents);
      await fs.promises.writeFile(podfilePath, contents);
      return config;
    },
  ]);
};

module.exports = withFollyFix;
