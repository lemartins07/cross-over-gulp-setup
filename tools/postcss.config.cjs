module.exports = {
  plugins: [
    require('postcss-preset-env')({
      stage: 3,
      features: {
        'nesting-rules': true,
        'logical-properties-and-values': true
      },
      autoprefixer: { grid: true }
    })
  ]
};
