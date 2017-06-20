System.transpiler='babel';
System.config({
    baseURL: '/node_modules',
    map: {
        antd: '/vendors/antd/antd-with-locales.min.js',
        'babel-polyfill': 'babel-polyfill/dist/polyfill.js',
        echarts: 'echarts/dist/echarts.js',
        history: 'history/umd/History.js',
        immutable: 'immutable/dist/immutable.js',
        react: 'react/dist/react-with-addons.js',
        'react-bootstrap': 'react-bootstrap/dist/react-bootstrap.js',
        'react-dom': 'react-dom/dist/react-dom.js',
        'react-redux': 'react-redux/dist/react-redux.js',
        'react-router': 'react-router/umd/ReactRouter.js',
        redux: 'redux/dist/redux.js',
        vanadium: '/build/webtop/lib/vanadium-0.1.2'
    },
    meta: {
        antd: {
            format: 'cjs',
        },
        'babel-polyfill': {
            format: 'cjs',
        },
    }
});

System.import('vanadium/js/vanadium-webtop.js');