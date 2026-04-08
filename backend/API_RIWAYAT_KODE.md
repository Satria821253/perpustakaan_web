# 📱 API Riwayat Kode Reservasi & Pengembalian

## 🎯 Overview

User bisa melihat riwayat kode yang pernah dibuat:
1. **Kode Reservasi Peminjaman (BRW)** - untuk ambil buku di perpustakaan
2. **Kode Pengembalian (RTN)** - untuk kembalikan buku

Jika kode masih **active**, user bisa lihat kode lagi tanpa perlu generate ulang.

---

## 📋 API Endpoints

### 1. Get List Kode Reservasi (BRW)

**Endpoint:**
```
GET /api/borrowings/reservations
```

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| status | string | No | Filter: `active`, `confirmed`, `expired`, `cancelled` |
| page | integer | No | Default: 1 |
| limit | integer | No | Default: 20 |

**Response Success (200):**
```json
{
  "reservations": [
    {
      "id": 1,
      "code": "BRW-20260331-123",
      "book_id": 4,
      "book_judul": "Naruto Vol. 1",
      "cover_image": "/uploads/covers/naruto.jpg",
      "quantity": 2,
      "status": "active",
      "expires_at": "2026-04-01T10:00:00.000Z",
      "created_at": "2026-03-31T10:00:00.000Z",
      "confirmed_at": null,
      "borrowing_id": null
    },
    {
      "id": 2,
      "code": "BRW-20260330-456",
      "book_id": 5,
      "book_judul": "One Piece Vol. 1",
      "cover_image": "/uploads/covers/onepiece.jpg",
      "quantity": 1,
      "status": "confirmed",
      "expires_at": "2026-03-31T09:00:00.000Z",
      "created_at": "2026-03-30T09:00:00.000Z",
      "confirmed_at": "2026-03-30T14:30:00.000Z",
      "borrowing_id": 123
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 5,
    "totalPages": 1
  }
}
```

**Status Kode:**
- `active` - Kode masih berlaku, belum dikonfirmasi
- `confirmed` - Sudah dikonfirmasi petugas, buku sudah dipinjam
- `expired` - Kode sudah kadaluarsa (>24 jam)
- `cancelled` - Dibatalkan oleh user

---

### 2. Get Detail Kode Reservasi

**Endpoint:**
```
GET /api/borrowings/reservations/:id
```

**Response Success (200):**
```json
{
  "reservation": {
    "id": 1,
    "code": "BRW-20260331-123",
    "book_id": 4,
    "book_judul": "Naruto Vol. 1",
    "cover_image": "/uploads/covers/naruto.jpg",
    "pengarang": "Masashi Kishimoto",
    "quantity": 2,
    "status": "active",
    "expires_at": "2026-04-01T10:00:00.000Z",
    "created_at": "2026-03-31T10:00:00.000Z",
    "hours_remaining": 23,
    "user_nama": "Satria BayuNagara",
    "nomor_anggota": "ANG-001"
  }
}
```

---

### 3. Get List Kode Pengembalian (RTN)

**Endpoint:**
```
GET /api/borrowings/return-codes
```

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| status | string | No | Filter: `active`, `used`, `expired` |
| page | integer | No | Default: 1 |
| limit | integer | No | Default: 20 |

**Response Success (200):**
```json
{
  "return_codes": [
    {
      "id": 1,
      "code": "RTN-20260331-789",
      "borrowing_id": 123,
      "book_judul": "Naruto Vol. 1",
      "cover_image": "/uploads/covers/naruto.jpg",
      "pengarang": "Masashi Kishimoto",
      "status": "active",
      "actual_status": "active",
      "borrowing_status": "dipinjam",
      "expires_at": "2026-04-01T10:00:00.000Z",
      "created_at": "2026-03-31T10:00:00.000Z",
      "used_at": null
    },
    {
      "id": 2,
      "code": "RTN-20260330-012",
      "borrowing_id": 122,
      "book_judul": "One Piece Vol. 1",
      "cover_image": "/uploads/covers/onepiece.jpg",
      "pengarang": "Eiichiro Oda",
      "status": "used",
      "actual_status": "used",
      "borrowing_status": "dikembalikan",
      "expires_at": "2026-03-31T09:00:00.000Z",
      "created_at": "2026-03-30T09:00:00.000Z",
      "used_at": "2026-03-30T14:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 3,
    "totalPages": 1
  }
}
```

**Status Kode:**
- `active` - Kode masih berlaku, belum digunakan
- `used` - Sudah digunakan, buku sudah dikembalikan
- `expired` - Kode sudah kadaluarsa (>24 jam)

---

### 4. Get Detail Kode Pengembalian

**Endpoint:**
```
GET /api/borrowings/return-codes/:code
```

**Response Success (200):**
```json
{
  "return_code": {
    "id": 1,
    "code": "RTN-20260331-789",
    "borrowing_id": 123,
    "book_judul": "Naruto Vol. 1",
    "cover_image": "/uploads/covers/naruto.jpg",
    "pengarang": "Masashi Kishimoto",
    "status": "active",
    "actual_status": "active",
    "borrowing_status": "dipinjam",
    "tanggal_pinjam": "2026-03-15",
    "tanggal_kembali": "2026-03-29",
    "denda": 10000,
    "denda_dibayar": true,
    "expires_at": "2026-04-01T10:00:00.000Z",
    "created_at": "2026-03-31T10:00:00.000Z",
    "hours_remaining": 23
  }
}
```

---

## 📱 Flutter Implementation

### 1. Model Classes

**File:** `lib/app/models/reservation_code_model.dart`

```dart
class ReservationCodeModel {
  final int id;
  final String code;
  final int bookId;
  final String bookJudul;
  final String? coverImage;
  final int quantity;
  final String status;
  final DateTime expiresAt;
  final DateTime createdAt;
  final DateTime? confirmedAt;
  final int? borrowingId;

  ReservationCodeModel({
    required this.id,
    required this.code,
    required this.bookId,
    required this.bookJudul,
    this.coverImage,
    required this.quantity,
    required this.status,
    required this.expiresAt,
    required this.createdAt,
    this.confirmedAt,
    this.borrowingId,
  });

  factory ReservationCodeModel.fromJson(Map<String, dynamic> json) {
    return ReservationCodeModel(
      id: json['id'],
      code: json['code'],
      bookId: json['book_id'],
      bookJudul: json['book_judul'],
      coverImage: json['cover_image'],
      quantity: json['quantity'] ?? 1,
      status: json['status'],
      expiresAt: DateTime.parse(json['expires_at']),
      createdAt: DateTime.parse(json['created_at']),
      confirmedAt: json['confirmed_at'] != null ? DateTime.parse(json['confirmed_at']) : null,
      borrowingId: json['borrowing_id'],
    );
  }

  bool get isActive => status == 'active' && DateTime.now().isBefore(expiresAt);
  bool get isExpired => status == 'expired' || DateTime.now().isAfter(expiresAt);
  bool get isConfirmed => status == 'confirmed';
  bool get isCancelled => status == 'cancelled';

  String get statusLabel {
    if (isActive) return 'Aktif';
    if (isConfirmed) return 'Dikonfirmasi';
    if (isExpired) return 'Kadaluarsa';
    if (isCancelled) return 'Dibatalkan';
    return status;
  }

  Color get statusColor {
    if (isActive) return Colors.green;
    if (isConfirmed) return Colors.blue;
    if (isExpired) return Colors.grey;
    if (isCancelled) return Colors.red;
    return Colors.grey;
  }
}
```

**File:** `lib/app/models/return_code_model.dart`

```dart
class ReturnCodeModel {
  final int id;
  final String code;
  final int borrowingId;
  final String bookJudul;
  final String? coverImage;
  final String? pengarang;
  final String status;
  final String actualStatus;
  final DateTime expiresAt;
  final DateTime createdAt;
  final DateTime? usedAt;

  ReturnCodeModel({
    required this.id,
    required this.code,
    required this.borrowingId,
    required this.bookJudul,
    this.coverImage,
    this.pengarang,
    required this.status,
    required this.actualStatus,
    required this.expiresAt,
    required this.createdAt,
    this.usedAt,
  });

  factory ReturnCodeModel.fromJson(Map<String, dynamic> json) {
    return ReturnCodeModel(
      id: json['id'],
      code: json['code'],
      borrowingId: json['borrowing_id'],
      bookJudul: json['book_judul'],
      coverImage: json['cover_image'],
      pengarang: json['pengarang'],
      status: json['status'],
      actualStatus: json['actual_status'] ?? json['status'],
      expiresAt: DateTime.parse(json['expires_at']),
      createdAt: DateTime.parse(json['created_at']),
      usedAt: json['used_at'] != null ? DateTime.parse(json['used_at']) : null,
    );
  }

  bool get isActive => actualStatus == 'active' && DateTime.now().isBefore(expiresAt);
  bool get isUsed => actualStatus == 'used';
  bool get isExpired => actualStatus == 'expired' || DateTime.now().isAfter(expiresAt);

  String get statusLabel {
    if (isActive) return 'Aktif';
    if (isUsed) return 'Sudah Digunakan';
    if (isExpired) return 'Kadaluarsa';
    return status;
  }

  Color get statusColor {
    if (isActive) return Colors.green;
    if (isUsed) return Colors.blue;
    if (isExpired) return Colors.grey;
    return Colors.grey;
  }
}
```

---

### 2. Service Class

**File:** `lib/app/services/code_history_service.dart`

```dart
import 'package:http/http.dart' as http;
import 'dart:convert';
import '../core/app_config.dart';
import '../models/reservation_code_model.dart';
import '../models/return_code_model.dart';

class CodeHistoryService {
  
  // Get list kode reservasi (BRW)
  Future<List<ReservationCodeModel>> getReservationCodes({
    String? status,
    int page = 1,
    int limit = 20,
    required String token,
  }) async {
    try {
      var url = '${AppConfig.baseUrl}/api/borrowings/reservations?page=$page&limit=$limit';
      if (status != null) {
        url += '&status=$status';
      }

      final response = await http.get(
        Uri.parse(url),
        headers: {
          'Authorization': 'Bearer $token',
          'Content-Type': 'application/json',
        },
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        final List reservations = data['reservations'];
        return reservations.map((json) => ReservationCodeModel.fromJson(json)).toList();
      } else {
        throw Exception('Gagal memuat riwayat reservasi');
      }
    } catch (e) {
      throw Exception('Error: $e');
    }
  }

  // Get list kode pengembalian (RTN)
  Future<List<ReturnCodeModel>> getReturnCodes({
    String? status,
    int page = 1,
    int limit = 20,
    required String token,
  }) async {
    try {
      var url = '${AppConfig.baseUrl}/api/borrowings/return-codes?page=$page&limit=$limit';
      if (status != null) {
        url += '&status=$status';
      }

      final response = await http.get(
        Uri.parse(url),
        headers: {
          'Authorization': 'Bearer $token',
          'Content-Type': 'application/json',
        },
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        final List returnCodes = data['return_codes'];
        return returnCodes.map((json) => ReturnCodeModel.fromJson(json)).toList();
      } else {
        throw Exception('Gagal memuat riwayat kode pengembalian');
      }
    } catch (e) {
      throw Exception('Error: $e');
    }
  }

  // Get detail kode reservasi
  Future<ReservationCodeModel> getReservationDetail({
    required String code,
    required String token,
  }) async {
    try {
      final response = await http.get(
        Uri.parse('${AppConfig.baseUrl}/api/borrowings/reservations/$code'),
        headers: {
          'Authorization': 'Bearer $token',
          'Content-Type': 'application/json',
        },
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        return ReservationCodeModel.fromJson(data['reservation']);
      } else {
        throw Exception('Kode tidak ditemukan');
      }
    } catch (e) {
      throw Exception('Error: $e');
    }
  }

  // Get detail kode pengembalian
  Future<ReturnCodeModel> getReturnCodeDetail({
    required String code,
    required String token,
  }) async {
    try {
      final response = await http.get(
        Uri.parse('${AppConfig.baseUrl}/api/borrowings/return-codes/$code'),
        headers: {
          'Authorization': 'Bearer $token',
          'Content-Type': 'application/json',
        },
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        return ReturnCodeModel.fromJson(data['return_code']);
      } else {
        throw Exception('Kode tidak ditemukan');
      }
    } catch (e) {
      throw Exception('Error: $e');
    }
  }
}
```

---

### 3. Controller

**File:** `lib/app/controllers/code_history_controller.dart`

```dart
import 'package:get/get.dart';
import '../services/code_history_service.dart';
import '../models/reservation_code_model.dart';
import '../models/return_code_model.dart';

class CodeHistoryController extends GetxController {
  final CodeHistoryService _service = CodeHistoryService();

  final RxList<ReservationCodeModel> reservationCodes = <ReservationCodeModel>[].obs;
  final RxList<ReturnCodeModel> returnCodes = <ReturnCodeModel>[].obs;
  
  final RxBool isLoadingReservations = false.obs;
  final RxBool isLoadingReturns = false.obs;
  
  final RxString selectedTab = 'reservasi'.obs; // 'reservasi' or 'pengembalian'

  @override
  void onInit() {
    super.onInit();
    loadReservationCodes();
    loadReturnCodes();
  }

  Future<void> loadReservationCodes({String? status}) async {
    try {
      isLoadingReservations(true);
      final token = await getAuthToken();
      final codes = await _service.getReservationCodes(
        status: status,
        token: token,
      );
      reservationCodes.value = codes;
    } catch (e) {
      Get.snackbar('Error', 'Gagal memuat riwayat reservasi: $e');
    } finally {
      isLoadingReservations(false);
    }
  }

  Future<void> loadReturnCodes({String? status}) async {
    try {
      isLoadingReturns(true);
      final token = await getAuthToken();
      final codes = await _service.getReturnCodes(
        status: status,
        token: token,
      );
      returnCodes.value = codes;
    } catch (e) {
      Get.snackbar('Error', 'Gagal memuat riwayat kode pengembalian: $e');
    } finally {
      isLoadingReturns(false);
    }
  }

  Future<String> getAuthToken() async {
    // Implement get token from storage
    return 'YOUR_TOKEN_HERE';
  }
}
```

---

### 4. UI Screen

**File:** `lib/app/views/riwayat_kode/riwayat_kode_screen.dart`

```dart
import 'package:flutter/material.dart';
import 'package:get/get.dart';
import '../../controllers/code_history_controller.dart';

class RiwayatKodeScreen extends StatelessWidget {
  const RiwayatKodeScreen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final ctrl = Get.put(CodeHistoryController());

    return Scaffold(
      appBar: AppBar(
        title: const Text('Riwayat Kode'),
        backgroundColor: const Color(0xFF1565C0),
      ),
      body: Column(
        children: [
          // Tab Selector
          Container(
            color: Colors.white,
            child: Row(
              children: [
                Expanded(
                  child: Obx(() => _TabButton(
                    label: 'Kode Reservasi',
                    isSelected: ctrl.selectedTab.value == 'reservasi',
                    onTap: () => ctrl.selectedTab.value = 'reservasi',
                  )),
                ),
                Expanded(
                  child: Obx(() => _TabButton(
                    label: 'Kode Pengembalian',
                    isSelected: ctrl.selectedTab.value == 'pengembalian',
                    onTap: () => ctrl.selectedTab.value = 'pengembalian',
                  )),
                ),
              ],
            ),
          ),

          // Content
          Expanded(
            child: Obx(() {
              if (ctrl.selectedTab.value == 'reservasi') {
                return _ReservasiTab(ctrl: ctrl);
              } else {
                return _PengembalianTab(ctrl: ctrl);
              }
            }),
          ),
        ],
      ),
    );
  }
}

class _TabButton extends StatelessWidget {
  final String label;
  final bool isSelected;
  final VoidCallback onTap;

  const _TabButton({
    required this.label,
    required this.isSelected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 16),
        decoration: BoxDecoration(
          border: Border(
            bottom: BorderSide(
              color: isSelected ? const Color(0xFF1565C0) : Colors.transparent,
              width: 3,
            ),
          ),
        ),
        child: Text(
          label,
          textAlign: TextAlign.center,
          style: TextStyle(
            color: isSelected ? const Color(0xFF1565C0) : Colors.grey,
            fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
          ),
        ),
      ),
    );
  }
}

class _ReservasiTab extends StatelessWidget {
  final CodeHistoryController ctrl;

  const _ReservasiTab({required this.ctrl});

  @override
  Widget build(BuildContext context) {
    return Obx(() {
      if (ctrl.isLoadingReservations.value) {
        return const Center(child: CircularProgressIndicator());
      }

      if (ctrl.reservationCodes.isEmpty) {
        return const Center(child: Text('Belum ada kode reservasi'));
      }

      return ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: ctrl.reservationCodes.length,
        itemBuilder: (context, index) {
          final code = ctrl.reservationCodes[index];
          return _ReservationCodeCard(code: code);
        },
      );
    });
  }
}

class _PengembalianTab extends StatelessWidget {
  final CodeHistoryController ctrl;

  const _PengembalianTab({required this.ctrl});

  @override
  Widget build(BuildContext context) {
    return Obx(() {
      if (ctrl.isLoadingReturns.value) {
        return const Center(child: CircularProgressIndicator());
      }

      if (ctrl.returnCodes.isEmpty) {
        return const Center(child: Text('Belum ada kode pengembalian'));
      }

      return ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: ctrl.returnCodes.length,
        itemBuilder: (context, index) {
          final code = ctrl.returnCodes[index];
          return _ReturnCodeCard(code: code);
        },
      );
    });
  }
}

class _ReservationCodeCard extends StatelessWidget {
  final ReservationCodeModel code;

  const _ReservationCodeCard({required this.code});

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(
                    code.bookJudul,
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(
                    color: code.statusColor.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(4),
                  ),
                  child: Text(
                    code.statusLabel,
                    style: TextStyle(
                      color: code.statusColor,
                      fontSize: 12,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.grey[100],
                borderRadius: BorderRadius.circular(8),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Icon(Icons.qr_code, size: 24),
                  const SizedBox(width: 8),
                  Text(
                    code.code,
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      letterSpacing: 1.2,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'Quantity: ${code.quantity} buku',
              style: TextStyle(color: Colors.grey[600], fontSize: 12),
            ),
            Text(
              'Berlaku sampai: ${_formatDate(code.expiresAt)}',
              style: TextStyle(color: Colors.grey[600], fontSize: 12),
            ),
          ],
        ),
      ),
    );
  }

  String _formatDate(DateTime date) {
    return '${date.day}/${date.month}/${date.year} ${date.hour}:${date.minute.toString().padLeft(2, '0')}';
  }
}

class _ReturnCodeCard extends StatelessWidget {
  final ReturnCodeModel code;

  const _ReturnCodeCard({required this.code});

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(
                    code.bookJudul,
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(
                    color: code.statusColor.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(4),
                  ),
                  child: Text(
                    code.statusLabel,
                    style: TextStyle(
                      color: code.statusColor,
                      fontSize: 12,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.grey[100],
                borderRadius: BorderRadius.circular(8),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Icon(Icons.qr_code, size: 24),
                  const SizedBox(width: 8),
                  Text(
                    code.code,
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      letterSpacing: 1.2,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'Berlaku sampai: ${_formatDate(code.expiresAt)}',
              style: TextStyle(color: Colors.grey[600], fontSize: 12),
            ),
            if (code.usedAt != null)
              Text(
                'Digunakan: ${_formatDate(code.usedAt!)}',
                style: TextStyle(color: Colors.grey[600], fontSize: 12),
              ),
          ],
        ),
      ),
    );
  }

  String _formatDate(DateTime date) {
    return '${date.day}/${date.month}/${date.year} ${date.hour}:${date.minute.toString().padLeft(2, '0')}';
  }
}
```

---

## 🎯 Use Cases

### 1. User Lupa Kode Reservasi
- Buka "Riwayat Kode"
- Tab "Kode Reservasi"
- Lihat kode yang masih **active**
- Tunjukkan ke petugas

### 2. User Lupa Kode Pengembalian
- Buka "Riwayat Kode"
- Tab "Kode Pengembalian"
- Lihat kode yang masih **active**
- Tunjukkan ke petugas

### 3. Cek Status Kode
- Lihat apakah kode sudah digunakan
- Lihat apakah kode sudah kadaluarsa
- Lihat kapan kode dibuat

---

## ✅ Checklist

### Backend:
- [x] Endpoint GET `/api/borrowings/reservations`
- [x] Endpoint GET `/api/borrowings/return-codes`
- [x] Endpoint GET `/api/borrowings/return-codes/:code`
- [x] Filter by status
- [x] Pagination support

### Flutter:
- [ ] Create models
- [ ] Create service
- [ ] Create controller
- [ ] Create UI screen
- [ ] Add to navigation
- [ ] Test with real data

---

## 🚀 Next Steps

1. Implementasi Flutter models, service, controller
2. Buat UI screen untuk riwayat kode
3. Tambahkan menu "Riwayat Kode" di profile/drawer
4. Test dengan data real

Backend sudah siap! Tinggal implementasi Flutter. 🎉
