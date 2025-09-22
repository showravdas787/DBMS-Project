<?php
require 'db_config.php';
$res = $mysqli->query("SELECT name, student_id, batch FROM students ORDER BY id DESC");
$out = [];
while($r = $res->fetch_assoc()) $out[] = $r;
header('Content-Type: application/json; charset=utf-8');
echo json_encode($out);
?>
