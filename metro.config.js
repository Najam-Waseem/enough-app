const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
// Keep Metro from crawling native build output and docs (several GB under android/).
config.resolver.blockList = [/[\/]android[\/].*/, /[\/]docs[\/].*/];

module.exports = config;
