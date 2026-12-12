<?php
// Small helpers for list endpoints.

// Page number and page size from the URL: [page, per_page, offset]
function page_params(int $defaultPerPage = 10): array
{
    $page = max(1, (int) ($_GET['page'] ?? 1));
    $per  = min(100, max(1, (int) ($_GET['per_page'] ?? $defaultPerPage)));
    return [$page, $per, ($page - 1) * $per];
}

// Make text safe for a LIKE search
function like_term(string $text): string
{
    return '%' . addcslashes($text, '%_\\') . '%';
}

// Returns the date if it looks like YYYY-MM-DD, else null
function clean_date($value): ?string
{
    $value = (string) $value;
    return preg_match('/^\d{4}-\d{2}-\d{2}$/', $value) && strtotime($value) ? $value : null;
}

// Where clause for the enquiries list and export (search, status, dates)
function enquiry_filters(): array
{
    $where  = [];
    $params = [];

    $q = trim((string) ($_GET['q'] ?? ''));
    if ($q !== '') {
        $like    = like_term($q);
        $where[] = '(name LIKE ? OR email LIKE ? OR phone LIKE ? OR subject LIKE ? OR message LIKE ?)';
        array_push($params, $like, $like, $like, $like, $like);
    }

    $status = $_GET['status'] ?? '';
    if (in_array($status, ['new', 'read'], true)) {
        $where[]  = 'status = ?';
        $params[] = $status;
    }

    if ($from = clean_date($_GET['from'] ?? '')) {
        $where[]  = 'created_at >= ?';
        $params[] = "$from 00:00:00";
    }
    if ($to = clean_date($_GET['to'] ?? '')) {
        $where[]  = 'created_at <= ?';
        $params[] = "$to 23:59:59";
    }

    return [$where ? 'WHERE ' . implode(' AND ', $where) : '', $params];
}
