<?php
// Contract checks for the wrapper. These do not replace a real WordPress install.
define('ABSPATH', __DIR__);
$logged_in = false;
$singular = true;
$post_content = '[ncx_app_test]';
$styles = array();
$scripts = array();
function is_user_logged_in() { global $logged_in; return $logged_in; }
function is_singular() { global $singular; return $singular; }
function get_post() { global $post_content; return (object) array('post_content' => $post_content); }
function has_shortcode($content, $tag) { return strpos($content, '[' . $tag . ']') !== false; }
function plugin_dir_url($file) { return 'https://example.invalid/wp-content/plugins/ncx-app-hosting-test/'; }
function plugin_dir_path($file) { return dirname($file) . '/'; }
function wp_enqueue_style($name, $src, $deps, $version) { global $styles; $styles[$name] = array($src, $version); }
function wp_enqueue_script($name, $src, $deps, $version, $footer) { global $scripts; $scripts[$name] = array($src, $version, $footer); }
function add_action($name, $callback) {}
function add_shortcode($name, $callback) {}
function did_action($name) { return 0; }
function wp_style_is($name, $state) { return false; }
function check($condition, $message) { if (!$condition) { throw new Exception($message); } }
require dirname(__DIR__) . '/ncx-app-hosting-test.php';
check(strpos(ncx_at_shortcode(), 'data-ncx-app-test') === false, 'Guest receives no app mount');
check(count($scripts) === 0 && count($styles) === 0, 'Guest receives no enqueued assets');
$logged_in = true;
$post_content = 'Unrelated page';
ncx_at_detect_shortcode();
check(count($scripts) === 0, 'Unrelated page does not load assets');
$post_content = '[ncx_app_test]';
ncx_at_detect_shortcode();
check(count($scripts) === 1 && count($styles) === 1, 'Shortcode page loads assets');
$first = ncx_at_shortcode();
$second = ncx_at_shortcode();
check(strpos($first, 'data-ncx-app-test') !== false && strpos($second, 'data-ncx-app-test') !== false, 'Multiple mounts render');
check(strpos($first, 'data-ncx-full-width') === false, 'Normal shortcodes stay in the theme container');
check(strpos(ncx_at_shortcode(array('full_width' => 'true')), 'data-ncx-full-width') !== false, 'Full width is available per shortcode');
check(count($scripts) === 1 && count($styles) === 1, 'Assets deduplicated by handle');
check($scripts['ncx-at-app'][2] === true, 'Classic bundle loads in footer');
check(strpos($scripts['ncx-at-app'][1], substr(hash_file('sha256', dirname(__DIR__) . '/dist/app.js'), 0, 12)) !== false, 'JS cache key matches content');
echo "Wrapper checks passed\n";
