//tells babel to take the javascript and convert it to a format that the browser can understand

module.exports = {
    presets: [
        '@babel/preset-env',
        ['@babel/preset-react', {development: false}]
    ]
};
