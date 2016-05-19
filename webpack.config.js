var path = require('path');
var webpack = require('webpack');

var version = require('./package.json').version;

var libRoot = path.join(__dirname, 'src/webtop/js');
var nodeRoot = path.join(__dirname, 'node_modules');

var __DEV__ = !JSON.parse(process.env.BUILD_RELEASE || 'false') && process.env.NODE_ENV != 'production';
var __MOCK_API__ = !!JSON.parse(process.env.MOCK_API || 'false');

var definePlugin = new webpack.DefinePlugin({
    __DEV__: __DEV__,
    __MOCK_API__: __MOCK_API__
});

var entry;
if (__DEV__) {
    entry = [
        'webpack-dev-server/client?http://localhost:8080',
        'webpack/hot/only-dev-server',
        'app.js'
    ];
} else {
    entry = [
        'app.js'
    ];
}

var plugins = [
    definePlugin
];
if (__DEV__) {
    plugins.push(new webpack.HotModuleReplacementPlugin());
} else {
    plugins.push(new webpack.optimize.UglifyJsPlugin({
        compress: {
            warnings: false
        },
        mangle: {
            except: []
        }
    }));
}


module.exports = {
    entry: entry,
    output: {
        library: 'vanadium-webtop',
        libraryTarget: 'umd',
        path: path.resolve('./build/webtop/lib/vanadium-' + version + '/js'),
        publicPath: '/build/webtop/lib/vanadium-' + version + '/js',
        filename: 'vanadium-webtop.js',
        sourceMapFilename: '[file].map'
    },
    devtool: 'source-map',
    externals: {
        antd: 'antd',
        'babel-polyfill': 'babel-polyfill',
        echarts: 'echarts',
        history: 'history',
        immutable: 'immutable',
        react: 'react',
        'react-bootstrap': 'react-bootstrap',
        'react-dom': 'react-dom',
        'react-redux': 'react-redux',
        'react-router': 'react-router',
        redux: 'redux',
    },
    resolve: {
        root: [libRoot, nodeRoot],
        extensions: ['', '.js', '.jsx']
    },
    resolveLoader: {
        root: nodeRoot
    },
    plugins: plugins,
    module: {
        loaders: [
            {
                test: /\.js$/,
                loaders: ['react-hot', 'babel'],
                exclude: /node_modules/
            },
            {
                test: /\.jsx$/,
                loaders: ['react-hot', 'babel'],
                exclude: /node_modules/
            }
        ]
    }
};
