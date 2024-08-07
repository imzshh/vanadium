var path = require("path");
var gulp = require("gulp");
var replace = require('gulp-replace');
var sass = require('gulp-sass')(require('sass'));

var vanadiumVersion = require('./package.json').version;
// lib versions
var versions = {
    vanadium: vanadiumVersion,
    antd: require("antd/package.json").version,
    babelPolyfill: require("babel-polyfill/package.json").version,
    echarts: require("echarts/package.json").version,
    fontAwesome: require("font-awesome/package.json").version,
    history: require("history/package.json").version,
    immutable: require("immutable/package.json").version,
    moment: require("moment/package.json").version,
    react: require("react/package.json").version,
    reactDom: require("react-dom/package.json").version,
    reactRedux: require("react-redux/package.json").version,
    reactRouter: require("react-router/package.json").version,
    redux: require("redux/package.json").version,
    systemjs: require("systemjs/package.json").version,
    three: require("three/package.json").version,
};

var nodeRoot = "./node_modules";
var sourceRoot = "./src";
var destinationRoot = "./build/webtop";
var vendorsRoot = "./vendors";



gulp.task("sass", function () {
    return gulp.src(sourceRoot + '/webtop/scss/*.scss')
        .pipe(sass().on('error', sass.logError))
        .pipe(gulp.dest(destinationRoot + '/lib/vanadium-' + versions.vanadium + '/css'));
});


gulp.task("images", function () {
    return gulp.src(sourceRoot + '/webtop/images/**/*.*')
        .pipe(gulp.dest(destinationRoot + '/lib/vanadium-' + versions.vanadium + '/images'));
});


gulp.task("sass-watch", function () {
    return gulp.watch(sourceRoot + '/webtop/scss/**/*.scss', ['sass']);
});


gulp.task("html", function () {
    return gulp.src(sourceRoot + '/webtop/index.html')
        .pipe(replace('/vendors/antd/', './lib/antd-' + versions.antd + '/'))
        .pipe(replace('/build/webtop/lib/vanadium-' + versions.vanadium + '/', './lib/vanadium-' + versions.vanadium + '/'))
        .pipe(replace('/node_modules/font-awesome/', './lib/font-awesome-' + versions.fontAwesome + '/'))
        .pipe(replace('<script src="/node_modules/systemjs/dist/system.js"></script>', ''))
        .pipe(replace('/app/index.js', './lib/vanadium-' + versions.vanadium + '/js/vanadium-webtop.js'))
        .pipe(gulp.dest(destinationRoot));
});


gulp.task("vendors-antd", function () {
    return gulp.src(vendorsRoot + '/antd/*.*')
        .pipe(gulp.dest(destinationRoot + '/lib/antd-' + versions.antd));
});

gulp.task("vendors-babel-polyfill", function () {
    return gulp.src(nodeRoot + '/babel-polyfill/dist/*.*')
        .pipe(gulp.dest(destinationRoot + '/lib/babel-polyfill-' + versions.babelPolyfill));
});

gulp.task("vendors-echarts", function () {
    return gulp.src(nodeRoot + '/echarts/dist/*.*')
        .pipe(gulp.dest(destinationRoot + '/lib/echarts-' + versions.echarts));
});

gulp.task("vendors-font-awesome-css", function () {
    return gulp.src(nodeRoot + '/font-awesome/css/*.*')
        .pipe(gulp.dest(destinationRoot + '/lib/font-awesome-' + versions.fontAwesome + '/css'));
});

gulp.task("vendors-font-awesome-fonts", function () {
    return gulp.src(nodeRoot + '/font-awesome/fonts/*.*')
        .pipe(gulp.dest(destinationRoot + '/lib/font-awesome-' + versions.fontAwesome + '/fonts'));
});

gulp.task("vendors-font-awesome", gulp.parallel("vendors-font-awesome-css", "vendors-font-awesome-fonts"));

gulp.task("vendors-history", function () {
    return gulp.src(nodeRoot + '/history/umd/*.*')
        .pipe(gulp.dest(destinationRoot + '/lib/history-' + versions.history));
});

gulp.task("vendors-immutable", function () {
    return gulp.src(nodeRoot + '/immutable/dist/*.*')
        .pipe(gulp.dest(destinationRoot + '/lib/immutable-' + versions.immutable));
});

gulp.task("vendors-moment", function () {
    return gulp.src(nodeRoot + '/moment/min/*.*')
        .pipe(gulp.dest(destinationRoot + '/lib/moment-' + versions.moment));
});

gulp.task("vendors-react", function () {
    return gulp.src(nodeRoot + '/react/dist/*.*')
        .pipe(gulp.dest(destinationRoot + '/lib/react-' + versions.react));
});

gulp.task("vendors-react-dom", function () {
    return gulp.src(nodeRoot + '/react-dom/dist/*.*')
        .pipe(gulp.dest(destinationRoot + '/lib/react-dom-' + versions.reactDom));
});

gulp.task("vendors-react-redux", function () {
    return gulp.src(nodeRoot + '/react-redux/dist/*.*')
        .pipe(gulp.dest(destinationRoot + '/lib/react-redux-' + versions.reactRedux));
});

gulp.task("vendors-react-router", function () {
    return gulp.src(nodeRoot + '/react-router/umd/*.*')
        .pipe(gulp.dest(destinationRoot + '/lib/react-router-' + versions.reactRouter));
});

gulp.task("vendors-redux", function () {
    return gulp.src(nodeRoot + '/redux/dist/*.*')
        .pipe(gulp.dest(destinationRoot + '/lib/redux-' + versions.redux));
});

gulp.task("vendors-systemjs", function () {
    return gulp.src(nodeRoot + '/systemjs/dist/*.*')
        .pipe(gulp.dest(destinationRoot + '/lib/systemjs-' + versions.systemjs));
});

gulp.task("vendors-three", function () {
    return gulp.src(nodeRoot + '/three/build/*.*')
        .pipe(gulp.dest(destinationRoot + '/lib/three-' + versions.three));
});

gulp.task("vendors", gulp.parallel(
    "vendors-antd",
    "vendors-babel-polyfill",
    "vendors-echarts",
    "vendors-font-awesome",
    "vendors-history",
    "vendors-immutable",
    "vendors-moment",
    "vendors-react",
    "vendors-react-dom",
    "vendors-react-redux",
    "vendors-react-router",
    "vendors-redux",
    "vendors-systemjs",
    "vendors-three",
));


gulp.task("default", gulp.series(
    "sass",
    "images"
));

gulp.task("dev-server", function () {
    require('./dev-server');
});


gulp.task("server", gulp.series("html", "sass", "images", "vendors", "dev-server"));

gulp.task("pack", gulp.series("html", "sass", "images", "vendors"));