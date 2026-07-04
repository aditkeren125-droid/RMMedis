<?php

function nowDate() {
    return date('d/m/Y');
}

function nowTime() {
    return date('H:i');
}

function hashPassword($password) {
    return hash('sha256', $password);
}

function f($data, $key, $default = '') {
    if (!isset($data[$key]) || $data[$key] === null) return $default;
    return is_array($data[$key]) ? $data[$key] : $data[$key];
}

function jsonResponse($arr) {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($arr, JSON_UNESCAPED_UNICODE);
    exit;
}

function requireLogin() {
    if (!isset($_SESSION['user'])) {
        jsonResponse(['success' => false, 'message' => 'Sesi berakhir, silakan login kembali.']);
    }
}
