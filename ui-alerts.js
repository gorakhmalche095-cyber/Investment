import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, doc, getDoc, updateDoc, increment, collection, addDoc, query, where, getDocs, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyAmUDf9OcvvwQISGHAbUBVYJhqQOTdtCx8",
    authDomain: "investpro-c1db5.firebaseapp.com",
    projectId: "investpro-c1db5",
    storageBucket: "investpro-c1db5.firebasestorage.app",
    messagingSenderId: "1044574061215",
    appId: "1:1044574061215:web:29ed919ab8f0f6f5d118aa",
    measurementId: "G-MNH4XDZCP0"
};

const WORKER_URL = "https://ridefix-qr.ridefixsupport.workers.dev";
const PENDING_QR_KEY = "investpro_pending_qr";

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);

// Inject rich dark-maroon & rose-gold custom alert modal styles (no plain white boxes!)
(function injectCustomAlertUI() {
    if (document.getElementById("ip-custom-alert-style")) return;
    const style = document.createElement("style");
    style.id = "ip-custom-alert-style";
    style.textContent = `
        #ip-alert-backdrop {
            position: fixed;
            inset: 0;
            z-index: 99999;
            background: rgba(24, 6, 16, 0.72);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
            display: none;
            align-items: center;
            justify-content: center;
            padding: 20px;
            animation: ipFadeIn 0.18s ease-out;
        }
        #ip-alert-backdrop.active {
            display: flex;
        }
        .ip-alert-card {
            width: 100%;
            max-width: 350px;
            background: linear-gradient(155deg, #2d081a 0%, #4a0e2b 52%, #1f0612 100%);
            border: 1.5px solid rgba(244, 143, 177, 0.38);
            border-radius: 26px;
            padding: 24px 20px 20px;
            color: #fff1f5;
            text-align: center;
            box-shadow: 0 22px 50px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.14);
            transform: scale(0.94);
            animation: ipPopIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .ip-alert-icon {
            width: 54px;
            height: 54px;
            border-radius: 18px;
            margin: 0 auto 14px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
        }
        .ip-alert-icon.success {
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            color: #ffffff;
        }
        .ip-alert-icon.error {
            background: linear-gradient(135deg, #f43f5e 0%, #be123c 100%);
            color: #ffffff;
        }
        .ip-alert-icon.info {
            background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
            color: #1f0612;
        }
        .ip-alert-title {
            font-size: 16px;
            font-weight: 900;
            letter-spacing: 0.2px;
            color: #ffffff;
            margin: 0 0 6px;
        }
        .ip-alert-body {
            font-size: 13px;
            line-height: 1.5;
            color: #fbcfe8;
            margin: 0 0 18px;
            word-break: break-word;
        }
        .ip-alert-btn {
            width: 100%;
            padding: 12px 16px;
            border-radius: 999px;
            border: 0;
            font-size: 13px;
            font-weight: 800;
            letter-spacing: 0.3px;
            color: #2d081a;
            background: linear-gradient(90deg, #fde68a 0%, #f59e0b 100%);
            box-shadow: 0 8px 20px rgba(245, 158, 11, 0.32);
            cursor: pointer;
            transition: transform 0.14s ease;
        }
        .ip-alert-btn:active {
            transform: scale(0.96);
        }
        @keyframes ipFadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        @keyframes ipPopIn {
            from { transform: scale(0.92); opacity: 0.5; }
            to { transform: scale(1); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
})();

const alertQueue = [];
let alertOpen = false;

function detectAlertType(msg) {
    const lower = String(msg || "").toLowerCase();
    if (lower.includes("success") || lower.includes("confirmed") || lower.includes("claimed") || lower.includes("copied") || lower.includes("saved") || lower.includes("published") || lower.includes("restored") || lower.includes("added to")) {
        return { type: "success", title: "Success", symbol: "✓" };
    }
    if (lower.includes("error") || lower.includes("failed") || lower.includes("invalid") || lower.includes("locked") || lower.includes("insufficient") || lower.includes("terminated") || lower.includes("not found") || lower.includes("please enter") || lower.includes("please paste")) {
        return { type: "error", title: "Attention", symbol: "!" };
    }
    return { type: "info", title: "InvestPro Notice", symbol: "✦" };
}

function renderNextAlert() {
    if (alertOpen || alertQueue.length === 0) return;
    alertOpen = true;

    const { message, onClose } = alertQueue.shift();
    const meta = detectAlertType(message);

    let backdrop = document.getElementById("ip-alert-backdrop");
    if (!backdrop) {
        backdrop = document.createElement("div");
        backdrop.id = "ip-alert-backdrop";
        document.body.appendChild(backdrop);
    }

    backdrop.innerHTML = `
        <div class="ip-alert-card" role="dialog" aria-modal="true">
            <div class="ip-alert-icon ${meta.type}">${meta.symbol}</div>
            <h3 class="ip-alert-title">${meta.title}</h3>
            <p class="ip-alert-body">${String(message).replace(/\n/g, "<br>")}</p>
            <button type="button" id="ip-alert-ok-btn" class="ip-alert-btn">OK, Got It</button>
        </div>
    `;
    backdrop.classList.add("active");

    const closeHandler = () => {
        backdrop.classList.remove("active");
        alertOpen = false;
        if (typeof onClose === "function") onClose();
        renderNextAlert();
    };

    document.getElementById("ip-alert-ok-btn").onclick = closeHandler;
}

window.showStyledAlert = (message, onClose = null) => {
    alertQueue.push({ message, onClose });
    renderNextAlert();
};

// Override native window.alert globally so every alert in the app uses the styled dark-crimson box
window.alert = (msg) => {
    window.showStyledAlert(msg);
};

// =========================================================================
// PERSISTENT QR PAYMENT RECOVERY (SURVIVES PAGE REFRESH & BACK NAVIGATION)
// =========================================================================
let recoveryRunning = false;

export async function creditDepositSafely({ uid, phone, amount, paymentId, method, planNote }) {
    if (!uid || !paymentId || !amount) return false;

    // 1. Idempotency check: prevent duplicate credit if already saved in transactions
    const existingQ = query(
        collection(db, "transactions"),
        where("paymentId", "==", paymentId)
    );
    const existingSnap = await getDocs(existingQ);
    if (!existingSnap.empty) {
        localStorage.removeItem(PENDING_QR_KEY);
        return true; // Already credited!
    }

    const userRef = doc(db, "users", uid);
    const userSnap = await getDoc(userRef);
    const uData = userSnap.exists() ? userSnap.data() : {};

    const userUpdates = {
        balance: increment(Number(amount)),
        depositBalance: increment(Number(amount))
    };

    // Referrer ₹50 first deposit bonus check
    if (uData.referrerUid && !uData.firstDepositRewarded) {
        userUpdates.firstDepositRewarded = true;
        try {
            await updateDoc(doc(db, "users", uData.referrerUid), {
                balance: increment(50),
                teamBonus: increment(50)
            });
        } catch (e) {}
    }

    await updateDoc(userRef, userUpdates);

    await addDoc(collection(db, "transactions"), {
        uid: uid,
        phone: uData.phone || phone || "",
        type: "deposit",
        amount: Number(amount),
        paymentId: paymentId,
        method: method || "razorpay_dynamic_qr",
        status: "success",
        planNote: planNote || "Wallet Deposit",
        createdAt: serverTimestamp()
    });

    localStorage.removeItem(PENDING_QR_KEY);
    return true;
}

async function checkPendingQrRecovery() {
    if (recoveryRunning) return;
    const raw = localStorage.getItem(PENDING_QR_KEY);
    if (!raw) return;

    let pending = null;
    try {
        pending = JSON.parse(raw);
    } catch (e) {
        localStorage.removeItem(PENDING_QR_KEY);
        return;
    }

    // Expire pending recovery after 20 minutes
    if (!pending || !pending.qrId || (Date.now() - (pending.createdAt || 0) > 20 * 60 * 1000)) {
        localStorage.removeItem(PENDING_QR_KEY);
        return;
    }

    // Skip if currently on recharge.html or recharge2.html with active modal open (they handle live polling directly)
    const activeModal = document.getElementById("qr-modal");
    if (activeModal && activeModal.classList.contains("active")) return;

    recoveryRunning = true;
    try {
        const res = await fetch(WORKER_URL + "/check-qr?qr_id=" + encodeURIComponent(pending.qrId));
        const data = await res.json();
        if (data && data.paid) {
            const ok = await creditDepositSafely(pending);
            if (ok) {
                window.showStyledAlert(`Deposit Confirmed! ₹${Number(pending.amount).toLocaleString("en-IN")} has been added to your Deposit Wallet.`);
            }
        }
    } catch (e) {
        // Silent retry on next interval
    } finally {
        recoveryRunning = false;
    }
}

// Run immediately on page load (even if user refreshed/went back!) and poll every 4 seconds
checkPendingQrRecovery();
setInterval(checkPendingQrRecovery, 4000);
