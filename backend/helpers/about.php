<?php
// About Us page sections. Each section is saved as one JSON setting.

const ABOUT_SECTIONS = ['hero', 'who', 'vision', 'values']; // add new section keys here when a section is built

function about_hero_defaults(): array
{
    return [
        'show'        => true,
        'eyebrow'     => 'ABOUT AKDELON SOLUTIONS',
        'heading'     => "A Trusted HR Partner\nin Every Stage of",
        'highlight'   => 'Business Growth',
        'description' => 'We take care of your people and HR processes so you can focus on growing your business.',
        'show_button' => true,
        'button_text' => 'Partner With Us',
        'button_link' => '/#contact',
    ];
}

// Hero text + image path
function about_hero_settings(): array
{
    $s   = get_settings(['about_hero', 'about_hero_image']);
    $cfg = $s['about_hero'] ? json_decode($s['about_hero'], true) : null;
    return (is_array($cfg) ? $cfg + about_hero_defaults() : about_hero_defaults()) + ['image' => $s['about_hero_image']];
}

// ----- Who we are -----

function about_who_defaults(): array
{
    return [
        'show'        => true,
        'eyebrow'     => 'WHO WE ARE',
        'heading'     => "Practical, Reliable and\nCustomised HR Consultancy",
        'text'        => "AKDELON SOLUTIONS is a professional HR consultancy dedicated to empowering businesses through effective talent management, strategic HR solutions, and workforce development.\n\nOur approach is centred on understanding each client's business objectives and delivering practical, reliable, and customised HR solutions. From identifying the right talent and enhancing workforce effectiveness to managing payroll and statutory compliance, we simplify complex HR processes and enable businesses to operate with confidence.\n\nWe believe in building long-term partnerships by delivering dependable HR support that helps organisations strengthen their workforce, improve operational efficiency, and achieve sustainable business growth.",
        'show_button' => true,
        'button_text' => 'Contact Us',
        'button_link' => '/#contact',
        'md_title'    => 'Managing Director',
        'md_name'     => 'DURGADEVI NARASIMMAN, MSW',
        'md_description' => 'Leading AKDELON SOLUTIONS with a people-first philosophy, combining business vision, strategic leadership, and disciplined execution to build stronger workforces and lasting business relationships.',
        'md_address'  => '5/337, Amirtha Enclave, Ulagapuram, Chennimalai, Erode - 638051',
        'md_phone'    => '+91 95140 82675',
        'md_email'    => 'akdelonsolutions@gmail.com',
    ];
}

function about_who_settings(): array
{
    $s   = get_settings(['about_who', 'about_who_image']);
    $cfg = $s['about_who'] ? json_decode($s['about_who'], true) : null;
    return (is_array($cfg) ? $cfg + about_who_defaults() : about_who_defaults()) + ['image' => $s['about_who_image']];
}

// ----- Section order -----

function about_order(): array
{
    $raw   = get_settings(['about_order'])['about_order'];
    $saved = $raw ? json_decode($raw, true) : [];
    $saved = is_array($saved) ? array_values(array_intersect($saved, ABOUT_SECTIONS)) : [];
    return array_values(array_unique(array_merge($saved, ABOUT_SECTIONS))); // new sections go to the end
}

// ----- Vision & Mission -----

function about_vision_defaults(): array
{
    return [
        'show'    => true,
        'eyebrow' => 'PURPOSE & DIRECTION',
        'heading' => 'Vision & Mission',
        'items'   => [
            ['icon' => 'eye',    'title' => 'Our Vision',  'text' => 'To become a trusted and recognised HR solutions partner, empowering businesses to achieve sustainable growth through people, strong relationships, and a commitment to excellence.'],
            ['icon' => 'target', 'title' => 'Our Mission', 'text' => 'To deliver valuable outcomes for businesses and individuals through people-centric approaches, professional excellence, and reliable solutions that strengthen organisations and foster long-term growth.'],
        ],
    ];
}

function about_vision_settings(): array
{
    $s   = get_settings(['about_vision', 'about_vision_image']);
    $cfg = $s['about_vision'] ? json_decode($s['about_vision'], true) : null;
    return (is_array($cfg) && isset($cfg['items']) ? $cfg + about_vision_defaults() : about_vision_defaults()) + ['image' => $s['about_vision_image']];
}

// ----- Professional values + call-to-action banner -----

function about_values_defaults(): array
{
    $v = fn($icon, $title, $text) => ['icon' => $icon, 'title' => $title, 'text' => $text];
    return [
        'show'        => true,
        'eyebrow'     => 'WHAT GUIDES US',
        'heading'     => 'Professional Values',
        'items'       => [
            $v('shield', 'Trust & Integrity', 'Building lasting relationships through honesty, transparency, and ethical business practices.'),
            $v('handshake', 'Commitment', 'Demonstrating dedication, responsibility, and consistency in everything we do.'),
            $v('team', 'People First', 'Valuing individuals, respecting relationships, and recognising the importance of people in every success.'),
            $v('bulb', 'Innovation', 'Embracing new ideas, creative thinking, and forward-looking approaches to create meaningful value.'),
            $v('chart', 'Growth', 'Encouraging continuous development, shared success, and sustainable progress for everyone.'),
        ],
        'show_cta'    => false,
        'cta_icon'    => 'team',
        'cta_title'   => 'Looking for the Right HR Support?',
        'cta_text'    => 'Speak with our team to see how AKDELON SOLUTIONS elevates your people practices and supports your business goals.',
        'cta_button'  => 'Contact Our Team',
        'cta_link'    => '/#contact',
    ];
}

function about_values_settings(): array
{
    $s   = get_settings(['about_values', 'about_values_image']);
    $cfg = $s['about_values'] ? json_decode($s['about_values'], true) : null;
    return (is_array($cfg) && isset($cfg['items']) ? $cfg + about_values_defaults() : about_values_defaults()) + ['image' => $s['about_values_image']];
}
