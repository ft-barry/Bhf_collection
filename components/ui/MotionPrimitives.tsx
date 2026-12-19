"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useDragControls,
  useMotionValue,
  useScroll,
  useTransform,
  type PanInfo,
} from "framer-motion";

/** Authoritative Seren Apothecary motion curves */
export const EASE_SILK = [0.22, 1, 0.36, 1] as const;
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;

export const SPRING_STEPPER = {
  type: "spring" as const,
  stiffness: 420,
  damping: 30,
};

export const SPRING_RELEASE = {
  type: "spring" as const,
  duration: 0.42,
  bounce: 0.14,
};

function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isMobile;
}

function useShouldDisableParallax(): boolean {
  const [disabled, setDisabled] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mobileMq = window.matchMedia("(max-width: 767px)");
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setDisabled(mobileMq.matches || reducedMq.matches);
    update();
    mobileMq.addEventListener("change", update);
    reducedMq.addEventListener("change", update);
    return () => {
      mobileMq.removeEventListener("change", update);
      reducedMq.removeEventListener("change", update);
    };
  }, []);

  return disabled;
}

type ScrollRevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  withBlur?: boolean;
};

/**
 * Below-the-fold scroll-driven glide-in (`opacity`, `y`, `scale`) with
 * silky ease `[0.22, 1, 0.36, 1]`. Deterministic on SSR/client; root
 * `<MotionConfig reducedMotion="user">` disables transforms for reduced motion.
 */
export function ScrollReveal({
  children,
  className,
  delay = 0,
}: ScrollRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.48, delay, ease: EASE_SILK }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

type ParallaxFrameProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Scroll-linked parallax depth (`scale: 1.07 -> 1.0`, `y: -14 -> +14`) on
 * desktop/tablet inside overflow-hidden rounded editorial containers.
 * Hydration-safe: enables post-mount only on non-mobile, non-reduced-motion.
 */
export function ParallaxFrame({ children, className = "" }: ParallaxFrameProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const disabled = useShouldDisableParallax();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-14, 14]);
  const scale = useTransform(scrollYProgress, [0, 0.65, 1], [1.07, 1.01, 1.0]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div
        style={disabled ? undefined : { y, scale }}
        className="relative h-full w-full"
      >
        {children}
      </motion.div>
    </div>
  );
}

type ResponsiveSheetProps = {
  open: boolean;
  onClose: () => void;
  desktopSide: "left" | "right";
  ariaLabel: string;
  id?: string;
  maxWidthClass?: string;
  children: ReactNode;
};

/**
 * Mobile-native drawer:
 * - On mobile (<768px): swipe-down-to-dismiss rounded-t-3xl bottom sheet with grab handle.
 * - On tablet/desktop (>=768px): slide-over side drawer (left or right) with swipe-to-dismiss.
 */
export function ResponsiveSheet({
  open,
  onClose,
  desktopSide,
  ariaLabel,
  id,
  maxWidthClass = "max-w-md",
  children,
}: ResponsiveSheetProps) {
  const isMobile = useIsMobileViewport();
  const dragControls = useDragControls();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const triggerRef = useRef<HTMLElement | null>(null);

  const xBackdropOpacity = useTransform(
    x,
    desktopSide === "right" ? [0, 320] : [-320, 0],
    desktopSide === "right" ? [1, 0] : [0, 1]
  );
  const yBackdropOpacity = useTransform(y, [0, 320], [1, 0]);

  useEffect(() => {
    if (!open) return;

    triggerRef.current = document.activeElement as HTMLElement | null;
    x.set(0);
    y.set(0);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      triggerRef.current?.focus?.();
    };
  }, [open, onClose, x, y]);

  const handleDesktopDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    const dismissOffset =
      desktopSide === "right" ? info.offset.x > 96 : info.offset.x < -96;
    const dismissVelocity =
      desktopSide === "right" ? info.velocity.x > 420 : info.velocity.x < -420;

    if (dismissOffset || dismissVelocity) {
      onClose();
      return;
    }

    animate(x, 0, { ...SPRING_RELEASE, velocity: info.velocity.x });
  };

  const handleMobileDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.y > 90 || info.velocity.y > 420) {
      onClose();
      return;
    }

    animate(y, 0, { ...SPRING_RELEASE, velocity: info.velocity.y });
  };

  const desktopClosedX = desktopSide === "right" ? "100%" : "-100%";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
          id={id}
          initial="closed"
          animate="open"
          exit="closed"
          variants={{
            open: { pointerEvents: "auto" as const },
            closed: { pointerEvents: "none" as const },
          }}
          className={`fixed inset-0 z-60 flex ${
            isMobile
              ? "items-end justify-center"
              : desktopSide === "right"
                ? "justify-end"
                : "justify-start"
          }`}
        >
          {/* Linked Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, pointerEvents: "none" }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
            className="fixed inset-0"
          >
            <motion.button
              type="button"
              aria-label={`Close ${ariaLabel.toLowerCase()}`}
              onClick={onClose}
              style={{
                opacity: isMobile ? yBackdropOpacity : xBackdropOpacity,
              }}
              className="h-full w-full bg-[#382418]/40 backdrop-blur-[2px]"
            />
          </motion.div>

          {isMobile ? (
            /* Mobile swipe-down bottom sheet */
            <motion.aside
              style={{ y }}
              initial={{ y: "100%", opacity: 1 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 1, pointerEvents: "none" }}
              transition={{ duration: 0.34, ease: EASE_DRAWER }}
              drag="y"
              dragListener={false}
              dragControls={dragControls}
              dragConstraints={{ top: 0, bottom: 520 }}
              dragElastic={{ top: 0.06, bottom: 0.38 }}
              dragMomentum={false}
              onDragEnd={handleMobileDragEnd}
              className="relative z-10 flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-3xl border-t border-[#382418]/15 bg-[#faf6ee] shadow-2xl"
            >
              <div
                onPointerDown={(event) => dragControls.start(event)}
                style={{ touchAction: "pan-x" }}
                className="flex shrink-0 cursor-grab items-center justify-center bg-[#faf6ee] pt-3 pb-1.5 active:cursor-grabbing"
              >
                <span
                  aria-hidden="true"
                  className="h-1 w-10 rounded-full bg-[#382418]/25"
                />
              </div>
              {children}
            </motion.aside>
          ) : (
            /* Tablet & Desktop side drawer */
            <motion.aside
              style={{ x, touchAction: "pan-y" }}
              initial={{ x: desktopClosedX, opacity: 1 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: desktopClosedX, opacity: 1, pointerEvents: "none" }}
              transition={{ duration: 0.34, ease: EASE_DRAWER }}
              drag="x"
              dragDirectionLock
              dragConstraints={
                desktopSide === "right"
                  ? { left: 0, right: 440 }
                  : { left: -440, right: 0 }
              }
              dragElastic={
                desktopSide === "right"
                  ? { left: 0.06, right: 0.35 }
                  : { left: 0.35, right: 0.06 }
              }
              dragMomentum={false}
              onDragEnd={handleDesktopDragEnd}
              className={`relative z-10 flex h-dvh w-full ${maxWidthClass} flex-col border-[#382418]/15 bg-[#faf6ee] shadow-2xl ${
                desktopSide === "right" ? "border-l" : "border-r"
              }`}
            >
              {children}
            </motion.aside>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

type SwipeSheetModalProps = {
  open: boolean;
  onClose: () => void;
  ariaLabelledBy: string;
  children: ReactNode;
};

/**
 * Quick View & Shade Picker modal:
 * - Mobile: swipe-down rounded-t-3xl bottom sheet with drag handle.
 * - Desktop: centered rounded-3xl dialog.
 */
export function SwipeSheetModal({
  open,
  onClose,
  ariaLabelledBy,
  children,
}: SwipeSheetModalProps) {
  const dragControls = useDragControls();
  const y = useMotionValue(0);
  const triggerRef = useRef<HTMLElement | null>(null);

  const dragBackdropOpacity = useTransform(y, [0, 300], [1, 0]);

  useEffect(() => {
    if (!open) return;

    triggerRef.current = document.activeElement as HTMLElement | null;
    y.set(0);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      triggerRef.current?.focus?.();
    };
  }, [open, onClose, y]);

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.y > 90 || info.velocity.y > 450) {
      onClose();
      return;
    }

    animate(y, 0, { ...SPRING_RELEASE, velocity: info.velocity.y });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby={ariaLabelledBy}
          initial="closed"
          animate="open"
          exit="closed"
          variants={{
            open: { pointerEvents: "auto" as const },
            closed: { pointerEvents: "none" as const },
          }}
          className="fixed inset-0 z-55 flex items-end justify-center p-0 sm:items-center sm:p-6"
        >
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, pointerEvents: "none" }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="fixed inset-0"
          >
            <motion.div
              onClick={onClose}
              style={{ opacity: dragBackdropOpacity }}
              className="h-full w-full bg-[#382418]/45 backdrop-blur-[2px]"
            />
          </motion.div>

          <motion.div
            style={{ y }}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96, pointerEvents: "none" }}
            transition={{ duration: 0.28, ease: EASE_DRAWER }}
            drag="y"
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 440 }}
            dragElastic={{ top: 0.08, bottom: 0.4 }}
            dragMomentum={false}
            onDragEnd={handleDragEnd}
            onClick={(event) => event.stopPropagation()}
            className="relative z-10 flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-[#382418]/15 bg-[#faf6ee] shadow-2xl sm:rounded-3xl"
          >
            {/* Mobile swipe-down grab handle */}
            <div
              onPointerDown={(event) => dragControls.start(event)}
              style={{ touchAction: "pan-x" }}
              className="flex shrink-0 cursor-grab items-center justify-center pt-3 pb-1.5 active:cursor-grabbing sm:hidden"
            >
              <span
                aria-hidden="true"
                className="h-1 w-10 rounded-full bg-[#382418]/25"
              />
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-8">
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
