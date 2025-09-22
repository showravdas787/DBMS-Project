<?php
require 'db_config.php';
$lost_id = intval($_POST['lost_id'] ?? 0);
$processed_by = trim($_POST['student_id'] ?? '');
$date_found = trim($_POST['date_found'] ?? '');
$location = trim($_POST['location'] ?? '');
$notes = trim($_POST['notes'] ?? '');

if(!$lost_id || !$processed_by || !$date_found || !$location){ http_response_code(400); echo 'Missing required fields.'; exit; }

// verify lost item exists and not returned
$chk = $mysqli->prepare('SELECT product, student_id FROM lost_items WHERE id = ? AND returned = 0 LIMIT 1');
$chk->bind_param('i', $lost_id);
$chk->execute();
$res = $chk->get_result();
if($res->num_rows === 0){ http_response_code(400); echo 'Lost item not found or already returned.'; exit; }
$row = $res->fetch_assoc();
$product = $row['product'];

// insert into found_items and mark lost_items returned
$stmt = $mysqli->prepare('INSERT INTO found_items (lost_id, processed_by, date_found, location, notes) VALUES (?, ?, ?, ?, ?)');
$stmt->bind_param('issss', $lost_id, $processed_by, $date_found, $location, $notes);
if($stmt->execute()){
  $mysqli->query('UPDATE lost_items SET returned = 1 WHERE id = ' . intval($lost_id));
  $t = $mysqli->prepare('INSERT INTO transactions (student_id, product, type, event_date, location, notes) VALUES (?, ?, "found", ?, ?, ?)');
  $t->bind_param('sssss', $processed_by, $product, $date_found, $location, $notes);
  $t->execute();
  echo 'Found item recorded and lost item marked returned.';
} else {
  http_response_code(500); echo 'Error: ' . $mysqli->error;
}
?>
