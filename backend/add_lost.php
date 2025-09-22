<?php
require 'db_config.php';
$student_id = trim($_POST['student_id'] ?? '');
$product = trim($_POST['product'] ?? '');
$date_lost = trim($_POST['date_lost'] ?? '');
$location = trim($_POST['location'] ?? '');
$notes = trim($_POST['notes'] ?? '');

// validation
if(!$student_id || !$product || !$date_lost || !$location){
  http_response_code(400);
  echo 'Missing required fields.'; exit;
}
// check student exists
$chk = $mysqli->prepare('SELECT id FROM students WHERE student_id = ? LIMIT 1');
$chk->bind_param('s', $student_id);
$chk->execute();
$chk->store_result();
if($chk->num_rows === 0){ http_response_code(400); echo 'Student not found.'; exit; }

$stmt = $mysqli->prepare('INSERT INTO lost_items (student_id, product, date_lost, location, notes) VALUES (?, ?, ?, ?, ?)');
$stmt->bind_param('sssss', $student_id, $product, $date_lost, $location, $notes);
if($stmt->execute()){
  $item_id = $stmt->insert_id;
  $t = $mysqli->prepare('INSERT INTO transactions (student_id, product, type, event_date, location, notes) VALUES (?, ?, "lost", ?, ?, ?)');
  $t->bind_param('sssss', $student_id, $product, $date_lost, $location, $notes);
  $t->execute();
  echo 'Lost item recorded.';
} else {
  http_response_code(500);
  echo 'Error: ' . $mysqli->error;
}
?>
