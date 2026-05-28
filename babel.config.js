const prodPlugins = []
if (process.env.NODE_ENV === "production") {
  prodPlugins.push("transform-remove-console")
}

module.exports = {
  presets: [
    "@vue/app"
  ],
  plugins: [
    // element官方教程
    [
      "component",
      {
        libraryName: "element-ui",
        styleLibraryName: "~src/theme"
      }
    ],
    "@babel/plugin-proposal-optional-chaining",
    "@babel/plugin-proposal-nullish-coalescing-operator",
    ...prodPlugins
  ]
}
