<?php
// Floating contact icons (WhatsApp, call, email) shown on every page of the website.

function floating_defaults(): array
{
    return [
        'show'     => true,
        'position' => 'right',
        'whatsapp' => [
            'enabled' => true,
            'number'  => '+91 95140 82675',
            'intro'   => 'Hello Akdelon Solutions, I would like to know more about your HR services.',
        ],
        'call'  => ['enabled' => true, 'number' => '+91 95140 82675'],
        'email' => ['enabled' => true, 'address' => 'akdelonsolutions@gmail.com'],
    ];
}

function floating_settings(): array
{
    $raw = get_settings(['floating_icons'])['floating_icons'];
    $cfg = $raw ? json_decode($raw, true) : null;
    $d   = floating_defaults();
    if (!is_array($cfg)) return $d;
    $out = $cfg + $d;
    foreach (['whatsapp', 'call', 'email'] as $k) {
        $out[$k] = (is_array($out[$k]) ? $out[$k] : []) + $d[$k];
    }
    return $out;
}
