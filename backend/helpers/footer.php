<?php
// Website footer: tagline, link columns, office details and bottom line.

function footer_defaults(): array
{
    return [
        'tagline'        => 'AMBITION | ACTION | ACCELERATION',
        'nav_title'      => 'Navigation',
        'services_title' => 'Core Services',
        'services'       => [
            ['label' => 'Recruitment & Selection', 'link' => ''],
            ['label' => 'Manpower Solutions',      'link' => ''],
            ['label' => 'HR Consulting',           'link' => ''],
            ['label' => 'Statutory Compliance',    'link' => ''],
            ['label' => 'Training & Development',  'link' => ''],
        ],
        'office_title'   => 'Office & Leadership',
        'leader'         => 'MD: DURGADEVI NARASIMMAN, MSW',
        'phone'          => '+91 95140 82675',
        'email'          => 'akdelonsolutions@gmail.com',
        'address'        => "5/337, Amirtha Enclave, Ulagapuram,\nChennimalai, Erode – 638051",
        'copyright'      => 'AKDELON SOLUTIONS. All rights reserved.',
        'bottom_tagline' => 'Building Stronger Teams. Growing Together.',
    ];
}

function footer_settings(): array
{
    $raw = get_settings(['footer_config'])['footer_config'];
    $cfg = $raw ? json_decode($raw, true) : null;
    return is_array($cfg) ? $cfg + footer_defaults() : footer_defaults();
}
