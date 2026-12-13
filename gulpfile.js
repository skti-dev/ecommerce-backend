const { src, dest, series } = require("gulp");
const babel = require("gulp-babel");
const concat = require("gulp-concat");
const uglify = require("gulp-uglify");
const clean = require("gulp-clean");
const mkdirp = require("mkdirp");

// Tarefa para criar a pasta dist
function createDistFolder(done) {
  mkdirp.sync("dist");
  done();
}

// Tarefa para limpar o diretório de destino
function cleanDist() {
  return src("dist", { allowEmpty: true, read: false }).pipe(clean());
}

// Tarefa para transpilar e minificar os arquivos JavaScript
function build() {
  return src("src/**/*.js") // Caminho dos arquivos JavaScript de origem
    .pipe(babel()) // Transpilar para ES5
    .pipe(concat("bundle.js")) // Concatenar todos os arquivos em um único arquivo
    .pipe(uglify()) // Minificar o arquivo
    .pipe(dest("dist")); // Caminho de destino para o arquivo de saída
}

// Tarefa padrão para executar a tarefa de build
exports.default = series(cleanDist, createDistFolder, build);
