<?php
require 'db_config.php';
$id = intval($_POST['id'] ?? 0);
if(!$id){ http_response_code(400); echo 'Missing id'; exit; }
$stmt = $mysqli->prepare('DELETE FROM transactions WHERE id = ?');
$stmt->bind_param('i', $id);
if($stmt->execute()){ echo 'Transaction deleted.'; } else { http_response_code(500); echo 'Error: ' . $mysqli->error; }
?>
