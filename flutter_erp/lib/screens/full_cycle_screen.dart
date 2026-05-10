import 'package:flutter/material.dart';
import '../services/api_service.dart';

class FullCycleScreen extends StatefulWidget {
  const FullCycleScreen({super.key});

  @override
  State<FullCycleScreen> createState() => _FullCycleScreenState();
}

class _FullCycleScreenState extends State<FullCycleScreen> {
  final api = ApiService();
  bool loading = false;
  String log = '';

  final itemSku = TextEditingController();
  final itemName = TextEditingController();
  final itemCost = TextEditingController(text: '10');
  final itemPrice = TextEditingController(text: '15');

  final accountCode = TextEditingController();
  final accountName = TextEditingController();
  String accountType = 'asset';

  String mapDocType = 'APInvoice';
  String? mapDebit;
  String? mapCredit;
  List<dynamic> accounts = [];

  String costingMethod = 'AVG';
  final overheadCtrl = TextEditingController(text: '0');
  final costCenterCtrl = TextEditingController(text: 'GENERAL');
  bool autoPost = true;

  String? selectedSupplier;
  String? selectedCustomer;
  List<dynamic> suppliers = [];
  List<dynamic> customers = [];
  final invoiceAmount = TextEditingController(text: '100');
  String? lastApInvoiceId;
  String? lastArInvoiceId;
  String? lastPrId;
  String? lastPoId;

  final trxDesc = TextEditingController(text: 'Manual adjustment');
  final trxDebit = TextEditingController(text: '50');
  final trxCredit = TextEditingController(text: '50');
  String? trxDebitAccount;
  String? trxCreditAccount;
  String invMovementType = 'adjustment';
  final invQtyCtrl = TextEditingController(text: '1');
  final invNoteCtrl = TextEditingController();

  final newUserNameCtrl = TextEditingController();
  final newUserEmailCtrl = TextEditingController();
  String newUserRole = 'buyer';

  @override
  void initState() {
    super.initState();
    _loadMasters();
  }

  Future<void> _loadMasters() async {
    try {
      final a = await api.getAccounts();
      final s = await api.getSuppliers();
      final c = await api.getCustomers();
      final costing = await api.getCostingSettings();
      setState(() {
        accounts = a;
        suppliers = s;
        customers = c;
        mapDebit = a.isNotEmpty ? a.first['_id'].toString() : null;
        mapCredit = a.length > 1 ? a[1]['_id'].toString() : mapDebit;
        trxDebitAccount = mapDebit;
        trxCreditAccount = mapCredit;
        selectedSupplier = s.isNotEmpty ? s.first['_id'].toString() : null;
        selectedCustomer = c.isNotEmpty ? c.first['_id'].toString() : null;
        costingMethod = costing['method']?.toString() ?? 'AVG';
        overheadCtrl.text = (costing['overheadRatePercent'] ?? 0).toString();
        costCenterCtrl.text = costing['defaultCostCenter']?.toString() ?? 'GENERAL';
        autoPost = costing['autoPostAccounting'] == true;
      });
    } catch (e) {
      setState(() => log = 'Failed to load master data: $e');
    }
  }

  Future<void> _run(Future<dynamic> Function() action, String success) async {
    setState(() => loading = true);
    try {
      final r = await action();
      setState(() => log = '$success\n$r');
      await _loadMasters();
    } catch (e) {
      setState(() => log = 'Error: $e');
    } finally {
      if (mounted) setState(() => loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          _card('1) Item Creation', [
            _txt(itemSku, 'SKU'),
            _txt(itemName, 'Item Name'),
            _txt(itemCost, 'Standard Cost'),
            _txt(itemPrice, 'Sales Price'),
            ElevatedButton(
              onPressed: loading
                  ? null
                  : () => _run(
                        () => api.createItem(
                          sku: itemSku.text.trim(),
                          name: itemName.text.trim(),
                          standardCost: num.tryParse(itemCost.text) ?? 0,
                          salesPrice: num.tryParse(itemPrice.text) ?? 0,
                        ),
                        'Item created',
                      ),
              child: const Text('Create Item'),
            ),
          ]),
          _card('2) Accounting Mapping Setup', [
            _txt(accountCode, 'Account Code'),
            _txt(accountName, 'Account Name'),
            DropdownButtonFormField<String>(
              initialValue: accountType,
              items: const ['asset', 'liability', 'equity', 'revenue', 'expense']
                  .map((v) => DropdownMenuItem(value: v, child: Text(v)))
                  .toList(),
              onChanged: (v) => setState(() => accountType = v!),
              decoration: const InputDecoration(labelText: 'Account Type'),
            ),
            ElevatedButton(
              onPressed: loading
                  ? null
                  : () => _run(
                        () => api.createAccount(
                          code: accountCode.text.trim(),
                          name: accountName.text.trim(),
                          type: accountType,
                        ),
                        'Account created',
                      ),
              child: const Text('Create Account'),
            ),
            const SizedBox(height: 8),
            DropdownButtonFormField<String>(
              initialValue: mapDocType,
              items: const ['APInvoice', 'ARInvoice', 'GoodsReceipt', 'Delivery', 'Manual']
                  .map((v) => DropdownMenuItem(value: v, child: Text(v)))
                  .toList(),
              onChanged: (v) => setState(() => mapDocType = v!),
              decoration: const InputDecoration(labelText: 'Document Type'),
            ),
            _accountDropdown('Debit Account', mapDebit, (v) => setState(() => mapDebit = v)),
            _accountDropdown('Credit Account', mapCredit, (v) => setState(() => mapCredit = v)),
            ElevatedButton(
              onPressed: loading || mapDebit == null || mapCredit == null
                  ? null
                  : () => _run(
                        () => api.createPostingRule(
                          documentType: mapDocType,
                          debitAccount: mapDebit!,
                          creditAccount: mapCredit!,
                          description: 'Auto mapping for $mapDocType',
                        ),
                        'Posting rule saved',
                      ),
              child: const Text('Save Posting Mapping'),
            ),
          ]),
          _card('3) Costing Setup', [
            DropdownButtonFormField<String>(
              initialValue: costingMethod,
              items: const ['FIFO', 'AVG', 'STANDARD']
                  .map((v) => DropdownMenuItem(value: v, child: Text(v)))
                  .toList(),
              onChanged: (v) => setState(() => costingMethod = v!),
              decoration: const InputDecoration(labelText: 'Costing Method'),
            ),
            _txt(overheadCtrl, 'Overhead Rate %'),
            _txt(costCenterCtrl, 'Default Cost Center'),
            SwitchListTile(
              value: autoPost,
              onChanged: (v) => setState(() => autoPost = v),
              title: const Text('Auto post accounting'),
            ),
            ElevatedButton(
              onPressed: loading
                  ? null
                  : () => _run(
                        () => api.updateCostingSettings(
                          method: costingMethod,
                          overheadRatePercent: num.tryParse(overheadCtrl.text) ?? 0,
                          defaultCostCenter: costCenterCtrl.text.trim(),
                          autoPostAccounting: autoPost,
                        ),
                        'Costing settings updated',
                      ),
              child: const Text('Save Costing Settings'),
            ),
          ]),
          _card('4) Invoicing + Transaction Posting', [
            DropdownButtonFormField<String>(
              initialValue: selectedSupplier,
              items: suppliers
                  .map((s) => DropdownMenuItem(
                        value: s['_id'].toString(),
                        child: Text('${s['code']} - ${s['name']}'),
                      ))
                  .toList(),
              onChanged: (v) => setState(() => selectedSupplier = v),
              decoration: const InputDecoration(labelText: 'Supplier'),
            ),
            _txt(invoiceAmount, 'Amount'),
            ElevatedButton(
              onPressed: loading || selectedSupplier == null
                  ? null
                  : () => _run(() async {
                        final inv = await api.createAPInvoice(
                          supplierId: selectedSupplier!,
                          amount: num.tryParse(invoiceAmount.text) ?? 0,
                        );
                        lastApInvoiceId = inv['_id'].toString();
                        return inv;
                      }, 'AP Invoice created'),
              child: const Text('Create AP Invoice'),
            ),
            ElevatedButton(
              onPressed: loading || lastApInvoiceId == null
                  ? null
                  : () => _run(
                        () => api.postDocumentTransaction(
                          documentType: 'APInvoice',
                          documentId: lastApInvoiceId!,
                        ),
                        'AP transaction posted to accounting',
                      ),
              child: const Text('Post AP to Accounting'),
            ),
            const Divider(),
            DropdownButtonFormField<String>(
              initialValue: selectedCustomer,
              items: customers
                  .map((c) => DropdownMenuItem(
                        value: c['_id'].toString(),
                        child: Text('${c['code']} - ${c['name']}'),
                      ))
                  .toList(),
              onChanged: (v) => setState(() => selectedCustomer = v),
              decoration: const InputDecoration(labelText: 'Customer'),
            ),
            ElevatedButton(
              onPressed: loading || selectedCustomer == null
                  ? null
                  : () => _run(() async {
                        final inv = await api.createARInvoice(
                          customerId: selectedCustomer!,
                          amount: num.tryParse(invoiceAmount.text) ?? 0,
                        );
                        lastArInvoiceId = inv['_id'].toString();
                        return inv;
                      }, 'AR Invoice created'),
              child: const Text('Create AR Invoice'),
            ),
            ElevatedButton(
              onPressed: loading || lastArInvoiceId == null
                  ? null
                  : () => _run(
                        () => api.postDocumentTransaction(
                          documentType: 'ARInvoice',
                          documentId: lastArInvoiceId!,
                        ),
                        'AR transaction posted to accounting',
                      ),
              child: const Text('Post AR to Accounting'),
            ),
          ]),
          _card('5) Manual Transaction + Full Cycle', [
            _txt(trxDesc, 'Transaction Description'),
            _accountDropdown('Debit Account', trxDebitAccount, (v) => setState(() => trxDebitAccount = v)),
            _txt(trxDebit, 'Debit Amount'),
            _accountDropdown('Credit Account', trxCreditAccount, (v) => setState(() => trxCreditAccount = v)),
            _txt(trxCredit, 'Credit Amount'),
            ElevatedButton(
              onPressed: loading || trxDebitAccount == null || trxCreditAccount == null
                  ? null
                  : () => _run(
                        () => api.createManualTransaction(
                          description: trxDesc.text,
                          lines: [
                            {
                              'account': trxDebitAccount,
                              'debit': num.tryParse(trxDebit.text) ?? 0,
                              'credit': 0,
                              'costCenter': costCenterCtrl.text.trim().isEmpty ? 'GENERAL' : costCenterCtrl.text.trim(),
                              'memo': 'Manual debit',
                            },
                            {
                              'account': trxCreditAccount,
                              'debit': 0,
                              'credit': num.tryParse(trxCredit.text) ?? 0,
                              'costCenter': costCenterCtrl.text.trim().isEmpty ? 'GENERAL' : costCenterCtrl.text.trim(),
                              'memo': 'Manual credit',
                            }
                          ],
                        ),
                        'Manual transaction posted',
                      ),
              child: const Text('Create Manual Transaction'),
            ),
            ElevatedButton(
              onPressed: loading ? null : () => _run(() => api.runFullCycleDemo(), 'Full cycle demo executed'),
              child: const Text('Run Full P2P + O2C Cycle Demo'),
            ),
          ]),
        const SizedBox(height: 10),
          _card('6) PR + PO Approval Cycle', [
            const Text(
              'Quick flow uses first available Item/Supplier in master data.',
              style: TextStyle(fontSize: 12),
            ),
            ElevatedButton(
              onPressed: loading
                  ? null
                  : () => _run(() async {
                        final items = await api.getItems();
                        if (items.isEmpty) throw Exception('Create at least one item first');
                        final pr = await api.createPurchaseRequest(
                          itemId: items.first['_id'].toString(),
                          quantity: 5,
                          estimatedPrice: 10,
                        );
                        lastPrId = pr['_id'].toString();
                        return pr;
                      }, 'PR created'),
              child: const Text('Create PR'),
            ),
            ElevatedButton(
              onPressed: loading || lastPrId == null
                  ? null
                  : () => _run(() => api.submitPurchaseRequest(lastPrId!), 'PR submitted'),
              child: const Text('Submit PR'),
            ),
            ElevatedButton(
              onPressed: loading || lastPrId == null
                  ? null
                  : () => _run(() => api.approvePurchaseRequest(lastPrId!, approve: true), 'PR approved'),
              child: const Text('Approve PR (Admin)'),
            ),
            ElevatedButton(
              onPressed: loading || lastPrId == null || selectedSupplier == null
                  ? null
                  : () => _run(() async {
                        final items = await api.getItems();
                        if (items.isEmpty) throw Exception('No item found');
                        final po = await api.createPurchaseOrder(
                          supplierId: selectedSupplier!,
                          itemId: items.first['_id'].toString(),
                          quantity: 5,
                          price: 10,
                          purchaseRequestId: lastPrId,
                        );
                        lastPoId = po['_id'].toString();
                        return po;
                      }, 'PO created from PR'),
              child: const Text('Create PO from Approved PR'),
            ),
            ElevatedButton(
              onPressed: loading || lastPoId == null
                  ? null
                  : () => _run(() => api.submitPurchaseOrder(lastPoId!), 'PO submitted'),
              child: const Text('Submit PO'),
            ),
            ElevatedButton(
              onPressed: loading || lastPoId == null
                  ? null
                  : () => _run(() => api.approvePurchaseOrder(lastPoId!, approve: true), 'PO approved'),
              child: const Text('Approve PO (Admin)'),
            ),
          ]),
          _card('7) Inventory Transactions', [
            DropdownButtonFormField<String>(
              initialValue: invMovementType,
              items: const ['receipt', 'issue', 'transfer', 'adjustment']
                  .map((v) => DropdownMenuItem(value: v, child: Text(v)))
                  .toList(),
              onChanged: (v) => setState(() => invMovementType = v!),
              decoration: const InputDecoration(labelText: 'Movement Type'),
            ),
            _txt(invQtyCtrl, 'Quantity'),
            _txt(invNoteCtrl, 'Note'),
            ElevatedButton(
              onPressed: loading
                  ? null
                  : () => _run(() async {
                        final items = await api.getItems();
                        if (items.isEmpty) throw Exception('No item available');
                        return api.createInventoryTransaction(
                          itemId: items.first['_id'].toString(),
                          movementType: invMovementType,
                          quantity: num.tryParse(invQtyCtrl.text) ?? 0,
                          note: invNoteCtrl.text,
                        );
                      }, 'Inventory transaction posted'),
              child: const Text('Post Inventory Transaction'),
            ),
          ]),
          _card('8) User Creation (Admin)', [
            _txt(newUserNameCtrl, 'User Name'),
            _txt(newUserEmailCtrl, 'User Email'),
            DropdownButtonFormField<String>(
              initialValue: newUserRole,
              items: const ['admin', 'buyer', 'sales', 'planner', 'storekeeper']
                  .map((v) => DropdownMenuItem(value: v, child: Text(v)))
                  .toList(),
              onChanged: (v) => setState(() => newUserRole = v!),
              decoration: const InputDecoration(labelText: 'Role'),
            ),
            ElevatedButton(
              onPressed: loading
                  ? null
                  : () => _run(
                        () => api.createUser(
                          name: newUserNameCtrl.text.trim(),
                          email: newUserEmailCtrl.text.trim(),
                          role: newUserRole,
                        ),
                        'User created',
                      ),
              child: const Text('Create User'),
            ),
          ]),
          SelectableText(
            log.isEmpty ? 'Activity log will appear here.' : log,
            style: const TextStyle(fontSize: 12),
          ),
          const SizedBox(height: 24),
        ],
      ),
    );
  }

  Widget _card(String title, List<Widget> children) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(title, style: const TextStyle(fontWeight: FontWeight.w700)),
            const SizedBox(height: 10),
            ...children.map((w) => Padding(
                  padding: const EdgeInsets.only(bottom: 8),
                  child: w,
                )),
          ],
        ),
      ),
    );
  }

  Widget _txt(TextEditingController c, String label) {
    return TextField(
      controller: c,
      decoration: InputDecoration(labelText: label),
    );
  }

  Widget _accountDropdown(String label, String? value, void Function(String?) onChanged) {
    return DropdownButtonFormField<String>(
      initialValue: value,
      items: accounts
          .map((a) => DropdownMenuItem(
                value: a['_id'].toString(),
                child: Text('${a['code']} - ${a['name']}'),
              ))
          .toList(),
      onChanged: onChanged,
      decoration: InputDecoration(labelText: label),
    );
  }
}
