const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
    // The starting point for our javascript
    entry: './src/index.js',

    // where webpack puts the bundled files
    output: {
        path: path.resolve(__dirname, 'dist'),
        filename: 'bundle.js',
        clean: true
    },

    // how webpack processes different file types
    module: {
        rules: [
            {
                test: /\.js$/,
                exclude: /node_modules/,
                use: 'babel-loader'
            }
        ]
    },

    // plugins that extend webpack's functionality
    plugins: [
        new HtmlWebpackPlugin({
            template: './public/index.html'
        })
    ],

    // settings for the development server
    devServer: {
        static: './dist',
        port: 3000,
        open: true,
        historyApiFallback: true
    }
};
