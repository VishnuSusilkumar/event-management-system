import { useLayoutEffect, useState } from "react";

export const useFixedMenuStyle = (open, triggerRef, options = {}) => {
  const { matchWidth = true, offset = 4, menuWidth } = options;
  const [style, setStyle] = useState(null);

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) {
      setStyle(null);
      return;
    }

    const updatePosition = () => {
      const rect = triggerRef.current.getBoundingClientRect();
      const width = menuWidth || (matchWidth ? rect.width : undefined);
      const next = {
        position: "fixed",
        top: `${rect.bottom + offset}px`,
        left: `${rect.left}px`,
        zIndex: 1000,
      };

      if (width) next.width = `${width}px`;

      // flip above the trigger if there isn't enough space below
      const viewportHeight = window.innerHeight;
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
  }, [open, triggerRef, matchWidth, offset, menuWidth]);

  return style;
};
