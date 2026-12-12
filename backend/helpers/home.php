<?php
// Home page sections. Each section is saved as one JSON setting.

// Icons the admin can pick (drawn by frontend/src/components/SiteIcons.jsx)
const STAT_ICONS = ['team', 'building', 'handshake', 'award', 'clock', 'briefcase', 'wallet', 'clipboard', 'shield', 'cap', 'gear', 'network', 'factory', 'hardhat', 'truck', 'store', 'laptop', 'book', 'chart', 'search', 'tools', 'headset', 'eye', 'target', 'bulb', 'rocket', 'checklist', 'voice', 'file', 'userplus', 'folder', 'gavel', 'calculator', 'calendar', 'receipt', 'chat', 'presenter'];

function hero_defaults(): array
{
    return [
        'show'        => true,
        'badge'       => 'AMBITION · ACTION · ACCELERATION',
        'heading'     => "Building Strong Teams.\nSimplifying HR for\nSustainable Growth.",
        'description' => 'AKDELON SOLUTIONS is a professional HR consultancy focused on empowering businesses through effective talent management, strategic HR solutions, and workforce development - We take care of your people and HR processes so you can focus on growing your business.',
        'show_button' => true,
        'button_text' => 'Schedule a Consultation',
        'button_link' => '/#contact',
        'show_stats'  => true,
        'stats'       => [
            ['icon' => 'team',      'value' => '5+',   'label' => 'Core HR Verticals'],
            ['icon' => 'building',  'value' => '5+',   'label' => 'Key Industries'],
            ['icon' => 'handshake', 'value' => '100%', 'label' => 'Tailored Delivery'],
        ],
    ];
}

// Hero text + image path
function hero_settings(): array
{
    $s   = get_settings(['home_hero', 'home_hero_image']);
    $cfg = $s['home_hero'] ? json_decode($s['home_hero'], true) : null;
    return (is_array($cfg) ? $cfg + hero_defaults() : hero_defaults()) + ['image' => $s['home_hero_image']];
}

// ----- Service portfolio section -----

function services_defaults(): array
{
    return [
        'show'     => true,
        'eyebrow'  => 'SERVICE PORTFOLIO',
        'heading'  => 'Five Core HR Verticals',
        'subtitle' => 'End-to-End HR Solutions for a Stronger, Smarter, and More Productive Workforce',
        'items'    => [
            ['title' => 'Recruitment & Selection', 'description' => 'Finding the Right Talent for Every Role.',   'icon' => 'team',      'link' => '', 'image' => null],
            ['title' => 'Manpower Solutions',      'description' => 'Building a Reliable and Skilled Workforce.', 'icon' => 'briefcase', 'link' => '', 'image' => null],
            ['title' => 'HR Consulting',           'description' => 'Smart HR Strategy for Growing Businesses.',  'icon' => 'wallet',    'link' => '', 'image' => null],
            ['title' => 'Statutory Compliance',    'description' => 'Staying Compliant, Without the Stress.',     'icon' => 'shield',    'link' => '', 'image' => null],
            ['title' => 'Training & Development',  'description' => 'Developing Skills That Drive Performance.',  'icon' => 'cap',       'link' => '', 'image' => null],
        ],
    ];
}

function services_settings(): array
{
    $raw = get_settings(['home_services'])['home_services'];
    $cfg = $raw ? json_decode($raw, true) : null;
    return is_array($cfg) && isset($cfg['items']) ? $cfg + services_defaults() : services_defaults();
}

// ----- Section order -----

const HOME_SECTIONS = ['hero', 'services', 'advantage', 'engagement', 'contact']; // add new section keys here when a section is built

function home_order(): array
{
    $raw   = get_settings(['home_order'])['home_order'];
    $saved = $raw ? json_decode($raw, true) : [];
    $saved = is_array($saved) ? array_values(array_intersect($saved, HOME_SECTIONS)) : [];
    return array_values(array_unique(array_merge($saved, HOME_SECTIONS))); // new sections go to the end
}

// ----- The Akdelon advantage (why choose us + industries) -----

function advantage_defaults(): array
{
    $f = fn($icon, $title, $desc) => ['icon' => $icon, 'title' => $title, 'description' => $desc];
    $i = fn($icon, $title) => ['icon' => $icon, 'title' => $title, 'link' => '', 'image' => null];
    return [
        'show'            => true,
        'eyebrow'         => 'THE AKDELON ADVANTAGE',
        'heading'         => "Why Choose\nAKDELON SOLUTIONS?",
        'intro'           => 'We deliver comprehensive HR solutions that simplify workforce management, strengthen compliance and support business growth.',
        'features'        => [
            $f('network', 'End-to-End HR Solutions', 'Complete HR support from recruitment to employee development.'),
            $f('award', 'Quality Talent Acquisition', 'Connecting businesses with the right talent.'),
            $f('gear', 'Efficient HR Operations', 'Reliable payroll and workforce management.'),
            $f('shield', 'Compliance Excellence', 'Supporting statutory compliance and regulatory requirements.'),
            $f('handshake', 'Tailored HR Consulting', 'Practical solutions aligned with your business needs.'),
            $f('cap', 'Workforce Development', 'Training programs that build skills and performance.'),
        ],
        'ind_eyebrow'     => 'SECTOR EXPERTISE',
        'ind_heading'     => 'Industries We Serve',
        'ind_subtitle'    => 'Deep operational understanding of workforce dynamics across core industrial and commercial sectors.',
        'industries'      => [
            $i('factory', 'Manufacturing & Automobile'),
            $i('hardhat', 'Infrastructure & Construction'),
            $i('truck', 'Logistics & Warehouse'),
            $i('store', 'Retail & FMCG'),
            $i('briefcase', 'Textiles and Apparel'),
            $i('team', 'Hospitality & Tourism'),
            $i('laptop', 'IT & ITES'),
            $i('book', 'Education & EdTech'),
        ],
    ];
}

function advantage_settings(): array
{
    $raw = get_settings(['home_advantage'])['home_advantage'];
    $cfg = $raw ? json_decode($raw, true) : null;
    $out = is_array($cfg) && isset($cfg['industries']) ? $cfg + advantage_defaults() : advantage_defaults();
    $out['bg_image'] = get_settings(['home_advantage_image'])['home_advantage_image'] ?: null; // section background (path only)
    return $out;
}

// ----- Business engagement model (numbered steps) -----

function engagement_defaults(): array
{
    $s = fn($icon, $title, $desc) => ['icon' => $icon, 'title' => $title, 'description' => $desc];
    return [
        'show'     => true,
        'eyebrow'  => 'OUR BUSINESS ENGAGEMENT MODEL',
        'heading'  => "Understanding Businesses.\nEmpowering People. Enabling Growth.",
        'subtitle' => 'A structured and collaborative approach to understanding your business needs, delivering effective HR solutions, and building long-term partnerships.',
        'steps'    => [
            $s('briefcase', 'Understand the Business', 'Learn about your business objectives, workforce requirements, challenges, and expectations.'),
            $s('search', 'Analyse & Identify', 'Evaluate existing HR practices, spot workforce gaps, and determine the areas requiring support.'),
            $s('tools', 'Develop the Right Solutions', 'Design customised HR solutions, define the scope of services, and present a suitable action plan.'),
            $s('headset', 'Implement & Support', 'Execute the agreed HR solutions with professional support, effective coordination, and regular reporting.'),
            $s('chart', 'Review & Improve', 'Monitor outcomes, evaluate performance, gather feedback, and identify opportunities for continuous improvement.'),
        ],
    ];
}

function engagement_settings(): array
{
    $raw = get_settings(['home_engagement'])['home_engagement'];
    $cfg = $raw ? json_decode($raw, true) : null;
    return is_array($cfg) && isset($cfg['steps']) ? $cfg + engagement_defaults() : engagement_defaults();
}

// ----- Contact (enquiry form + contact details + map) -----

function contact_defaults(): array
{
    return [
        'show'          => true,
        'eyebrow'       => 'GET IN TOUCH',
        'heading'       => "We'd Love to Hear From You!",
        'subtitle'      => "AKDELON SOLUTIONS delivers simple, hassle-free HR solutions tailored to your unique business needs.\nWhether you have questions or need dedicated support, our team is ready to drive your business forward.",
        'form_heading'  => 'Transform Your Workforce with Trusted HR Expertise!',
        'form_text'     => 'Partner with us to find the right HR solutions for your business growth.',
        'services'      => ['Recruitment & Selection', 'Manpower Solutions', 'HR Consulting', 'Statutory Compliance', 'Training & Development'],
        'badge_title'   => 'Fast Response',
        'badge_text'    => 'Within 1 business day',
        'comment_hint'  => 'Share your hiring goals, team size, or HR requirements...',
        'info_heading'  => 'CONTACT',
        'address'       => '538/2A, Amirtha Enclave, Ulagapuram, Chennimalai, Erode - 638051.',
        'phone'         => '+91 95140 82675',
        'email'         => 'akdelonsolutions@gmail.com',
        'hours'         => "Mon to Sat : 9:30 AM to 5:30 PM\nSunday : Closed",
        'md_title'      => 'Managing Director',
        'md_name'       => 'DURGADEVI NARASIMMAN, MSW',
        'md_email'      => 'akdelonsolutions@gmail.com',
        'map_query'     => '538/2A, Amirtha Enclave, Ulagapuram, Chennimalai, Erode 638051',
    ];
}

function contact_settings(): array
{
    $raw = get_settings(['home_contact'])['home_contact'];
    $cfg = $raw ? json_decode($raw, true) : null;
    $out = is_array($cfg) && isset($cfg['services']) ? $cfg + contact_defaults() : contact_defaults();
    $out['image'] = get_settings(['home_contact_image'])['home_contact_image'] ?: null; // background picture (path only)
    return $out;
}
