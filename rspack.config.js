const path = require('path');

module.exports = {
  mode: 'production',
  entry: {
    main: process.env.RSPACK_ENTRY || './bench/zod.ts',
  },
  output: {
    path: path.resolve(__dirname, 'dist/comparison/rspack'),
    filename: '[name].js',
  },
  module: {
    rules: [
      {
        test: /\.ts$/,
        loader: 'builtin:swc-loader',
        options: {
          jsc: {
            parser: {
              syntax: 'typescript',
            },
          },
        },
        type: 'javascript/auto',
      },
    ],
  },
  optimization: {
    minimize: true,
  },
};
