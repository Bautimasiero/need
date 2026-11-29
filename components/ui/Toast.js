"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, CircleAlert } from "lucide-react";

export function useToast() {
  const [toast, setToast] = useState(null);
  const timer = useRef();
  const notify = useCallback((text, tone = "ok") => {
    clearTimeout(timer.current);
    setToast({ text, tone, key: Date.now() });
    timer.current = setTimeout(() => setToast(null), 3800);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  return { toast, notify };
}

export function ToastRegion({ toast }) {
  const reduce = useReducedMotion();
  return (
    <div className="toast-region" aria-live="polite" role="status">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.key}
            className={`toast${toast.tone === "error" ? " error" : ""}`}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            {toast.tone === "error"
              ? <CircleAlert size={18} aria-hidden="true" />
              : <Check size={18} aria-hidden="true" />}
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
