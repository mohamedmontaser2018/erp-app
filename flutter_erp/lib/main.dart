import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'screens/login_screen.dart';
import 'screens/erp_home_screen.dart';

void main() {
  runApp(const ErpApp());
}

class ErpApp extends StatefulWidget {
  const ErpApp({super.key});

  @override
  State<ErpApp> createState() => _ErpAppState();
}

class _ErpAppState extends State<ErpApp> {
  bool _loggedIn = false;
  ThemeMode _themeMode = ThemeMode.system;

  @override
  void initState() {
    super.initState();
    _loadSession();
  }

  Future<void> _loadSession() async {
    final prefs = await SharedPreferences.getInstance();
    final token = prefs.getString('token');
    final pref = prefs.getString('themePreference') ?? 'system';
    setState(() {
      _loggedIn = token != null;
      _themeMode = _parseTheme(pref);
    });
  }

  ThemeMode _parseTheme(String v) {
    if (v == 'light') return ThemeMode.light;
    if (v == 'dark') return ThemeMode.dark;
    return ThemeMode.system;
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'ERP App',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF0F766E)),
        useMaterial3: true,
      ),
      darkTheme: ThemeData.dark(useMaterial3: true),
      themeMode: _themeMode,
      home: _loggedIn
          ? ErpHomeScreen(onThemeChanged: _loadSession)
          : LoginScreen(onLoggedIn: _loadSession),
    );
  }
}
