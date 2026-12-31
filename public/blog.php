<?php
declare(strict_types=1);
require __DIR__ . '/posts.php';

// Serves /blog and /blog/<article>: the built page, with the articles' own titles, descriptions and text.

$base = rtrim(dirname($_SERVER['SCRIPT_NAME']), '/') . '/';
$path = (string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$wanted = preg_match('#/blog/([^/]+)/?$#', $path, $m) ? rawurldecode($m[1]) : null;
$posts = posts();
$post = null;

if ($wanted !== null && $posts !== null) {
    $id = preg_match('/(\d+)$/', $wanted, $m) ? (int) $m[1] : 0;
    foreach ($posts as $p) if ($p['id'] === $id && !links_out($p)) $post = $p;
    if ($post && $wanted !== slug($post)) { header('Location: ' . $base . 'blog/' . slug($post), true, 301); exit; }
}
if ($posts === null) { http_response_code(503); header('Retry-After: 60'); }
elseif ($wanted !== null && !$post) http_response_code(404);

$e = fn(string $s): string => htmlspecialchars($s, ENT_QUOTES);
$html = (string) file_get_contents(__DIR__ . '/pages/' . (http_response_code() === 404 ? '404' : 'blog') . '.html');
$swap = function (string $part, string $new) use (&$html): void {
    $html = (string) preg_replace_callback("#<!-- $part:start -->.*?<!-- $part:end -->#s", fn() => $new, $html, 1);
};
$plain = fn(string $markdown): string => trim(html_entity_decode((string) preg_replace(['/!\[[^\]]*\]\([^)]*\)/', '/\[([^\]]*)\]\([^)]*\)/', '/^[#>\s*+-]+/m', '/(?<!\\\\)[*_`]+/', '/\\\\([[:punct:]])/'], ['', '$1', '', '', '$1'], $markdown), ENT_QUOTES | ENT_HTML5));

if ($post) {
    $url = SITE . '/blog/' . slug($post);
    $title = ($post['seo_title'] ?? '') ?: $post['title'];
    $about = ($post['seo_description'] ?? '') !== '' ? $post['seo_description'] : ($post['summary'] !== '' ? $post['summary'] : mb_substr((string) preg_replace('/\s+/', ' ', $plain($post['body'])), 0, 155));
    $image = ($post['cover'] ?? '') ?: (preg_match('/!\[[^\]]*\]\((https:\/\/[^)\s]+)/', $post['body'], $m) ? $m[1] : SITE . '/share.png');
    $robots = str_contains($html, 'content="noindex"') ? 'noindex' : 'index, follow, max-image-preview:large';
    $data = ['@context' => 'https://schema.org', '@type' => 'BlogPosting', 'headline' => $post['title'], 'description' => $about, 'image' => $image, 'url' => $url, 'mainEntityOfPage' => $url,
        'datePublished' => born($post), 'dateModified' => $post['updated_at'], 'author' => ['@type' => 'Person', '@id' => SITE . '/#suman', 'name' => 'Suman Sahu', 'url' => SITE . '/']];
    $swap('seo', implode("\n    ", [
        '<title>' . $e($title) . ' | Suman Sahu</title>',
        '<meta name="description" content="' . $e($about) . '" />',
        '<meta name="robots" content="' . $robots . '" />',
        '<link rel="canonical" href="' . $e($url) . '" />',
        '<meta property="og:type" content="article" />',
        '<meta property="og:site_name" content="Suman Sahu" />',
        '<meta property="og:title" content="' . $e($title) . '" />',
        '<meta property="og:description" content="' . $e($about) . '" />',
        '<meta property="og:url" content="' . $e($url) . '" />',
        '<meta property="og:image" content="' . $e($image) . '" />',
        '<meta property="article:published_time" content="' . $e(born($post)) . '" />',
        '<meta name="twitter:card" content="summary_large_image" />',
        '<script type="application/ld+json">' . json_encode($data, JSON_HEX_TAG | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . '</script>',
    ]));
    $text = implode('', array_map(fn($p) => '<p>' . nl2br($e($p)) . '</p>', preg_split('/\n\s*\n/', $plain($post['body'])) ?: []));
    $swap('text', '<noscript><main><h1>' . $e($post['title']) . '</h1>' . $text . '</main><nav><a href="' . $base . 'blog">Blog</a> <a href="' . $base . '">Suman Sahu</a></nav></noscript>');
} elseif ($wanted === null && $posts) {
    $list = implode('', array_map(fn($p) => '<li><a href="' . $e(links_out($p) ? $p['url'] : $base . 'blog/' . slug($p)) . '">' . $e($p['title']) . '</a> ' . $e($p['summary']) . '</li>', $posts));
    $html = (string) preg_replace_callback('#</main><nav>#', fn() => "<ul>$list</ul></main><nav>", $html, 1);
}
// The app starts with these, so the page does not wait for another request
if ($posts !== null) $html = str_replace('</head>', '<script type="application/json" id="blog-posts">' . json_encode($posts, JSON_HEX_TAG | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . "</script>\n  </head>", $html);

header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
echo $html;
