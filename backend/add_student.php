<?php
require 'db_config.php';
$name = trim($_POST['name'] ?? '');
$student_id = trim($_POST['student_id'] ?? '');
$batch = intval($_POST['batch'] ?? 0);

// validation
if(!$name || !$student_id || $batch < 50 || $batch > 66){
  http_response_code(400);
  echo 'Invalid input. Ensure name, student ID and batch (50-66) are provided.';
  exit;
}

// prepared insert
$stmt = $mysqli->prepare('INSERT INTO students (name, student_id, batch) VALUES (?, ?, ?)');
if(!$stmt){ echo 'Prepare failed'; exit; }
$stmt->bind_param('ssi', $name, $student_id, $batch);
if($stmt->execute()){
  echo 'Student added successfully.';
} else {
  if($mysqli->errno === 1062) echo 'Student ID already exists.'; else echo 'Error: ' . $mysqli->error;
}
?>
