System.config({
    warnings: true,
    transpiler: 'babel',
    baseURL: '/node_modules',
    map: {
        antd: '/vendors/antd/antd-with-locales.min.js',
        'babel-polyfill': 'babel-polyfill/dist/polyfill.js',
        echarts: 'echarts/dist/echarts.js',
        history: 'history/umd/History.js',
        immutable: 'immutable/dist/immutable.js',
        moment: 'moment/min/moment.min.js',
        react: 'react/dist/react-with-addons.min.js',
        'react-dom': 'react-dom/dist/react-dom.min.js',
        'react-redux': 'react-redux/dist/react-redux.js',
        'react-router': 'react-router/umd/ReactRouter.js',
        redux: 'redux/dist/redux.js',
        three: 'three/build/three.min.js',
        vanadium: '/build/webtop/lib/vanadium-0.8.0',
    },
    meta: {
        antd: {
            format: 'cjs',
            deps: [],
        },
        'babel-polyfill': {
            format: 'cjs',
            deps: [],
        },
    },
});

System.import('vanadium/js/vanadium-webtop.js');
