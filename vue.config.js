const path = require("path")
const CompressionPlugin = require("compression-webpack-plugin")
const Webpack = require("webpack")
function resolve(dir) {
  return path.join(__dirname, dir)
}

const isLocal = process.env.NODE_ENV !== "production"

module.exports = {
  lintOnSave: isLocal,
  publicPath: process.env.NODE_ENV === "production" ? "./" : "/",
  productionSourceMap: false,
  outputDir: "fxc_web_dist",
  assetsDir: "static",
  devServer: {
    proxy: {
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true,
        pathRewrite: {
          "/api": ""
        }
      }
    }
  },
  chainWebpack: (config) => {
    config.plugins.delete("prefetch") //关闭预先加载模块
    if(process.env.NODE_ENV === "production") {
      if(process.env.npm_config_report) {
        config
          .plugin("webpack-bundle-analyzer")
          .use(require("webpack-bundle-analyzer").BundleAnalyzerPlugin)
          .end()
      }
    }
    config.module.rules.delete("svg") //重点:删除默认配置中处理svg,
    config.module
      .rule("svg-sprite-loader")
      .test(/\.svg$/)
      .include.add(resolve("src/components/svg/icons")) // 表示目录中的文件需要进行 svg-sprite-loader
      .end()
      .use("svg-sprite-loader")
      .loader("svg-sprite-loader")
      .options({
        symbolId: "icon-[name]"
      })
    // 修改images loader 添加svg处理
    const imagesRule = config.module.rule("images")
    imagesRule.exclude.add(resolve("src/components/svg/icons"))
    config.module
      .rule("images")
      .test(/\.(png|jpe?g|gif|svg)(\?.*)?$/)

    config.resolve.alias
      .set("@$", resolve("src"))
      .set("assets", resolve("src/assets"))
      .set("components", resolve("src/components"))
      .set("static", resolve("src/static"))
      .set("view", resolve("src/views"))
      .set("utils", resolve("src/utils"))
      .set("http", resolve("src/api"))
      .set("http2", resolve("src/api/index2"))
      .set("api", resolve("src/api/api"))
  },
  configureWebpack: (config) => {
    if(process.env.NODE_ENV === "production") {
      // 为生产环境修改配置...
      config.mode = "production"
      return {
        plugins: [
          new CompressionPlugin({
            test: /\.js$|\.html$|\.css/, //匹配文件名
            threshold: 10240, //对超过10k的数据进行压缩
            deleteOriginalAssets: false //是否删除原文件
          }),
          new Webpack.optimize.ModuleConcatenationPlugin()
        ]
      }
    } else {
      config.devtool = "souce-map"
    }
  },
  pluginOptions: {
    "style-resources-loader": {
      preProcessor: "less",
      patterns: [
        path.resolve(__dirname, "./src/assets/less/comLess/theme.less")
      ]
    }
  }
}
