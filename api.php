<?php

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}


$servername = "localhost";
$username = "root";
$password = "";
$dbname = "gpu_galaxy";


$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    http_response_code(500);
    die(json_encode(['error' => 'Greška pri konekciji na bazu: ' . $conn->connect_error]));
}

$conn->set_charset("utf8mb4");

function sendError($message, $code = 400) {
    http_response_code($code);
    die(json_encode(['error' => $message]));
}


function sendSuccess($data = []) {
    echo json_encode(['success' => true, ...$data]);
}


$action = $_GET['action'] ?? $_POST['action'] ?? null;


switch ($action) {
    
    case 'login':
        handleLogin();
        break;
    
    case 'register':
        handleRegister();
        break;
    
    case 'logout':
        handleLogout();
        break;
    

    case 'getProducts':
        getProducts();
        break;
    
    case 'getProduct':
        getProduct();
        break;
    
    case 'addProduct':
        addProduct();
        break;
    
    case 'updateProduct':
        updateProduct();
        break;
    
    case 'deleteProduct':
        deleteProduct();
        break;
    

    case 'getUsers':
        getUsers();
        break;
    
    case 'getUserProfile':
        getUserProfile();
        break;
    
    case 'updateProfile':
        updateProfile();
        break;
    
    case 'deleteUser':
        deleteUser();
        break;
    
   
    case 'getOrders':
        getOrders();
        break;
    
    case 'createOrder':
        createOrder();
        break;
    
    case 'updateOrderStatus':
        updateOrderStatus();
        break;
    
    case 'deleteOrder':
        deleteOrder();
        break;

    
    case 'getCart':
        getCart();
        break;
    
    case 'addToCart':
        addToCart();
        break;
    
    case 'removeFromCart':
        removeFromCart();
        break;
    
    case 'updateCartItem':
        updateCartItem();
        break;
    
    case 'clearCart':
        clearCart();
        break;
    
    default:
        http_response_code(404);
        die(json_encode(['error' => 'Akcija nije pronađena']));
}



function handleLogin() {
    global $conn;
    
    $data = json_decode(file_get_contents("php://input"), true);
    
    if (!isset($data['email']) || !isset($data['password'])) {
        sendError('Email i lozinka su obavezni', 400);
    }
    
    $email = $conn->real_escape_string($data['email']);
    $password = $data['password'];
    
    $sql = "SELECT * FROM users WHERE email = '$email'";
    $result = $conn->query($sql);
    
    if ($result->num_rows === 0) {

        sendError('Korisnik sa tim emailom ne postoji', 404);
    }
    
    $user = $result->fetch_assoc();
    
 
    if ($user['password'] !== $password && !password_verify($password, $user['password'])) {

        sendError('Pogrešna lozinka', 401);
    }
    
    // Kreiraj token
    $token = bin2hex(random_bytes(32));

    echo json_encode([
        'success' => true,
        'token' => $token,
        'user' => [
            'id' => $user['id'],
            'name' => $user['name'],
            'email' => $user['email'],
            'isAdmin' => (bool)$user['isAdmin']
        ]
    ]);
}

function handleRegister() {
    global $conn;
    
    $data = json_decode(file_get_contents("php://input"), true);
    
    if (!isset($data['email']) || !isset($data['password']) || !isset($data['name'])) {
        sendError('Svi polja su obavezna', 400);
    }
    
    $name = $conn->real_escape_string($data['name']);
    $email = $conn->real_escape_string($data['email']);
    $password = $data['password'];
    
    
    $checkSql = "SELECT id FROM users WHERE email = '$email'";
    if ($conn->query($checkSql)->num_rows > 0) {
        sendError('Korisnik sa tim emailom već postoji', 409);
    }
    
    
    $hashedPassword = password_hash($password, PASSWORD_BCRYPT);
    
    $createdAt = date('Y-m-d H:i:s');
    $sql = "INSERT INTO users (name, email, password, createdAt, updatedAt, isAdmin) 
            VALUES ('$name', '$email', '$hashedPassword', '$createdAt', '$createdAt', 0)";
    
    if (!$conn->query($sql)) {
        sendError('Greška pri registraciji: ' . $conn->error, 500);
    }
    
    $userId = $conn->insert_id;
    $token = bin2hex(random_bytes(32));

    echo json_encode([
        'success' => true,
        'token' => $token,
        'user' => [
            'id' => $userId,
            'name' => $name,
            'email' => $email,
            'isAdmin' => false
        ]
    ]);
}

function handleLogout() {

    sendSuccess();
}

//PROIZVODI

function getProducts() {
    global $conn;
    
    $sql = "SELECT * FROM products ORDER BY id DESC";
    $result = $conn->query($sql);
    
    if (!$result) {
        sendError('Greška pri dohvaćanju proizvoda: ' . $conn->error, 500);
    }
    
    $products = [];
    while ($row = $result->fetch_assoc()) {
        $products[] = $row;
    }
    
    echo json_encode($products);
}

function getProduct() {
    global $conn;
    
    $id = intval($_GET['id'] ?? 0);
    
    if ($id <= 0) {
        sendError('Nevaljani ID proizvoda', 400);
    }
    
    $sql = "SELECT * FROM products WHERE id = $id";
    $result = $conn->query($sql);
    
    if ($result->num_rows === 0) {
        sendError('Proizvod nije pronađen', 404);
    }
    
    echo json_encode($result->fetch_assoc());
}

function addProduct() {
    global $conn;
    
    if (!AUTH::isAdmin()) {
        sendError('Nemate dozvolu za dodavanje proizvoda', 403);
    }
    
    $data = json_decode(file_get_contents("php://input"), true);
    
    $name = $conn->real_escape_string($data['name'] ?? '');
    $brand = $conn->real_escape_string($data['brand'] ?? '');
    $vram = intval($data['vram'] ?? 0);
    $memory_type = $conn->real_escape_string($data['memory_type'] ?? '');
    $clock_speed = intval($data['clock_speed'] ?? 0);
    $cuda_cores = intval($data['cuda_cores'] ?? 0);
    $power_consumption = intval($data['power_consumption'] ?? 0);
    $price = floatval($data['price'] ?? 0);
    $stock = intval($data['stock'] ?? 0);
    $image_url = $conn->real_escape_string($data['image_url'] ?? '');
    $description = $conn->real_escape_string($data['description'] ?? '');
    
    $createdAt = date('Y-m-d H:i:s');
    
    $sql = "INSERT INTO products (name, brand, vram, memory_type, clock_speed, cuda_cores, power_consumption, price, stock, image_url, description, createdAt, updatedAt) 
            VALUES ('$name', '$brand', $vram, '$memory_type', $clock_speed, $cuda_cores, $power_consumption, $price, $stock, '$image_url', '$description', '$createdAt', '$createdAt')";
    
    if (!$conn->query($sql)) {
        sendError('Greška pri dodavanju proizvoda: ' . $conn->error, 500);
    }
    

    
    echo json_encode(['success' => true, 'id' => $conn->insert_id]);
}

function updateProduct() {
    global $conn;
    
    if (!AUTH::isAdmin()) {
        sendError('Nemate dozvolu za ažuriranje proizvoda', 403);
    }
    
    $data = json_decode(file_get_contents("php://input"), true);
    $id = intval($data['id'] ?? $_POST['id'] ?? 0);
    
    if ($id <= 0) {
        sendError('Nevaljani ID proizvoda', 400);
    }
    
    $updates = [];
    if (isset($data['name'])) {
        $updates[] = "name = '" . $conn->real_escape_string($data['name']) . "'";
    }
    if (isset($data['price'])) {
        $updates[] = "price = " . floatval($data['price']);
    }
    if (isset($data['stock'])) {
        $updates[] = "stock = " . intval($data['stock']);
    }
    if (isset($data['brand'])) {
        $updates[] = "brand = '" . $conn->real_escape_string($data['brand']) . "'";
    }
    if (isset($data['description'])) {
        $updates[] = "description = '" . $conn->real_escape_string($data['description']) . "'";
    }
    if (isset($data['vram'])) {
        $updates[] = "vram = " . intval($data['vram']);
    }
    if (isset($data['memory_type'])) {
        $updates[] = "memory_type = '" . $conn->real_escape_string($data['memory_type']) . "'";
    }
    if (isset($data['clock_speed'])) {
        $updates[] = "clock_speed = " . floatval($data['clock_speed']);
    }
    if (isset($data['cuda_cores'])) {
        $updates[] = "cuda_cores = " . intval($data['cuda_cores']);
    }
    if (isset($data['power_consumption'])) {
        $updates[] = "power_consumption = " . floatval($data['power_consumption']);
    }
    if (isset($data['image_url'])) {
        $updates[] = "image_url = '" . $conn->real_escape_string($data['image_url']) . "'";
    }
    
    if (empty($updates)) {
        sendError('Nema polja za ažuriranje', 400);
    }
    
    $updates[] = "updatedAt = '" . date('Y-m-d H:i:s') . "'";
    
    $sql = "UPDATE products SET " . implode(", ", $updates) . " WHERE id = $id";
    
    if (!$conn->query($sql)) {
        sendError('Greška pri ažuriranju proizvoda: ' . $conn->error, 500);
    }
    

    
    sendSuccess();
}

function deleteProduct() {
    global $conn;
    
    if (!AUTH::isAdmin()) {
        sendError('Nemate dozvolu za brisanje proizvoda', 403);
    }
    
    $id = intval($_GET['id'] ?? 0);
    
    if ($id <= 0) {
        sendError('Nevaljani ID proizvoda', 400);
    }
    
    $sql = "DELETE FROM products WHERE id = $id";
    
    if (!$conn->query($sql)) {
        sendError('Greška pri brisanju proizvoda: ' . $conn->error, 500);
    }
    

    
    sendSuccess();
}

//USERS

function getUsers() {
    global $conn;
    
    if (!AUTH::isAdmin()) {
        sendError('Nemate dozvolu za pristup ovom sadržaju', 403);
    }
    
    $sql = "SELECT id, name, email, isAdmin, createdAt FROM users ORDER BY createdAt DESC";
    $result = $conn->query($sql);
    
    if (!$result) {
        sendError('Greška pri dohvaćanju korisnika: ' . $conn->error, 500);
    }
    
    $users = [];
    while ($row = $result->fetch_assoc()) {
        $users[] = $row;
    }
    
    echo json_encode($users);
}

function getUserProfile() {
    global $conn;
    
    $userId = $_SESSION['user_id'] ?? null;
    
    if (!$userId) {
        sendError('Morate biti prijavljeni', 401);
    }
    
    $sql = "SELECT id, name, email, createdAt FROM users WHERE id = $userId";
    $result = $conn->query($sql);
    
    if ($result->num_rows === 0) {
        sendError('Korisnik nije pronađen', 404);
    }
    
    echo json_encode($result->fetch_assoc());
}

function updateProfile() {
    global $conn;
    
    $data = json_decode(file_get_contents("php://input"), true);
    $userId = $_SESSION['user_id'] ?? null;
    
    if (!$userId) {
        sendError('Morate biti prijavljeni', 401);
    }
    
    $updates = [];
    if (isset($data['name'])) {
        $updates[] = "name = '" . $conn->real_escape_string($data['name']) . "'";
    }
    if (isset($data['email'])) {
        $updates[] = "email = '" . $conn->real_escape_string($data['email']) . "'";
    }
    
    if (empty($updates)) {
        sendError('Nema polja za ažuriranje', 400);
    }
    
    $updates[] = "updatedAt = '" . date('Y-m-d H:i:s') . "'";
    
    $sql = "UPDATE users SET " . implode(", ", $updates) . " WHERE id = $userId";
    
    if (!$conn->query($sql)) {
        sendError('Greška pri ažuriranju profila: ' . $conn->error, 500);
    }
    

    
    sendSuccess();
}

function deleteUser() {
    global $conn;
    
    if (!AUTH::isAdmin()) {
        sendError('Nemate dozvolu za brisanje korisnika', 403);
    }
    
    $id = intval($_GET['id'] ?? 0);
    
    if ($id <= 0) {
        sendError('Nevaljani ID korisnika', 400);
    }
    
    $userId = $_SESSION['user_id'] ?? null;
    if ($userId === $id) {
        sendError('Ne možete obrisati vlastiti račun', 400);
    }
    
    $sql = "DELETE FROM users WHERE id = $id";
    
    if (!$conn->query($sql)) {
        sendError('Greška pri brisanju korisnika: ' . $conn->error, 500);
    }
    

    
    sendSuccess();
}


//ORDERS

function getOrders() {
    global $conn;
    
    $sql = "SELECT * FROM orders ORDER BY createdAt DESC";
    $result = $conn->query($sql);
    
    if (!$result) {
        sendError('Greška pri dohvaćanju narudžbi: ' . $conn->error, 500);
    }
    
    $orders = [];
    while ($row = $result->fetch_assoc()) {
        $orders[] = $row;
    }
    
    echo json_encode($orders);
}

function createOrder() {
    global $conn;
    
    $data = json_decode(file_get_contents("php://input"), true);
    

    $userId = (isset($data['user_id']) && $data['user_id'] !== null) ? intval($data['user_id']) : 0;
    if ($userId === 0) {
        $userId = 1; 
    }
    
    $totalAmount = floatval($data['total_amount'] ?? 0);
    $customerName = $conn->real_escape_string($data['customer_name'] ?? '');
    $customerEmail = $conn->real_escape_string($data['customer_email'] ?? '');
    $shippingAddress = $conn->real_escape_string($data['shipping_address'] ?? '');
    
    if (empty($customerName) || empty($customerEmail) || empty($shippingAddress)) {
        sendError('Svi podaci su obavezni (ime, email, adresa)', 400);
    }
    
    if ($totalAmount <= 0) {
        sendError('Ukupan iznos mora biti veći od 0', 400);
    }


    $checkoutAtRaw = $data['checkout_at'] ?? null;
    if (!empty($checkoutAtRaw)) {
        $ts = strtotime($checkoutAtRaw);
        if ($ts === false) {
            $createdAt = date('Y-m-d H:i:s');
        } else {
            $createdAt = date('Y-m-d H:i:s', $ts);
        }
    } else {
        $createdAt = date('Y-m-d H:i:s');
    }

    $sql = "INSERT INTO orders (user_id, total_amount, customer_name, customer_email, shipping_address, status, createdAt, updatedAt)
            VALUES ($userId, $totalAmount, '$customerName', '$customerEmail', '$shippingAddress', 'pending', '$createdAt', '$createdAt')";
    
    if (!$conn->query($sql)) {
        sendError('Greška pri kreiranju narudžbe: ' . $conn->error, 500);
    }
    
    $orderId = $conn->insert_id;
    
    if (isset($data['items']) && is_array($data['items'])) {
        foreach ($data['items'] as $item) {
            $productId = intval($item['product_id']);
            $quantity = intval($item['quantity']);
            $price = floatval($item['price']);
            $productName = $conn->real_escape_string($item['product_name']);
            
            $stockCheckSql = "SELECT stock FROM products WHERE id = $productId";
            $stockResult = $conn->query($stockCheckSql);
            
            if ($stockResult && $stockResult->num_rows > 0) {
                $product = $stockResult->fetch_assoc();
                $currentStock = intval($product['stock']);
                
                if ($currentStock < $quantity) {
                    sendError("Nedovoljno proizvoda na stanju: $productName (dostupno: $currentStock, zatraženo: $quantity)", 400);
                }
                
                $newStock = $currentStock - $quantity;
                $updateStockSql = "UPDATE products SET stock = $newStock, updatedAt = '$createdAt' WHERE id = $productId";
                if (!$conn->query($updateStockSql)) {
                    sendError('Greška pri ažuriranju stanja proizvoda: ' . $conn->error, 500);
                }
            }
            
            $itemSql = "INSERT INTO order_items (order_id, product_id, product_name, quantity, price, createdAt, updatedAt)
                       VALUES ($orderId, $productId, '$productName', $quantity, $price, '$createdAt', '$createdAt')";
            
            if (!$conn->query($itemSql)) {
                sendError('Greška pri dodavanju stavke narudžbe: ' . $conn->error, 500);
            }
        }
    }
    

    
    echo json_encode(['success' => true, 'id' => $orderId]);
}

function updateOrderStatus() {
    global $conn;
    
    if (!AUTH::isAdmin()) {
        sendError('Nemate dozvolu za ažuriranje narudžbi', 403);
    }
    
    $data = json_decode(file_get_contents("php://input"), true);
    $orderId = intval($data['orderId'] ?? 0);
    $status = $conn->real_escape_string($data['status'] ?? '');
    
    if ($orderId <= 0 || empty($status)) {
        sendError('Nevaljani parametri', 400);
    }
    
    $sql = "UPDATE orders SET status = '$status', updatedAt = '" . date('Y-m-d H:i:s') . "' WHERE id = $orderId";
    
    if (!$conn->query($sql)) {
        sendError('Greška pri ažuriranju narudžbe: ' . $conn->error, 500);
    }
    

    
    sendSuccess();
}

function deleteOrder() {
    global $conn;
    
    if (!AUTH::isAdmin()) {
        sendError('Nemate dozvolu za brisanje narudžbi', 403);
    }
    
    $id = intval($_GET['id'] ?? 0);
    
    if ($id <= 0) {
        sendError('Nevaljani ID narudžbe', 400);
    }
    
    $deleteItemsSql = "DELETE FROM order_items WHERE order_id = $id";
    $conn->query($deleteItemsSql);
    
    $sql = "DELETE FROM orders WHERE id = $id";
    
    if (!$conn->query($sql)) {
        sendError('Greška pri brisanju narudžbe: ' . $conn->error, 500);
    }
    

    
    sendSuccess();
}


// ============ KOŠARICA ============

function getCart() {
    global $conn;
    
    $data = json_decode(file_get_contents("php://input"), true);
    $sessionId = session_id();
    $userId = $data['user_id'] ?? null;
    
    if ($userId) {
        $sql = "SELECT c.*, p.name, p.price, p.image_url, p.brand 
                FROM shopping_cart c 
                JOIN products p ON c.product_id = p.id 
                WHERE c.user_id = " . intval($userId) . " 
                ORDER BY c.createdAt DESC";
    } else {
        $sql = "SELECT c.*, p.name, p.price, p.image_url, p.brand 
                FROM shopping_cart c 
                JOIN products p ON c.product_id = p.id 
                WHERE c.session_id = '" . $conn->real_escape_string($sessionId) . "' 
                AND c.user_id IS NULL 
                ORDER BY c.createdAt DESC";
    }
    
    $result = $conn->query($sql);
    
    if (!$result) {
        sendError('Greška pri dohvaćanju košarice: ' . $conn->error, 500);
    }
    
    $cart = [];
    while ($row = $result->fetch_assoc()) {
        $cart[] = [
            'id' => $row['id'],
            'product_id' => $row['product_id'],
            'product' => [
                'id' => $row['product_id'],
                'name' => $row['name'],
                'price' => $row['price'],
                'image_url' => $row['image_url'],
                'brand' => $row['brand']
            ],
            'quantity' => $row['quantity']
        ];
    }
    
    echo json_encode($cart);
}

function addToCart() {
    global $conn;
    
    $data = json_decode(file_get_contents("php://input"), true);
    $sessionId = session_id();
    $userId = $data['user_id'] ?? null;
    $productId = intval($data['product_id'] ?? 0);
    $quantity = intval($data['quantity'] ?? 1);
    
    if (!$userId) {
        sendError('Morate biti prijavljeni kako bi dodali proizvode u košaricu', 401);
    }
    
    if ($productId <= 0 || $quantity < 1) {
        sendError('Nevaljani proizvod ili količina', 400);
    }
    
    $checkSql = "SELECT id FROM products WHERE id = $productId";
    if ($conn->query($checkSql)->num_rows === 0) {
        sendError('Proizvod nije pronađen', 404);
    }
    
    $now = date('Y-m-d H:i:s');
    
    $sql = "INSERT INTO shopping_cart (session_id, user_id, product_id, quantity, createdAt, updatedAt)
            VALUES ('" . $conn->real_escape_string($sessionId) . "', " . intval($userId) . ", $productId, $quantity, '$now', '$now')
            ON DUPLICATE KEY UPDATE 
            quantity = quantity + VALUES(quantity),
            updatedAt = '$now'";
    
    if (!$conn->query($sql)) {
        sendError('Greška pri dodavanju u košaricu: ' . $conn->error, 500);
    }
    

    sendSuccess(['id' => $conn->insert_id]);
}

function removeFromCart() {
    global $conn;
    
    $data = json_decode(file_get_contents("php://input"), true);
    $cartId = intval($data['id'] ?? 0);
    
    if ($cartId <= 0) {
        sendError('Nevaljani ID stavke košarice', 400);
    }
    
    $sql = "DELETE FROM shopping_cart WHERE id = $cartId";
    
    if (!$conn->query($sql)) {
        sendError('Greška pri brisanju iz košarice: ' . $conn->error, 500);
    }
    

    sendSuccess();
}

function updateCartItem() {
    global $conn;
    
    $data = json_decode(file_get_contents("php://input"), true);
    $cartId = intval($data['id'] ?? 0);
    $quantity = intval($data['quantity'] ?? 1);
    
    if ($cartId <= 0 || $quantity < 1) {
        sendError('Nevaljani parametri', 400);
    }
    
    $now = date('Y-m-d H:i:s');
    $sql = "UPDATE shopping_cart SET quantity = $quantity, updatedAt = '$now' WHERE id = $cartId";
    
    if (!$conn->query($sql)) {
        sendError('Greška pri ažuriranju stavke košarice: ' . $conn->error, 500);
    }
    

    sendSuccess();
}

function clearCart() {
    global $conn;
    
    $data = json_decode(file_get_contents("php://input"), true);
    $sessionId = session_id();
    $userId = $data['user_id'] ?? null;
    
    if ($userId) {
        $sql = "DELETE FROM shopping_cart WHERE user_id = " . intval($userId);
    } else {
        $sql = "DELETE FROM shopping_cart WHERE session_id = '" . $conn->real_escape_string($sessionId) . "' AND user_id IS NULL";
    }
    
    if (!$conn->query($sql)) {
        sendError('Greška pri brisanju košarice: ' . $conn->error, 500);
    }
    

    sendSuccess();
}



class AUTH {
    public static function isAdmin() {
        $headers = getallheaders();
        if (isset($headers['X-Admin']) && $headers['X-Admin'] === 'true') {
            return true;
        }
        
        if (isset($headers['Authorization'])) {
            $auth = $headers['Authorization'];
            if (strpos($auth, 'Bearer ') === 0) {
                $token = substr($auth, 7);

                if ($token === 'admin_token' || strpos($token, 'admin') !== false) {
                    return true;
                }
            }
        }
        
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $input = json_decode(file_get_contents('php://input'), true);
            if (isset($input['isAdmin']) && $input['isAdmin'] === true) {
                return true;
            }
        }
        
        if (isset($_SESSION['isAdmin']) && $_SESSION['isAdmin'] === true) {
            return true;
        }
        
        return false;
    }
    
    public static function getUserFromToken() {
        $headers = getallheaders();
        if (isset($headers['Authorization'])) {
            $auth = $headers['Authorization'];
            if (strpos($auth, 'Bearer ') === 0) {
                return substr($auth, 7);
            }
        }
        return null;
    }
}