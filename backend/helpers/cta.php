<?php
// Call to Action banner shown above the footer. One banner for the whole website;
// "pages" says on which pages it appears.

const CTA_PAGES = ['home' => 'Home', 'about' => 'About Us', 'services' => 'Services'];

function cta_defaults(): array
{
    return [
        'icon'    => 'team',
        'heading' => 'Looking for the Right HR Support?',
        'text'    => 'Speak with our team to see how AKDELON SOLUTIONS elevates your people practices and supports your business goals.',
        'button'  => 'Contact Our Team',
        'link'    => '/#contact',
        'pages'   => ['home' => false, 'about' => true, 'services' => true],
    ];
}

function cta_settings(): array
{
    $raw = get_settings(['cta_banner'])['cta_banner'];
    $cfg = $raw ? json_decode($raw, true) : null;
    $out = is_array($cfg) ? $cfg + cta_defaults() : cta_defaults();
    $out['pages'] = (is_array($out['pages']) ? $out['pages'] : []) + cta_defaults()['pages'];
    return $out;
}
