let mix = require('laravel-mix');

mix.js('src/app.js', 'dist/');

if (!mix.inProduction()) {
    mix.browserSync({
        proxy: 'power-capacity-calculator.test',
        files: ['index.html', 'src/**/*']
    });
}
