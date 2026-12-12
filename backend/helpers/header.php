<?php
// Website header: menu links and the call-to-action button.

function header_defaults(): array
{
    return [
        'items' => [
            ['label' => 'Home',       'link' => '/'],
            ['label' => 'About Us',   'link' => '/about-us'],
            ['label' => 'Services',   'link' => '/services'],
            ['label' => 'Contact Us', 'link' => '/#contact'], // scrolls to the contact section on Home
        ],
        'cta' => ['show' => true, 'label' => 'Schedule a Consultation', 'link' => '/#contact'],
    ];
}

function header_settings(): array
{
    $raw = get_settings(['header_config'])['header_config'];
    $cfg = $raw ? json_decode($raw, true) : null;
    return is_array($cfg) && isset($cfg['items'], $cfg['cta']) ? $cfg : header_defaults();
}
