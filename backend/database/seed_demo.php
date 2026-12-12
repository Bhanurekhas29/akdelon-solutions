<?php
// OPTIONAL: adds fake enquiries so you can try the dashboard and the enquiries page.
// Run:  php backend/database/seed_demo.php
// It does nothing if the enquiries table already has data.
require_once __DIR__ . '/../helpers/db.php';

$pdo = db();
if ((int) $pdo->query('SELECT COUNT(*) FROM enquiries')->fetchColumn() > 0) {
    exit("Enquiries already exist. Nothing added.\n");
}

$names    = ['Aarav Sharma', 'Priya Nair', 'Rahul Verma', 'Sneha Iyer', 'Karthik Raj', 'Meera Pillai', 'Vikram Singh', 'Ananya Das', 'Rohan Mehta', 'Divya Menon', 'Arjun Reddy', 'Pooja Gupta'];
$subjects = ['Website redesign quote', 'Mobile app development', 'Support for my existing site', 'Partnership opportunity', 'SEO services', 'Pricing details', 'Request a demo', 'Career enquiry'];
$messages = [
    'Hello, we would like to know more about your services and the timeline for a new project.',
    'Could you please share a detailed quote? We are a small business and want to start next month.',
    'Our current website is slow and not mobile friendly. Can your team help us fix this?',
    'We are interested in a long term partnership. Please let us know a good time to talk.',
    'Please call me back to discuss the pricing plans. I have a few questions about maintenance.',
];

$ins = $pdo->prepare('INSERT INTO enquiries (name, email, phone, subject, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
mt_srand(7);
for ($i = 0; $i < 42; $i++) {
    $name = $names[array_rand($names)];
    $when = date('Y-m-d H:i:s', time() - mt_rand(0, 34 * 86400) - mt_rand(0, 80000));
    $ins->execute([
        $name,
        strtolower(str_replace(' ', '.', $name)) . mt_rand(1, 99) . '@example.com',
        '+91 9' . mt_rand(100000000, 999999999),
        $subjects[array_rand($subjects)],
        $messages[array_rand($messages)],
        mt_rand(0, 100) < 55 ? 'new' : 'read',
        $when,
    ]);
}
echo "Added 42 demo enquiries.\n";
