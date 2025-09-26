package com.wetpaws.app

import android.os.Bundle
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import com.google.firebase.analytics.FirebaseAnalytics
import com.google.firebase.analytics.ktx.analytics
import com.google.firebase.ktx.Firebase

class MainActivity : AppCompatActivity() {

    private lateinit var firebaseAnalytics: FirebaseAnalytics

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Obtain the FirebaseAnalytics instance.
        firebaseAnalytics = Firebase.analytics

        // Log a test event
        firebaseAnalytics.logEvent("test_event", null)

        val textView = TextView(this).apply {
            text = "Minimal Hello"
            textSize = 24f
            gravity = android.view.Gravity.CENTER
        }
        setContentView(textView)
    }
}
