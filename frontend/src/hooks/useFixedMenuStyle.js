import { useLayoutEffect, useState } from "react";

export const useFixedMenuStyle = (open, triggerRef, options = {}) => {
  const {
    matchWidth = true,
    offset = 4,
    menuWidth,
    align = "start",
    padding = 12,
  } = options;
  const [style, setStyle] = useState(null);

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) {
      setStyle(null);
      return;
    }

    const updatePosition = () => {
      const rect = triggerRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const width =
        menuWidth || (matchWidth ? rect.width : undefined) || rect.width;

      // keep menu inside the screen on mobile
      const maxWidth = Math.max(0, viewportWidth - padding * 2);
      const finalWidth = Math.min(width, maxWidth);

      let left = align === "end" ? rect.right - finalWidth : rect.left;

      if (left < padding) left = padding;
      if (left + finalWidth > viewportWidth - padding)
        left = viewportWidth - padding - finalWidth;

      const next = {
        position: "fixed",
        top: `${rect.bottom + offset}px`,
        left: `${left}px`,
        width: `${finalWidth}px`,
        zIndex: 1000,
      };

      const estimatedMenuHeight = 280;
      if (rect.bottom + offset + estimatedMenuHeight > viewportHeight) {
        next.top = "auto";
        next.bottom = `${viewportHeight - rect.top + offset}px`;
      }

      setStyle(next);
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, triggerRef, matchWidth, offset, menuWidth, align, padding]);

  return style;
};
