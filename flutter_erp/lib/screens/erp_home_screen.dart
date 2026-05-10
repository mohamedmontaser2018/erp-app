import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../services/api_service.dart';
import 'full_cycle_screen.dart';
import 'chatbot_screen.dart';
import 'profile_screen.dart';

class ErpHomeScreen extends StatefulWidget {
  final VoidCallback onThemeChanged;
  const ErpHomeScreen({super.key, required this.onThemeChanged});

  @override
  State<ErpHomeScreen> createState() => _ErpHomeScreenState();
}

class _ErpHomeScreenState extends State<ErpHomeScreen> {
  int tab = 0;
  final api = ApiService();
  final searchCtrl = TextEditingController();

  Future<List<dynamic>> _loadData() {
    switch (tab) {
      case 0:
        return api.getPurchaseOrders();
      case 1:
        return api.getSalesOrders();
      case 2:
        return api.getStock();
      case 3:
        return api.getWorkOrders();
      default:
        return api.liveSearch(searchCtrl.text);
    }
  }

  Future<void> _changeTheme(String pref) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('themePreference', pref);
    await api.updateTheme(pref);
    widget.onThemeChanged();
  }

  @override
  Widget build(BuildContext context) {
    final titles = ['P2P', 'O2C', 'Inventory', 'Manufacturing', 'Live Search', 'Full Cycle', 'Chatbot', 'Profile'];
    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            Image.asset('assets/erp_logo.png', width: 30, height: 30),
            const SizedBox(width: 8),
            Text('ERP - ${titles[tab]}'),
          ],
        ),
        actions: [
          PopupMenuButton<String>(
            icon: const Icon(Icons.palette_outlined),
            onSelected: _changeTheme,
            itemBuilder: (context) => const [
              PopupMenuItem(value: 'system', child: Text('System theme')),
              PopupMenuItem(value: 'light', child: Text('Light theme')),
              PopupMenuItem(value: 'dark', child: Text('Dark theme')),
            ],
          ),
        ],
      ),
      body: tab == 5
          ? const FullCycleScreen()
          : tab == 6
              ? const ChatbotScreen()
              : tab == 7
                  ? const ProfileScreen()
                  : Column(
              children: [
                if (tab == 4)
                  Padding(
                    padding: const EdgeInsets.all(12),
                    child: TextField(
                      controller: searchCtrl,
                      decoration: InputDecoration(
                        labelText: 'Search live ERP docs',
                        suffixIcon: IconButton(
                          onPressed: () => setState(() {}),
                          icon: const Icon(Icons.search),
                        ),
                      ),
                      onSubmitted: (_) => setState(() {}),
                    ),
                  ),
                Expanded(
                  child: FutureBuilder<List<dynamic>>(
                    future: _loadData(),
                    builder: (context, snapshot) {
                      if (!snapshot.hasData) {
                        if (snapshot.hasError) return Center(child: Text('Error: ${snapshot.error}'));
                        return const Center(child: CircularProgressIndicator());
                      }
                      final rows = snapshot.data!;
                      if (rows.isEmpty) return const Center(child: Text('No data'));
                      return ListView.builder(
                        itemCount: rows.length,
                        itemBuilder: (context, i) {
                          final row = rows[i] as Map<String, dynamic>;
                          return ListTile(
                            title: Text(
                              row['poNumber']?.toString() ??
                                  row['soNumber']?.toString() ??
                                  row['woNumber']?.toString() ??
                                  row['sku']?.toString() ??
                                  row['label']?.toString() ??
                                  'Record',
                            ),
                            subtitle: Text(row.toString()),
                          );
                        },
                      );
                    },
                  ),
                ),
              ],
            ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: tab,
        onDestinationSelected: (v) => setState(() => tab = v),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.shopping_cart_checkout), label: 'P2P'),
          NavigationDestination(icon: Icon(Icons.receipt_long), label: 'O2C'),
          NavigationDestination(icon: Icon(Icons.inventory_2), label: 'Inventory'),
          NavigationDestination(icon: Icon(Icons.precision_manufacturing), label: 'MFG'),
          NavigationDestination(icon: Icon(Icons.manage_search), label: 'Search'),
          NavigationDestination(icon: Icon(Icons.account_tree_outlined), label: 'Full Cycle'),
          NavigationDestination(icon: Icon(Icons.smart_toy_outlined), label: 'Chatbot'),
          NavigationDestination(icon: Icon(Icons.person_outline), label: 'Profile'),
        ],
      ),
    );
  }
}
