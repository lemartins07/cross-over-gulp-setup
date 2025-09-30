module.exports = {
  presets: [
    ["@babel/preset-env", {
      targets: {
        android: "5",
        ios: "12"
      },
      useBuiltIns: "usage",
      corejs: 3,
      bugfixes: true,
      modules: false
    }]
  ]
};
