import 'package:flutter/material.dart';
import '../services/api_service.dart';

class ChatbotScreen extends StatefulWidget {
  const ChatbotScreen({super.key});

  @override
  State<ChatbotScreen> createState() => _ChatbotScreenState();
}

class _ChatbotScreenState extends State<ChatbotScreen> {
  final api = ApiService();
  final promptCtrl = TextEditingController();
  bool loading = false;
  String reply = '';
  List<dynamic> suggestions = [];

  Future<void> ask() async {
    setState(() => loading = true);
    try {
      final res = await api.chatbotAssist(promptCtrl.text.trim());
      setState(() {
        reply = res['reply']?.toString() ?? '';
        suggestions = List<dynamic>.from(res['suggestions'] ?? []);
      });
    } catch (e) {
      setState(() => reply = 'Error: $e');
    } finally {
      if (mounted) setState(() => loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          TextField(
            controller: promptCtrl,
            decoration: InputDecoration(
              labelText: 'Ask ERP assistant (e.g. approve PO, create PR)',
              suffixIcon: IconButton(
                icon: const Icon(Icons.send),
                onPressed: loading ? null : ask,
              ),
            ),
            onSubmitted: (_) => ask(),
          ),
          const SizedBox(height: 12),
          if (loading) const LinearProgressIndicator(),
          if (reply.isNotEmpty) Text(reply, style: const TextStyle(fontWeight: FontWeight.w600)),
          const SizedBox(height: 8),
          Expanded(
            child: ListView.builder(
              itemCount: suggestions.length,
              itemBuilder: (context, i) => Card(
                child: ListTile(
                  leading: const Icon(Icons.lightbulb_outline),
                  title: Text(suggestions[i].toString()),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
