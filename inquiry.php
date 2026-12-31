<?php
// ---------- CHANGE THESE TWO LINES ----------
$to   = 'snehalmhaske3006@gmail.com';  // where inquiries should arrive, e.g. your Gmail address
$from = '';  // a mailbox you created in Hostinger on your own domain, e.g. info@yourdomain.com
// --------------------------------------------

header('Content-Type: application/json; charset=utf-8');

function done(int $code, bool $ok, string $error = ''): void {
    http_response_code($code);
    echo json_encode(['ok' => $ok, 'error' => $error]);
    exit;
}

function field(string $key, int $max): string {
    $value = $_POST[$key] ?? '';
    return is_string($value) ? substr(trim($value), 0, $max) : '';
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') done(405, false, 'Method not allowed');
if ($to === '' || $from === '') done(500, false, 'Email addresses are not set in inquiry.php');

// Hidden field that only bots fill in
if (field('company_url', 200) !== '') done(200, true);

$name     = field('name', 200);
$phone    = field('phone', 20);
$email    = field('email', 120);
$business = field('business', 60);
$need     = field('need', 40);
$message  = field('message', 6000);

if ($name === '' || $business === '' || !preg_match('/^[0-9+()\s\-]{8,20}$/', $phone)) done(422, false, 'Please check the form');
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) done(422, false, 'Please check the email address');

$body = "New inquiry from the website\n\n"
      . "Name: $name\nPhone: $phone\nEmail: " . ($email ?: '-') . "\n"
      . "Business: $business\nNeeds: $need\n\nMessage:\n" . ($message ?: '-') . "\n";

$headers = [
    'From'         => "Snyovate Website <$from>",
    'Reply-To'     => $email ?: $from,
    'MIME-Version' => '1.0',
    'Content-Type' => 'text/plain; charset=utf-8',
];

$sent = mail($to, 'New website inquiry', $body, $headers, '-f' . $from);
$sent ? done(200, true) : done(500, false, 'Mail could not be sent');
