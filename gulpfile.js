var path = require("path");
var gulp = require("gulp");
var sass = require("gulp-sass");

var vanadiumVersion = require('./package.json').version;
// lib versions
var versions = {
    vanadium: vanadiumVersion
};

var nodeRoot = "./node_modules";
var sourceRoot = "./src";
var destinationRoot = "./build/webtop";


gulp.task("default", [
    "sass"
]);


gulp.task("sass", function () {
    return gulp.src(sourceRoot + '/webtop/scss/*.scss')
        .pipe(sass.sync().on('error', sass.logError))
        .pipe(gulp.dest(destinationRoot + '/lib/vanadium-' + versions.vanadium + '/css'));
});


gulp.task("sass:watch", ["sass"], function () {
    return gulp.watch(sourceRoot + '/webtop/scss/**/*.scss', ['sass']);
});


gulp.task("server", ["sass:watch"], function () {
    require('./dev-server');
});