<?php
// Every admin menu and the actions it supports.
// The user form (page access) and the permission checks use this list.
// Keep the keys the same as frontend/src/admin/config/menu.js
return [
    'dashboard' => ['view'],
    'enquiries' => ['view', 'edit', 'delete'],
    'users'     => ['view', 'add', 'edit'], // Super Admin only (see super_only.php)
    'header'    => ['view', 'edit'],
    'footer'    => ['view', 'edit'],
    'home'      => ['view', 'edit'],
    'about'     => ['view', 'edit'],
    'services'  => ['view', 'edit'],
    'cta'       => ['view', 'edit'],
    'floating'  => ['view', 'edit'],
    'brand'     => ['view', 'edit'],
    'seo'       => ['view', 'edit'],
    'email'     => ['view', 'edit'],
];
