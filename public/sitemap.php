<?php
declare(strict_types=1);
require __DIR__ . '/posts.php';

// Serves /sitemap.xml: the site's pages plus the published blog articles.

$posts = array_filter(posts() ?? [], fn($p) => !links_out($p));
$lines = [];
foreach (json_decode((string) file_get_contents(__DIR__ . '/pages/addresses.json'), true) as $path) {
    if ($path === '/blog' && !$posts) continue; // nothing to read there yet
    $lines[] = '<url><loc>' . SITE . $path . '</loc></url>';
}
foreach ($posts as $p) $lines[] = '<url><loc>' . SITE . '/blog/' . slug($p) . '</loc><lastmod>' . htmlspecialchars($p['updated_at']) . '</lastmod></url>';

header('Content-Type: application/xml; charset=utf-8');
echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n" . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n" . implode("\n", $lines) . "\n</urlset>\n";
