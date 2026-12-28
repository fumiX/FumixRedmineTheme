module.exports = function (grunt) {
  grunt.initConfig({
    src: 'src/',

    sass: {
      options: {
        implementation: require('sass'),
        sourceMap: false,
        outputStyle: 'compressed',
        functions: {
          'inline-svg($path, $selectors: null)': require('@liquid-js/sass-inline-svg')('./svg', {
            optimize: true,
            encodingFormat: 'uri'
          })
        }
      },

      theme: {
        files: {
          'stylesheets/application.css': '<%= src %>sass/application.scss'
        }
      },

      plugins: {
        files: [
          {
            expand: true,
            cwd: '<%= src %>sass/plugins/',
            src: '**/*.scss',
            dest: 'plugins/',
            ext: '.css',
            extDot: 'last'
          }
        ]
      }
    },

    postcss: {
      options: {
        processors: [
          require('autoprefixer')()
        ]
      },

      all: {
        src: [
          'stylesheets/*.css',
          'plugins/**/*.css'
        ]
      }
    },

    uglify: {
      theme: {
        src: [
          '<%= src %>javascripts/modules/*.js',
          '<%= src %>javascripts/theme.js'
        ],
        dest: 'javascripts/theme.js'
      }
    },

    watch: {
      css: {
        files: ['<%= src %>sass/**/*.scss'],
        tasks: ['css']
      },

      js: {
        files: ['<%= src %>javascripts/**/*.js'],
        tasks: ['js']
      }
    }
  })

  grunt.loadNpmTasks('grunt-sass')
  grunt.loadNpmTasks('grunt-postcss')
  grunt.loadNpmTasks('grunt-contrib-watch')
  grunt.loadNpmTasks('grunt-contrib-uglify')

  // dart-sass (compressed) emits the core import as @import"/application.css";
  // but Redmine's asset compiler (propshaft CssAssetUrls) only rewrites
  // url(...) references to the digested core path — the string form would
  // leave a broken /application.css request in the browser. Restore the
  // url() form after the sass/postcss run.
  grunt.registerTask('fix-core-import', function () {
    var file = 'stylesheets/application.css'
    var css = grunt.file.read(file)
    var fixed = css.replace(/@import\s*["']\/application\.css["'];/, '@import url(/application.css);')
    if (fixed !== css) {
      grunt.file.write(file, fixed)
      grunt.log.writeln('fix-core-import: restored url() form of the core @import')
    }
  })

  grunt.registerTask('css', ['sass', 'postcss', 'fix-core-import'])
  grunt.registerTask('js', ['uglify'])

  grunt.registerTask('default', ['css', 'js'])
}
