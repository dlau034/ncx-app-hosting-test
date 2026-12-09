<?php
/**
 * Plugin Name: NCX App Hosting Test
 * Description: Authenticated, dummy-content React demonstration hosted entirely by WordPress. Shortcode: [ncx_app_test].
 * Version: 1.2.0
 * Requires at least: 6.0
 * Requires PHP: 7.4
 * License: GPL-2.0-or-later
 * Text Domain: ncx-app-hosting-test
 */

if (!defined('ABSPATH')) {
    exit;
}

define('NCX_AT_VERSION', '1.2.0');

function ncx_at_enqueue_assets() {
    if (!is_user_logged_in()) {
        return;
    }
    $base = plugin_dir_url(__FILE__) . 'dist/';
    $path = plugin_dir_path(__FILE__) . 'dist/';
    if (!is_readable($path . 'app.js') || !is_readable($path . 'app.css')) {
        return;
    }
    // Content hashes also invalidate caches when rolling back to an older version.
    wp_enqueue_style('ncx-at-app', $base . 'app.css', array(), NCX_AT_VERSION . '-' . substr(hash_file('sha256', $path . 'app.css'), 0, 12));
    wp_enqueue_script('ncx-at-app', $base . 'app.js', array(), NCX_AT_VERSION . '-' . substr(hash_file('sha256', $path . 'app.js'), 0, 12), true);
}

function ncx_at_detect_shortcode() {
    if (!is_singular() || !is_user_logged_in()) {
        return;
    }
    $post = get_post();
    if ($post && has_shortcode($post->post_content, 'ncx_app_test')) {
        ncx_at_enqueue_assets();
    }
}
add_action('wp_enqueue_scripts', 'ncx_at_detect_shortcode');

function ncx_at_shortcode($attributes = array()) {
    if (!is_user_logged_in()) {
        return '<p>Sign in to view this test application.</p>';
    }
    ncx_at_enqueue_assets();
    if (!is_readable(plugin_dir_path(__FILE__) . 'dist/app.js') || !is_readable(plugin_dir_path(__FILE__) . 'dist/app.css')) {
        return '<p>The test application assets are missing. Deploy the compiled branch.</p>';
    }
    // Fallback for shortcodes rendered by a template after wp_head has run.
    $styles = '';
    if (did_action('wp_head') && !wp_style_is('ncx-at-app', 'done')) {
        ob_start();
        wp_print_styles('ncx-at-app');
        $styles = ob_get_clean();
    }
    $full_width = isset($attributes['full_width']) && $attributes['full_width'] === 'true' ? ' data-ncx-full-width' : '';
    return $styles . '<div class="ncx-at-root" data-ncx-app-test' . $full_width . '><p>Loading application…</p><noscript>JavaScript is required for the interactive demo.</noscript></div>';
}
add_shortcode('ncx_app_test', 'ncx_at_shortcode');
