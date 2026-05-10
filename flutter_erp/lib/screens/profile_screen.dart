import 'package:flutter/material.dart';
import '../services/api_service.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  final api = ApiService();
  bool loading = true;
  Map<String, dynamic>? user;
  final nameCtrl = TextEditingController();

  Future<void> load() async {
    setState(() => loading = true);
    try {
      final me = await api.getProfile();
      setState(() {
        user = me;
        nameCtrl.text = me['name']?.toString() ?? '';
      });
    } finally {
      if (mounted) setState(() => loading = false);
    }
  }

  @override
  void initState() {
    super.initState();
    load();
  }

  @override
  Widget build(BuildContext context) {
    if (loading) return const Center(child: CircularProgressIndicator());
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Center(
            child: CircleAvatar(
              radius: 42,
              backgroundImage: const AssetImage('assets/admin_profile.jpeg'),
              child: user == null ? const Icon(Icons.person) : null,
            ),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: nameCtrl,
            decoration: const InputDecoration(labelText: 'Full Name'),
          ),
          const SizedBox(height: 8),
          Text('Email: ${user?['email'] ?? '-'}'),
          Text('Role: ${user?['role'] ?? '-'}'),
          const SizedBox(height: 12),
          ElevatedButton(
            onPressed: () async {
              final updated = await api.updateProfile(name: nameCtrl.text.trim());
              setState(() => user = updated);
            },
            child: const Text('Save Profile'),
          ),
        ],
      ),
    );
  }
}
