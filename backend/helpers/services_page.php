<?php
// Services page sections. Each section is saved as one JSON setting.

const SERVICES_SECTIONS = ['hero', 'details']; // add new section keys here when a section is built

function svc_hero_defaults(): array
{
    return [
        'show'        => true,
        'eyebrow'     => 'OUR SERVICES',
        'heading'     => "End-to-End HR\nSolutions Tailored to",
        'highlight'   => 'Your Organisation',
        'description' => 'We operate at the intersection of business requirements and human resource management. From talent acquisition to employee development, HR administration, and regulatory requirements, AKDELON SOLUTIONS delivers professional support that helps organisations manage their HR functions with clarity and consistency.',
        'show_button' => true,
        'button_text' => 'Request a Proposal',
        'button_link' => '/#contact',
        'show_stats'  => true,
        'stats'       => [
            ['icon' => 'team',      'value' => '5+',   'label' => 'Core HR Verticals'],
            ['icon' => 'handshake', 'value' => '5+',   'label' => 'Key Industries'],
            ['icon' => 'shield',    'value' => '100%', 'label' => 'Compliance Focus'],
        ],
    ];
}

// Hero text + image path
function svc_hero_settings(): array
{
    $s   = get_settings(['services_hero', 'services_hero_image']);
    $cfg = $s['services_hero'] ? json_decode($s['services_hero'], true) : null;
    return (is_array($cfg) ? $cfg + svc_hero_defaults() : svc_hero_defaults()) + ['image' => $s['services_hero_image']];
}

// ----- Service details (one block per service, each with process steps) -----

function svc_details_defaults(): array
{
    $st = fn($icon, $title, $desc) => ['icon' => $icon, 'title' => $title, 'description' => $desc, 'image' => null];
    return [
        'show'     => true,
        'services' => [[
            'icon'        => 'team',
            'tag'         => 'Talent Solutions',
            'title'       => 'Recruitment & Selection',
            'description' => 'We provide end-to-end recruitment and selection services to help businesses identify, attract and hire the right talent. Our structured recruitment approach ensures that candidates meet the required qualifications, experience and organisational expectations.',
            'image'       => null,
            'steps_title' => 'Our Process',
            'steps'       => [
                $st('search', 'Requirement Analysis', 'Understand the role, skills, experience and organisational expectations to define a clear hiring brief.'),
                $st('network', 'Candidate Sourcing', 'Identify potential candidates through job portals, professional networks, referrals, databases and direct sourcing channels.'),
                $st('checklist', 'Profile Screening', 'Review and shortlist profiles that match the required qualifications, experience and role criteria.'),
                $st('voice', 'Interview & Skill Assessment', 'Conduct interviews and assessments to evaluate technical skills, competence and cultural fit.'),
                $st('shield', 'Background & Document Verification', 'Verify credentials, employment history and documents to ensure authenticity and compliance.'),
                $st('handshake', 'Final Selection & Offer', 'Coordinate the final selection, discuss terms and issue offers to the chosen candidates.'),
                $st('rocket', 'Joining & Deployment', 'Support onboarding formalities and a smooth deployment so new hires start with confidence.'),
            ],
        ], [
            'icon'        => 'briefcase',
            'tag'         => 'Workforce Solutions',
            'title'       => 'Manpower Solutions',
            'description' => 'We deliver flexible and reliable manpower solutions to help businesses meet their workforce requirements efficiently. From workforce planning to deployment, we support organisations in arranging suitable personnel for operational, technical, administrative and other business functions.',
            'image'       => null,
            'steps_title' => 'Our Process',
            'steps'       => [
                $st('team', 'Workforce Requirement Assessment', 'Understand the number of people, skills and roles needed for each operational, technical or administrative function.'),
                $st('clipboard', 'Manpower Planning', 'Develop a workforce plan based on the required headcount, deployment schedule, project duration and business requirements.'),
                $st('team', 'Workforce Identification & Mobilisation', 'Identify suitable personnel and mobilise them in line with the agreed plan and timelines.'),
                $st('checklist', 'Screening & Suitability Assessment', 'Screen candidates for skills, experience and suitability for the assigned work.'),
                $st('file', 'Documentation & Verification', 'Collect and verify the documents required for compliant and trouble-free deployment.'),
                $st('userplus', 'Manpower Deployment', 'Deploy the selected personnel to your site or department and make sure they start smoothly.'),
                $st('headset', 'Workforce Coordination & Support', 'Provide ongoing coordination, attendance follow-up, replacement support and workforce-related assistance to ensure smooth operations.'),
            ],
        ], [
            'icon'        => 'laptop',
            'tag'         => 'People & HR Solutions',
            'title'       => 'HR Consulting',
            'description' => 'We provide practical and customised HR consulting services to help businesses establish effective HR systems, improve people management and strengthen organisational practices. Our solutions support businesses in developing structured HR policies, processes and management practices aligned with their operational goals.',
            'image'       => null,
            'steps_title' => 'Our Process',
            'steps'       => [
                $st('search', 'HR Requirement Assessment', "Understand the organisation's structure, workforce and HR needs to define the scope of consulting support."),
                $st('gear', 'HR Process Evaluation', 'Review existing HR processes, practices and systems to identify gaps and areas for improvement.'),
                $st('shield', 'Policy & Procedure Development', 'Develop clear HR policies, procedures and guidelines aligned with business goals and regulations.'),
                $st('laptop', 'HR System Implementation', 'Implement HR systems, tools and workflows so processes run consistently and efficiently.'),
                $st('team', 'Performance & Employee Management', 'Set up performance and employee management practices that build accountability and engagement.'),
                $st('folder', 'HR Documentation & Reporting', 'Organise HR records, documentation and reporting so information is accurate and easy to access.'),
                $st('chart', 'Continuous HR Support & Improvement', 'Provide ongoing guidance, review and refinement to keep HR practices effective as the business grows.'),
            ],
        ], [
            'icon'        => 'gavel',
            'tag'         => 'Compliance Solutions',
            'title'       => 'Statutory Compliance',
            'description' => 'We assist businesses in managing their statutory and regulatory HR compliance requirements through systematic documentation, timely filings and compliance coordination. Our approach helps organisations maintain proper records, meet applicable statutory obligations and improve their compliance management practices.',
            'image'       => null,
            'steps_title' => 'Our Process',
            'steps'       => [
                $st('file', 'Compliance Requirement Assessment', 'Identify the statutory and regulatory requirements that apply to your organisation, workforce and locations.'),
                $st('gavel', 'Compliance Registration & Review', 'Assist with applicable statutory registrations and review existing registrations, records and compliance status.'),
                $st('folder', 'Employee Data & Documentation', 'Collect and organise employee data and documents needed to support accurate statutory compliance.'),
                $st('calculator', 'Statutory Calculation & Verification', 'Calculate statutory contributions and verify them against applicable rules and employee records.'),
                $st('calendar', 'Returns & Filing Management', 'Coordinate the preparation and filing of applicable statutory returns and periodic compliance reports within prescribed timelines.'),
                $st('receipt', 'Challan & Payment Coordination', 'Coordinate challan generation and statutory payments so dues are settled correctly and on time.'),
                $st('shield', 'Compliance Monitoring & Audit Support', 'Monitor ongoing compliance and support audits and inspections with organised records and documentation.'),
            ],
        ], [
            'icon'        => 'presenter',
            'tag'         => 'Learning Solutions',
            'title'       => 'Training & Development',
            'description' => 'We support organisations in improving employee knowledge, professional skills and workplace performance through structured training and development initiatives. Our training solutions are designed to address skill gaps, improve employee productivity and build a competent workforce.',
            'image'       => null,
            'steps_title' => 'Our Process',
            'steps'       => [
                $st('team', 'Training Needs Assessment', 'Identify skill gaps and learning needs across roles, teams and the wider organisation.'),
                $st('calendar', 'Training Programme Planning', 'Plan the training objectives, schedule, audience and format to match the identified needs.'),
                $st('book', 'Training Content Development', 'Prepare relevant, practical training material and content suited to your workforce.'),
                $st('presenter', 'Training Programme Delivery', 'Deliver the planned sessions through effective facilitation and practical learning activities.'),
                $st('checklist', 'Employee Participation & Engagement', 'Encourage active participation and engagement so employees get the most from each programme.'),
                $st('chat', 'Training Evaluation', 'Collect feedback and assess results to measure how effective the training has been.'),
                $st('chart', 'Continuous Learning & Development', 'Support ongoing learning and follow-up so skills keep growing beyond the programme.'),
            ],
        ]],
    ];
}

function svc_details_settings(): array
{
    $raw = get_settings(['services_details'])['services_details'];
    $cfg = $raw ? json_decode($raw, true) : null;
    return is_array($cfg) && isset($cfg['services']) ? $cfg + svc_details_defaults() : svc_details_defaults();
}

// ----- Section order -----

function svc_order(): array
{
    $raw   = get_settings(['services_order'])['services_order'];
    $saved = $raw ? json_decode($raw, true) : [];
    $saved = is_array($saved) ? array_values(array_intersect($saved, SERVICES_SECTIONS)) : [];
    return array_values(array_unique(array_merge($saved, SERVICES_SECTIONS))); // new sections go to the end
}
