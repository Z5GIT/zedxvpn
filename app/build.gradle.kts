plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val zedxVersionName = (project.findProperty("zedxVersionName") as String?) ?: "1.0.0"
val zedxVersionCode = (project.findProperty("zedxVersionCode") as String?)?.toInt() ?: 1

android {
    namespace = "com.zedx.vpn"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.zedx.vpn"
        minSdk = 24
        targetSdk = 35
        versionCode = zedxVersionCode
        versionName = zedxVersionName
    }

    signingConfigs {
        create("release") {
            val keystorePath = System.getenv("ZEDX_KEYSTORE_PATH")
            if (!keystorePath.isNullOrEmpty()) {
                storeFile = file(keystorePath)
                storePassword = System.getenv("ZEDX_KEYSTORE_PASSWORD")
                keyAlias = System.getenv("ZEDX_KEY_ALIAS")
                keyPassword = System.getenv("ZEDX_KEY_PASSWORD")
            }
        }
    }

    // One APK per CPU architecture, plus one universal APK with all of them.
    splits {
        abi {
            isEnable = true
            reset()
            include("arm64-v8a", "armeabi-v7a", "x86_64")
            isUniversalApk = true
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            isShrinkResources = false
            signingConfig = signingConfigs.getByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    packaging {
        // Store native libraries uncompressed and page-aligned (needed for 16 KB page devices).
        jniLibs {
            useLegacyPackaging = false
        }
    }
}

dependencies {
    implementation(files("libs/zedxcore.aar"))
    implementation("androidx.webkit:webkit:1.12.1")
}
