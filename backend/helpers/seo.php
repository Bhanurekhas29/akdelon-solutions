<?php
// SEO details per website page.

// All pages as [page_key => fields]; pages never saved yet come back empty
function seo_all(): array
{
    $pages = require __DIR__ . '/../config/seo_pages.php';
    $rows  = db()->query('SELECT * FROM seo_pages')->fetchAll(PDO::FETCH_UNIQUE);

    $out = [];
    foreach ($pages as $key => $label) {
        $r = $rows[$key] ?? [];
        $out[$key] = [
            'label'              => $label,
            'title'              => $r['title'] ?? '',
            'meta_description'   => $r['meta_description'] ?? '',
            'primary_keywords'   => $r['primary_keywords'] ?? '',
            'secondary_keywords' => $r['secondary_keywords'] ?? '',
            'canonical_url'      => $r['canonical_url'] ?? '',
            'robots'             => $r['robots'] ?? 'index,follow',
            'og_title'           => $r['og_title'] ?? '',
            'og_description'     => $r['og_description'] ?? '',
            'og_image'           => $r['og_image'] ?? null,
        ];
    }
    return $out;
}
