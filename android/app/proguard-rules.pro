# Add project specific ProGuard rules here.
# You can control the set of applied configuration files using the
# proguardFiles setting in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# If your project uses WebView with JS, uncomment the following
# and specify the fully qualified class name to the JavaScript interface
# class:
#-keepclassmembers class fqcn.of.javascript.interface.for.webview {
#   public *;
#}

# Uncomment this to preserve the line number information for
# debugging stack traces.
#-keepattributes SourceFile,LineNumberTable

# If you keep the line number information, uncomment this to
# hide the original source file name.
#-renamesourcefileattribute SourceFile

# --- Reglas para variante R8 (comparación de tamaño) ---
# Capacitor Bridge / WebView: acceso por reflexión a plugins y clases nativas
-keep class com.getcapacitor.** { *; }
-keep class com.getcapacitor.plugin.** { *; }
-keep interface com.getcapacitor.** { *; }
# Plugin propio lemchat-cercania
-keep class com.lemgil.lemchat.** { *; }
# Plugins Capacitor de terceros
-keep class com.capacitorjs.plugins.** { *; }
# CameraX / AndroidX: ya traen consumer-rules, se conserva por seguridad
-keep class androidx.camera.** { *; }
# Atributos necesarios en runtime
-keepattributes Signature,InnerClasses,EnclosingMethod,RuntimeVisibleAnnotations,RuntimeVisibleParameterAnnotations
-dontwarn com.getcapacitor.**
-dontwarn com.lemgil.lemchat.**
