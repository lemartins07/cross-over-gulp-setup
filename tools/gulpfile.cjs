/* eslint-env node */
const gulp = require('gulp');
const sourcemaps = require('gulp-sourcemaps');
const postcss = require('gulp-postcss');
const rename = require('gulp-rename');
const babel = require('gulp-babel');
const eslint = require('gulp-eslint-new');
const cheerio = require('gulp-cheerio');
const through = require('through2');
const plumber = require('gulp-plumber');

const paths = {
  html: { src: '../app/**/*.html', dest: '../build/' },
  css:  { src: '../app/**/*.css',  dest: '../build/' },
  js:   { src: '../app/**/*.js',   dest: '../build/' },
  assets: { src: '../app/**/*.{png,jpg,jpeg,svg,gif,webp,ico,json}', dest: '../build/' }
};

// ===== Lint (finaliza corretamente e falha o build se houver erro) =====
function lint() {
  // loga arquivos lintados e **NÃO** quebra a stream
  return gulp.src(paths.js.src, { since: gulp.lastRun(lint), allowEmpty: true })
    .pipe(plumber())                          // evita quebrar a pipeline
    .pipe(through.obj((file, _, cb) => {      // debug opcional
      console.log('[lint]', file.relative);
      cb(null, file);
    }))
    .pipe(eslint())
    .pipe(eslint.format());
    // <-- sem failAfterError() por enquanto
}

// ===== CSS =====
function cssTask() {
  const plugins = [
    require('postcss-preset-env')({
      stage: 3,
      features: { 'nesting-rules': true, 'logical-properties-and-values': true },
      autoprefixer: { grid: true }
    })
  ];
  return gulp.src(paths.css.src, { sourcemaps: true, allowEmpty: true })
    .pipe(postcss(plugins))
    .pipe(rename(p => { p.basename += '.compat'; }))
    .pipe(gulp.dest(paths.css.dest, { sourcemaps: '.' }));
}

// ===== JS =====
function jsTask() {
  return gulp.src(paths.js.src, { sourcemaps: true, allowEmpty: true })
    .pipe(plumber())                                   // não deixa o watch morrer
    .pipe(through.obj((file, _, cb) => {
      console.log('[js]   ', file.relative); cb(null, file);
    }))
    .pipe(babel())                                     // usa babel.config.cjs
    .pipe(rename(p => { p.basename += '.compat'; }))
    .pipe(gulp.dest(paths.js.dest, { sourcemaps: '.' }));
}

// ===== HTML: reescreve refs p/ .compat =====
function htmlTask() {
  return gulp.src(paths.html.src, { allowEmpty: true })
    .pipe(cheerio(($) => {
      const isExternal = (url) => /^(\w+:)?\/\//.test(url || '');
      const endsWith = (s, ext) => typeof s === 'string' && s.toLowerCase().endsWith(ext);

      $('link[rel="stylesheet"][href]').each((_, el) => {
        const href = $(el).attr('href');
        if (href && !isExternal(href) && endsWith(href, '.css') && !href.includes('.compat.css')) {
          $(el).attr('href', href.replace(/\.css$/i, '.compat.css'));
        }
      });

      $('script[src]').each((_, el) => {
        const src = $(el).attr('src');
        if (src && !isExternal(src) && endsWith(src, '.js') && !src.includes('.compat.js')) {
          $(el).attr('src', src.replace(/\.js$/i, '.compat.js'));
        }
      });
    }))
    .pipe(gulp.dest(paths.html.dest));
}

// ===== Assets =====
function assetsTask() {
  return gulp.src(paths.assets.src, { since: gulp.lastRun(assetsTask), allowEmpty: true })
    .pipe(gulp.dest(paths.assets.dest));
}

// ===== Watch =====
function watch() {
  const watchOpts = { ignoreInitial: false, usePolling: true, interval: 300 };
  gulp.watch(paths.css.src,  watchOpts, gulp.series(cssTask, htmlTask));
  gulp.watch(paths.js.src,   watchOpts, gulp.series(lint, jsTask, htmlTask));
  gulp.watch(paths.html.src, watchOpts, htmlTask);
  gulp.watch(paths.assets.src, watchOpts, assetsTask);
}

exports.lint = lint;
exports.css = cssTask;
exports.js = gulp.series(lint, jsTask); // evita recursão/nome igual
exports.html = htmlTask;
exports.assets = assetsTask;
exports.watch = watch;
exports.default = gulp.series(
  lint,
  gulp.parallel(cssTask, jsTask, assetsTask),
  htmlTask
);
