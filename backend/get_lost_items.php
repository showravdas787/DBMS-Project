<?php
require 'db_config.php';
$res = $mysqli->query("SELECT id, student_id, product, date_lost FROM lost_items WHERE returned = 0 ORDER BY id DESC");
$out = [];
while($r = $res->fetch_assoc()) $out[] = $r;
header('Content-Type: application/json; charset=utf-8');
echo json_encode($out);
?>
