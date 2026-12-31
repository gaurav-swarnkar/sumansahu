<?php
declare(strict_types=1);

// Blog articles written in the workshop (Website > Blogs). Shared by blog.php and sitemap.php.

const SITE = 'https://sumansahu.in';
const SOURCE = 'https://workshop.sumansahu.in/api/v1/content?type=blog';
const FRESH = 60; // seconds before the articles are fetched again

/** Published articles, newest first. Null when the workshop can't be reached and nothing is saved. */
function posts(): ?array
{
    $file = sys_get_temp_dir() . '/suman-blog-' . md5(__DIR__) . '.json';
    $saved = is_file($file) ? json_decode((string) file_get_contents($file), true) : null;
    if (is_array($saved) && filemtime($file) > time() - FRESH) return $saved;

    $http = curl_init(SOURCE);
    curl_setopt_array($http, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 5, CURLOPT_CONNECTTIMEOUT => 3]);
    $answer = curl_exec($http);
    $ok = curl_getinfo($http, CURLINFO_RESPONSE_CODE) === 200;
    $items = $ok ? (json_decode((string) $answer, true)['items'] ?? null) : null;
    if (!is_array($items)) return is_array($saved) ? $saved : null;

    usort($items, fn($a, $b) => strcmp(born($b), born($a)) ?: $b['id'] <=> $a['id']);
    file_put_contents($file, json_encode($items), LOCK_EX);
    return $items;
}

function born(array $post): string { return (string) ($post['created_at'] ?? $post['updated_at']); }

/** Address of an article. The same rule is in src/lib/posts.ts. */
function slug(array $post): string
{
    $words = trim((string) preg_replace('/[^a-z0-9]+/', '-', strtolower($post['title'])), '-');
    return ltrim(rtrim(substr($words, 0, 60), '-') . '-' . $post['id'], '-');
}

/** Articles without a text of their own only link to another site. */
function links_out(array $post): bool { return trim($post['body']) === '' && $post['url'] !== ''; }
