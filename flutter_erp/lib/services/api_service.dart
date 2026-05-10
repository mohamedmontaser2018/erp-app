import 'dart:io';
import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

class ApiService {
  static String get baseUrl {
    if (kIsWeb) return 'http://localhost:7000/api';
    if (Platform.isAndroid) return 'http://10.0.2.2:7000/api';
    return 'http://localhost:7000/api';
  }

  final Dio dio = Dio(
    BaseOptions(
      baseUrl: baseUrl,
      connectTimeout: const Duration(seconds: 15),
      receiveTimeout: const Duration(seconds: 15),
    ),
  );

  ApiService() {
    dio.interceptors.add(InterceptorsWrapper(onRequest: (options, handler) async {
      final prefs = await SharedPreferences.getInstance();
      final token = prefs.getString('token');
      if (token != null) options.headers['Authorization'] = 'Bearer $token';
      handler.next(options);
    }));
  }

  Future<Map<String, dynamic>> login(String email, String password) async {
    final res = await dio.post('/auth/login', data: {'email': email, 'password': password});
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> me() async {
    final res = await dio.get('/auth/me');
    return Map<String, dynamic>.from(res.data);
  }

  Future<void> updateTheme(String pref) async {
    await dio.put('/auth/preferences/theme', data: {'themePreference': pref});
  }

  Future<List<dynamic>> getItems() async => (await dio.get('/master/items')).data;
  Future<List<dynamic>> getSuppliers() async => (await dio.get('/master/suppliers')).data;
  Future<List<dynamic>> getCustomers() async => (await dio.get('/master/customers')).data;
  Future<Map<String, dynamic>> createSupplier({required String code, required String name}) async {
    final res = await dio.post('/master/suppliers', data: {'code': code, 'name': name});
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> createCustomer({required String code, required String name}) async {
    final res = await dio.post('/master/customers', data: {'code': code, 'name': name});
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> createItem({
    required String sku,
    required String name,
    required num standardCost,
    required num salesPrice,
  }) async {
    final res = await dio.post('/master/items', data: {
      'sku': sku,
      'name': name,
      'standardCost': standardCost,
      'salesPrice': salesPrice,
      'uom': 'EA',
    });
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> createAPInvoice({
    required String supplierId,
    required num amount,
  }) async {
    final res = await dio.post('/p2p/ap-invoices', data: {
      'supplier': supplierId,
      'amount': amount,
      'currency': 'USD',
      'status': 'open',
    });
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> createARInvoice({
    required String customerId,
    required num amount,
  }) async {
    final res = await dio.post('/o2c/ar-invoices', data: {
      'customer': customerId,
      'amount': amount,
      'currency': 'USD',
      'status': 'open',
    });
    return Map<String, dynamic>.from(res.data);
  }

  Future<List<dynamic>> getAccounts() async => (await dio.get('/accounting/accounts')).data;

  Future<Map<String, dynamic>> createAccount({
    required String code,
    required String name,
    required String type,
  }) async {
    final res = await dio.post('/accounting/accounts', data: {
      'code': code,
      'name': name,
      'type': type,
      'isActive': true,
    });
    return Map<String, dynamic>.from(res.data);
  }

  Future<List<dynamic>> getPostingRules() async => (await dio.get('/accounting/posting-rules')).data;

  Future<Map<String, dynamic>> createPostingRule({
    required String documentType,
    required String debitAccount,
    required String creditAccount,
    String description = '',
  }) async {
    final res = await dio.post('/accounting/posting-rules', data: {
      'documentType': documentType,
      'debitAccount': debitAccount,
      'creditAccount': creditAccount,
      'description': description,
      'isActive': true,
    });
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> getCostingSettings() async {
    final res = await dio.get('/accounting/costing-settings');
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> updateCostingSettings({
    required String method,
    required num overheadRatePercent,
    required String defaultCostCenter,
    required bool autoPostAccounting,
  }) async {
    final res = await dio.put('/accounting/costing-settings', data: {
      'method': method,
      'overheadRatePercent': overheadRatePercent,
      'defaultCostCenter': defaultCostCenter,
      'autoPostAccounting': autoPostAccounting,
    });
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> createManualTransaction({
    required String description,
    required List<Map<String, dynamic>> lines,
  }) async {
    final res = await dio.post('/accounting/transactions/manual', data: {
      'referenceType': 'Manual',
      'description': description,
      'lines': lines,
    });
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> postDocumentTransaction({
    required String documentType,
    required String documentId,
  }) async {
    final res = await dio.post('/accounting/transactions/post-document', data: {
      'documentType': documentType,
      'documentId': documentId,
    });
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> runFullCycleDemo() async {
    final res = await dio.post('/workflows/full-cycle-demo');
    return Map<String, dynamic>.from(res.data);
  }

  Future<List<dynamic>> getPurchaseRequests() async => (await dio.get('/p2p/purchase-requests')).data;

  Future<Map<String, dynamic>> createPurchaseRequest({
    required String itemId,
    required num quantity,
    required num estimatedPrice,
    String department = 'General',
  }) async {
    final res = await dio.post('/p2p/purchase-requests', data: {
      'department': department,
      'lines': [
        {'item': itemId, 'quantity': quantity, 'estimatedPrice': estimatedPrice}
      ],
    });
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> submitPurchaseRequest(String prId) async {
    final res = await dio.post('/p2p/purchase-requests/$prId/submit');
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> approvePurchaseRequest(String prId, {bool approve = true, String note = ''}) async {
    final res = await dio.post('/p2p/purchase-requests/$prId/approve', data: {'approve': approve, 'note': note});
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> createPurchaseOrder({
    required String supplierId,
    required String itemId,
    required num quantity,
    required num price,
    String? purchaseRequestId,
  }) async {
    final res = await dio.post('/p2p/purchase-orders', data: {
      'supplier': supplierId,
      'purchaseRequest': purchaseRequestId,
      'lines': [
        {'item': itemId, 'quantity': quantity, 'price': price}
      ],
    });
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> submitPurchaseOrder(String poId) async {
    final res = await dio.post('/p2p/purchase-orders/$poId/submit');
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> approvePurchaseOrder(String poId, {bool approve = true, String note = ''}) async {
    final res = await dio.post('/p2p/purchase-orders/$poId/approve', data: {'approve': approve, 'note': note});
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> createInventoryTransaction({
    required String itemId,
    required String movementType,
    required num quantity,
    String warehouse = 'MAIN',
    String note = '',
  }) async {
    final res = await dio.post('/inventory/transactions', data: {
      'item': itemId,
      'movementType': movementType,
      'quantity': quantity,
      'warehouse': warehouse,
      'note': note,
    });
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> chatbotAssist(String prompt) async {
    final res = await dio.post('/chatbot/assist', data: {'prompt': prompt});
    return Map<String, dynamic>.from(res.data);
  }

  Future<List<dynamic>> getUsers() async => (await dio.get('/users')).data;

  Future<Map<String, dynamic>> createUser({
    required String name,
    required String email,
    required String role,
    String password = 'ChangeMe@123',
  }) async {
    final res = await dio.post('/users', data: {
      'name': name,
      'email': email,
      'role': role,
      'password': password,
    });
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> getProfile() async {
    final res = await dio.get('/users/profile');
    return Map<String, dynamic>.from(res.data);
  }

  Future<Map<String, dynamic>> updateProfile({String? name, String? themePreference}) async {
    final res = await dio.put('/users/profile', data: {
      if (name != null) 'name': name,
      if (themePreference != null) 'themePreference': themePreference,
    });
    return Map<String, dynamic>.from(res.data);
  }

  Future<List<dynamic>> getPurchaseOrders() async => (await dio.get('/p2p/purchase-orders')).data;
  Future<List<dynamic>> getSalesOrders() async => (await dio.get('/o2c/sales-orders')).data;
  Future<List<dynamic>> getStock() async => (await dio.get('/inventory/stock')).data;
  Future<List<dynamic>> getWorkOrders() async => (await dio.get('/manufacturing/work-orders')).data;
  Future<List<dynamic>> liveSearch(String q) async => (await dio.get('/search/live', queryParameters: {'q': q})).data;
}
