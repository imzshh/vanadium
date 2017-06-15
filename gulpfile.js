var path = require("path");
var gulp = require("gulp");
var replace = require('gulp-replace');
var sass = require("gulp-sass");

var vanadiumVersion = require('./package.json').version;
// lib versions
var versions = {
    vanadium: vanadiumVersion,
    antd: require("antd/package.json").version,
    babelPolyfill: require("babel-polyfill/package.json").version,
    fontAwesome: require("font-awesome/package.json").version
};

var nodeRoot = "./node_modules";
var sourceRoot = "./src";
var destinationRoot = "./build/webtop";
var vendorsRoot = "./vendors";


gulp.task("default", [
    "sass",
    "images"
]);


gulp.task("sass", function () {
    return gulp.src(sourceRoot + '/webtop/scss/*.scss')
        .pipe(sass.sync().on('error', sass.logError))
        .pipe(gulp.dest(destinationRoot + '/lib/vanadium-' + versions.vanadium + '/css'));
});


gulp.task("images", function () {
    return gulp.src(sourceRoot + '/webtop/images/**/*.*')
        .pipe(gulp.dest(destinationRoot + '/lib/vanadium-' + versions.vanadium + '/images'));
});


gulp.task("sass:watch", ["sass"], function () {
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

gulp.task("vendors-font-awesome-css", function () {
    return gulp.src(nodeRoot + '/font-awesome/css/*.*')
        .pipe(gulp.dest(destinationRoot + '/lib/font-awesome-' + versions.fontAwesome + '/css'));
});

gulp.task("vendors-font-awesome-fonts", function () {
    return gulp.src(nodeRoot + '/font-awesome/fonts/*.*')
        .pipe(gulp.dest(destinationRoot + '/lib/font-awesome-' + versions.fontAwesome + '/fonts'));
});

gulp.task("vendors-font-awesome", ["vendors-font-awesome-css", "vendors-font-awesome-fonts"], function () {
});

gulp.task("vendors", ["vendors-antd", "vendors-babel-polyfill", "vendors-font-awesome"], function () {

});


gulp.task("server", ["html", "sass:watch", "images", "vendors"], function () {
    require('./dev-server');
});


gulp.task("pack", ["html", "sass", "images", "vendors"], function () {

});