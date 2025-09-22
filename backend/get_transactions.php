<?php
require 'db_config.php';
$q = trim($_GET['q'] ?? '');
$type = trim($_GET['type'] ?? '');

$sql = "SELECT id, student_id, product, type, event_date, location, notes FROM transactions WHERE 1=1";
$params = [];
if($type){ $sql .= " AND type = ?"; $params[] = $type; }
if($q){
  $sql .= " AND (student_id LIKE ? OR product LIKE ? OR location LIKE ? OR notes LIKE ?)";
  $qparam = '%' . $q . '%';
  $params[] = $qparam; $params[] = $qparam; $params[] = $qparam; $params[] = $qparam;
}
$sql .= " ORDER BY id DESC LIMIT 100";

$stmt = $mysqli->prepare($sql);
if($params){
  $types = str_repeat('s', count($params));
  $stmt->bind_param($types, ...$params);
}
$stmt->execute();
$res = $stmt->get_result();
$out = [];
while($r = $res->fetch_assoc()) $out[] = $r;
header('Content-Type: application/json; charset=utf-8');
echo json_encode($out);
?>
