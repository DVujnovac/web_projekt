-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Feb 06, 2026 at 09:47 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.1.25

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `gpu_galaxy`
--

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `status` enum('pending','processing','completed','cancelled') DEFAULT 'pending',
  `customer_name` varchar(255) NOT NULL,
  `customer_email` varchar(255) NOT NULL,
  `shipping_address` text NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_croatian_mysql561_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`id`, `user_id`, `total_amount`, `status`, `customer_name`, `customer_email`, `shipping_address`, `createdAt`, `updatedAt`) VALUES
(1, 1, 1689.99, 'completed', 'David Vujnovac', 'vujnovacdavid03@gmail.com', 'Kneza Branimira 38', '2026-02-06 09:34:25', '2026-02-06 09:34:36');

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

CREATE TABLE `order_items` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `product_name` varchar(255) NOT NULL,
  `quantity` int(11) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_croatian_mysql561_ci;

--
-- Dumping data for table `order_items`
--

INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `product_name`, `quantity`, `price`, `createdAt`, `updatedAt`) VALUES
(1, 34, 3, 'Radeon RX 9060 XT', 2, 459.99, '2026-02-06 00:39:53', '2026-02-06 00:39:53'),
(2, 35, 2, 'GeForce RTX 5060 Ti', 1, 459.99, '2026-02-06 00:40:06', '2026-02-06 00:40:06'),
(3, 36, 6, 'GeForce RTX 5050 Dual OC', 1, 309.99, '2026-02-06 01:03:02', '2026-02-06 01:03:02'),
(4, 37, 2, 'GeForce RTX 5060 Ti', 1, 459.99, '2026-02-06 01:03:51', '2026-02-06 01:03:51'),
(5, 37, 3, 'Radeon RX 9060 XT', 1, 459.99, '2026-02-06 01:03:51', '2026-02-06 01:03:51'),
(6, 38, 3, 'Radeon RX 9060 XT', 2, 459.99, '2026-02-06 08:40:34', '2026-02-06 08:40:34'),
(7, 39, 3, 'Radeon RX 9060 XT', 2, 459.99, '2026-02-06 08:43:39', '2026-02-06 08:43:39'),
(8, 40, 3, 'Radeon RX 9060 XT', 1, 459.99, '2026-02-06 08:44:38', '2026-02-06 08:44:38'),
(9, 41, 9, 'GeForce RTX 4060 Ti Windforce', 1, 479.99, '2026-02-06 08:57:02', '2026-02-06 08:57:02'),
(10, 1, 7, 'GeForce RTX 5080 GamingPro', 1, 1689.99, '2026-02-06 09:34:25', '2026-02-06 09:34:25');

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `brand` varchar(255) NOT NULL,
  `vram` int(11) NOT NULL,
  `memory_type` varchar(255) NOT NULL,
  `clock_speed` int(11) NOT NULL,
  `cuda_cores` int(11) NOT NULL,
  `power_consumption` int(11) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `stock` int(11) NOT NULL DEFAULT 0,
  `image_url` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `release_date` date DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_croatian_mysql561_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `name`, `brand`, `vram`, `memory_type`, `clock_speed`, `cuda_cores`, `power_consumption`, `price`, `stock`, `image_url`, `description`, `release_date`, `createdAt`, `updatedAt`) VALUES
(1, 'GeForce RTX 5060', 'GIGABYTE', 8, 'DDR7', 2512, 3840, 145, 355.00, 12, 'https://i.postimg.cc/90r9PjQ3/rtx5060.png', 'Grafička kartica GIGABYTE NVIDIA GeForce RTX 5060 Windforce OC donosi najnoviju generaciju grafičke snage, osmišljenu za gamere, dizajnere i korisnike koji žele maksimalne performanse u svakodnevnim i profesionalnim zadacima. Snažni GeForce RTX 5060 grafički procesor temelji se na naprednoj NVIDIA arhitekturi i pruža pouzdanu snagu za pokretanje najnovijih igara u visokoj rezoluciji, uz poboljšanja u AI obradi i napredne grafičke tehnologije poput ray tracinga i DLSS-a.', '2025-12-08', '2025-12-08 12:16:16', '2025-12-12 09:38:42'),
(2, 'GeForce RTX 5060 Ti', 'ASUS', 8, 'GDDR7', 2602, 4608, 180, 459.99, 5, 'https://i.postimg.cc/Dyndd8rr/rtx-5060ti.png', 'ASUS Dual GeForce RTX 5060 Ti OC Edition s 8 GB GDDR7 memorije pruža odličan balans između snage, učinkovitosti i kompaktnog dizajna, savršeno prilagođen korisnicima koji žele visoke performanse u manjim kućištima. Opremljena NVIDIA Ada Lovelace arhitekturom, ova kartica donosi napredne značajke poput ray tracinga, DLSS 3 tehnologije i hardverske AI akceleracije – sve što je potrebno za igranje najnovijih naslova u visokoj rezoluciji, kao i za obradu multimedijskih sadržaja i profesionalne zadatke.', '2025-04-16', '2025-12-12 09:37:27', '2025-12-12 09:38:32'),
(3, 'Radeon RX 9060 XT', 'XFX', 16, 'GDDR6', 3320, 2048, 150, 459.99, 17, 'https://i.postimg.cc/qBSg4YRG/rx9060.png', 'Uđite u novu eru performansi s grafičkom karticom XFX Swift AMD Radeon RX 9060 XT OC Triple Fan Gaming Edition 16GB koja podiže iskustvo gaminga i stvaranja sadržaja na sasvim novu razinu. Bazirana na najnovijoj arhitekturi RDNA 4, ova kartica omogućuje izvanredne performanse u rezolucijama 1080p i 1440p, ali je spremna i za zahtjevniju 4K scenu.', '2025-07-05', '2025-12-12 09:51:49', '2026-02-06 08:44:38'),
(4, 'Radeon RX 9070 XT', 'ASROCK', 16, 'GDDR6', 2400, 4096, 304, 789.99, 10, 'https://i.postimg.cc/QxS8VyNf/rx9700xt.png', 'ASRock je lansirao svoju najnoviju grafičku karticu, Radeon RX 9070 XT Steel Legend 16GB, koja donosi izvanredne performanse i napredne značajke za zahtjevne korisnike i entuzijaste. Ova kartica temelji se na AMD-ovoj RDNA 4 arhitekturi i opremljena je s 4.096 stream procesora. Boost takt doseže do 2.970 MHz, što omogućuje glatko izvođenje najzahtjevnijih igara na visokim postavkama. Bez obzira igrate li u 1440p ili 4K rezoluciji, možete očekivati visoke frejmrejteve i izvanrednu kvalitetu slike.', '2025-03-06', '2025-12-12 09:55:28', '2026-02-05 23:38:09'),
(5, 'GeForce RTX 4060 Ti Windforce', 'GIGABYTE', 8, 'GDDR7', 2555, 4352, 115, 479.99, 5, 'https://i.postimg.cc/9MK9BGXS/4060.png', 'PREDSTAVLJAMO GIGABYTE GEFORCE RTX 4060 TI WINDFORCE OC 8G 8GB GDDR6\nGigabyte GeForce RTX 4060 Ti WINDFORCE OC 8G s 8 GB GDDR6 memorije pruža vrhunske performanse i napredne značajke, idealne za zahtjevne igrače i kreativne profesionalce. Temeljena na NVIDIA Ada Lovelace arhitekturi, ova kartica omogućuje izvanredno korisničko iskustvo.', NULL, '2026-02-06 08:56:07', '2026-02-06 08:58:49'),
(6, 'GeForce RTX 5050 Dual OC', 'ASUS', 8, 'GDDR6', 2650, 2560, 150, 309.99, 15, 'https://i.postimg.cc/kg4nT4M0/rtx5050-removebg-preview.png', 'Opis', NULL, '2026-02-06 01:02:38', '2026-02-06 01:02:38'),
(7, 'GeForce RTX 5080 GamingPro', 'PALIT', 16, 'GDDR7', 2295, 10752, 360, 1689.99, 3, 'https://i.postimg.cc/BQzyGQBj/rtx5080-removebg-preview.png', 'PALIT GEFORCE RTX 5080 GAMINGPRO – VRHUNSKE PERFORMANSE I NAPREDNA TEHNOLOGIJA\n\nPalit GeForce RTX 5080 GamingPro donosi iznimne performanse i inovativne značajke, osiguravajući najbolje iskustvo gaminga i profesionalnog rada. Ova grafička kartica temelji se na najnovijoj NVIDIA Blackwell arhitekturi, pružajući snagu i učinkovitost potrebnu za moderne igre i kreativne aplikacije.', NULL, '2026-02-06 01:08:15', '2026-02-06 09:34:25'),
(8, 'GeForce RTX 5070 Prime OC', 'ASUS', 8, 'GDDR7', 2587, 6144, 250, 769.99, 12, 'https://i.postimg.cc/G3FVVzG8/rtx5070-removebg-preview.png', 'Pokreće ih NVIDIA Blackwell — ASUS GeForce RTX™ 50 serija grafičkih kartica donosi revolucionarne mogućnosti igračima i kreatorima.\nOpremljene ogromnom količinom AI snage, RTX 50 kartice omogućuju potpuno nova iskustva i sljedeći nivo vizualne vjernosti.\nPovećaj performanse pomoću NVIDIA DLSS 4, smanji latenciju sa NVIDIA Reflex, generiraj slike neviđenom brzinom i oslobodi svoju kreativnost uz NVIDIA Studio.\nDLSS je revolucionarni paket neuronskih render tehnologija koji koristi umjetnu inteligenciju za povećanje FPS-a, smanjenje latencije i poboljšanje kvalitete slike.', NULL, '2026-02-06 08:50:02', '2026-02-06 08:50:02');

-- --------------------------------------------------------

--
-- Table structure for table `shopping_cart`
--

CREATE TABLE `shopping_cart` (
  `id` int(11) NOT NULL,
  `session_id` varchar(255) DEFAULT NULL,
  `user_id` int(11) DEFAULT NULL,
  `product_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `createdAt` datetime NOT NULL DEFAULT current_timestamp(),
  `updatedAt` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `isAdmin` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_croatian_mysql561_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `createdAt`, `updatedAt`, `isAdmin`) VALUES
(1, 'David Vujnovac', 'vujnovacdavid03@gmail.com', '$2a$10$CniyeBihQgMhpF8kXjKFLeiTbVire2vhFvSbpWdbwo6nnjV6vHH6y', '2025-12-05 17:36:19', '2025-12-05 17:36:19', 1),
(2, 'Pero peric', 'pero@gmail.com', '$2y$10$um8T6/M2vyoguuiQr01uM.u.rtAtKRa9YLeEfW4fWFwfjtf2Bomru', '2026-02-06 01:03:29', '2026-02-06 01:03:29', 0);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`),
  ADD KEY `product_id` (`product_id`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `shopping_cart`
--
ALTER TABLE `shopping_cart`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_cart_user_product` (`user_id`,`product_id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `product_id` (`product_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `Users_email_unique` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `shopping_cart`
--
ALTER TABLE `shopping_cart`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `shopping_cart`
--
ALTER TABLE `shopping_cart`
  ADD CONSTRAINT `shopping_cart_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `shopping_cart_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
