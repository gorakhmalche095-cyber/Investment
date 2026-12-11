import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, doc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyAmUDf9OcvvwQISGHAbUBVYJhqQOTdtCx8",
    authDomain: "investpro-c1db5.firebaseapp.com",
    projectId: "investpro-c1db5",
    storageBucket: "investpro-c1db5.firebasestorage.app",
    messagingSenderId: "1044574061215",
    appId: "1:1044574061215:web:29ed919ab8f0f6f5d118aa",
    measurementId: "G-MNH4XDZCP0"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);
const uid = localStorage.getItem('investpro_uid');

if (uid) {
    onSnapshot(doc(db, "users", uid), (snap) => {
        if (snap.exists()) {
            const data = snap.data();
            if (data.terminated === true) {
                const reason = data.terminationReason || "Violation of platform terms & policies.";
                localStorage.removeItem('investpro_uid');
                localStorage.removeItem('investpro_phone');

                document.body.innerHTML = `
                <div style="min-height:100vh;background:#fff5f8;display:flex;align-items:center;justify-content:center;padding:20px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
                    <div style="max-width:380px;width:100%;background:#ffffff;border:2px solid #fecdd3;border-radius:24px;padding:28px 22px;text-align:center;box-shadow:0 15px 35px rgba(225,29,72,0.15);">
                        <div style="width:64px;height:64px;border-radius:50%;background:#ffe4e6;color:#e11d48;font-size:28px;display:flex;align-items:center;justify-content:center;margin:0 auto 14px;">
                            ⛔
                        </div>
                        <h2 style="margin:0;font-size:20px;font-weight:900;color:#881337;">Account Terminated</h2>
                        <p style="margin:6px 0 16px;font-size:12px;color:#6b7280;">Your access to InvestPro has been permanently suspended by Admin.</p>
                        <div style="background:#fff1f2;border:1px solid #fecdd3;border-radius:14px;padding:12px;text-align:left;margin-bottom:18px;">
                            <span style="font-size:10px;font-weight:800;color:#be123c;text-transform:uppercase;display:block;margin-bottom:4px;">Termination Reason:</span>
                            <p style="margin:0;font-size:13px;font-weight:700;color:#1f2937;">${reason}</p>
                        </div>
                        <a href="login.html" style="display:block;width:100%;padding:12px;border-radius:999px;background:#880e4f;color:#ffffff;font-weight:800;font-size:13px;text-decoration:none;">
                            Back to Login
                        </a>
                    </div>
                </div>`;
            }
        }
    });
}
