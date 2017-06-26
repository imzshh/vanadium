var path = require('path');
var webpack = require('webpack');

var version = require('./package.json').version;

var libRoot = path.join(__dirname, 'src/webtop/js');
var nodeRoot = path.join(__dirname, 'node_modules');

var __DEV__ = !JSON.parse(process.env.BUILD_RELEASE || 'false') && process.env.NODE_ENV != 'production';
var __MOCK_API__ = !!JSON.parse(process.env.MOCK_API || 'false');

console.log('NODE_ENV', process.env.NODE_ENV);
console.log('__DEV__: ', __DEV__);

var definePlugin = new webpack.DefinePlugin({
    'process.env': {
        NODE_ENV: JSON.stringify(process.env.NODE_ENV)
    },
    __DEV__: __DEV__,
    __MOCK_API__: __MOCK_API__
});

var entry;
if (__DEV__) {
    entry = [
        //'webpack-dev-server/client?http://localhost:8080',
        //'webpack/hot/only-dev-server',
        'babel-polyfill',
        'matchmedia-polyfill',
        'app.js'
    ];
} else {
    entry = [
        'babel-polyfill',
        'matchmedia-polyfill',
        'app.js'
    ];
}

var sourceMapFilename = '[file].map';

var devtool = 'source-map';

var externals = {};
if (__DEV__) {
    externals = {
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
    };
}

var plugins = [
    definePlugin
];
if (__DEV__) {
    //plugins.push(new webpack.HotModuleReplacementPlugin());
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


var jsxLoaders = [];
if (__DEV__) {
    //jsxLoaders = ['react-hot', 'babel'];
    jsxLoaders = ['babel'];
} else {
    jsxLoaders = ['babel'];
}


module.exports = {
    entry: entry,
    output: {
        library: 'vanadium-webtop',
        libraryTarget: 'umd',
        path: path.resolve('./build/webtop/lib/vanadium-' + version + '/js'),
        publicPath: '/build/webtop/lib/vanadium-' + version + '/js',
        filename: 'vanadium-webtop.js',
        sourceMapFilename: sourceMapFilename
    },
    devtool: devtool,
    externals: externals,
    resolve: {
        root: [libRoot, nodeRoot],
        extensions: ['', '.js', '.jsx'],
        alias: {
            "LoadingControl": libRoot + '/report/LoadingControl',
            "FontAwesome": libRoot + '/components/FontAwesome',
        }
    },
    resolveLoader: {
        root: nodeRoot
    },
    plugins: plugins,
    module: {
        loaders: [
            {
                test: /\.js$/,
                loaders: jsxLoaders,
                exclude: /node_modules/
            },
            {
                test: /\.jsx$/,
                loaders: jsxLoaders,
                exclude: /node_modules/
            }
        ]
    }
};
