module.exports = function (api) {
  const isWeb = process.env.EXPO_PLATFORM === 'web' || (api.caller && api.caller((caller) => caller?.platform === 'web'));
  return {
    presets: [
      [
        "babel-preset-expo",
        isWeb ? {} : { jsxImportSource: "nativewind" },
      ],
      ...(isWeb ? [] : ["nativewind/babel"]),
    ],
  };
};
